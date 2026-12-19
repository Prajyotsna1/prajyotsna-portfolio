import { useRef } from 'react';
import { ScrollHint } from '@/components/ScrollHint/ScrollHint';
import { DCLogic, useDC } from '@/lib/dc';
import { ExperienceView } from './ExperienceView';
import styles from './Experience.module.css';

// Keep in step with TAPES in Experience.patches.mjs.
const ORG = ['Lytus Digital', 'College web internship', 'Sakhya-WGC', 'CrEAST', 'Security Club', 'LITSOC Club'];
const SLUG = ['lytus_digital', 'college_web', 'sakhya_wgc', 'creast', 'security_club', 'litsoc'];
const TRACKS = [4, 3, 3, 3, 3, 2];
const N = ORG.length;
const IDX = ORG.map((_, i) => i);

interface State {
  cur: number;
  playing: boolean;
  prog: number;
  /** Counts tapes loaded, for the phone scroll hint. */
  seq: number;
}

class ExperienceLogic extends DCLogic<State> {
  state: State = { cur: -1, playing: false, prog: 0, seq: 0 };
  private it?: number;
  private st?: number;

  componentWillUnmount() {
    window.clearInterval(this.it);
    window.clearTimeout(this.st);
  }

  run() {
    window.clearInterval(this.it);
    this.it = window.setInterval(() => {
      const s = this.state;
      if (!s.playing) {
        window.clearInterval(this.it);
        return;
      }
      const prog = Math.min(100, s.prog + 1.2);
      this.setState({ prog, playing: prog < 100 });
    }, 110);
  }

  load(i: number) {
    this.setState({ cur: i, prog: 0, playing: true, seq: this.state.seq + 1 });
    window.clearTimeout(this.st);
    this.st = window.setTimeout(() => this.run(), 0);
  }

  renderVals() {
    const s = this.state;
    const t = Math.round(s.prog * 0.9);
    return {
      pickSeq: s.seq,
      pickLabel: s.cur < 0 ? '' : `View ${ORG[s.cur]}`,
      playCls: s.playing ? 'playing' : '',
      empty: s.cur < 0,
      file: s.cur < 0 ? 'liner_notes.txt' : SLUG[s.cur] + '.side_a',
      npLabel: s.cur < 0 ? 'READY' : s.playing ? 'PLAY' : s.prog >= 100 ? 'END' : 'PAUSE',
      npTitle: s.cur < 0 ? 'No tape' : ORG[s.cur],
      time: String(Math.floor(t / 60)).padStart(2, '0') + ':' + String(t % 60).padStart(2, '0'),
      prog: s.prog.toFixed(1),
      rL: (8 + (1 - s.prog / 100) * 14).toFixed(1),
      rR: (8 + (s.prog / 100) * 14).toFixed(1),
      spinBig: s.playing ? 'spin' : '',
      toggleIcon: s.playing ? '❚❚' : '▶',
      toggleLabel: s.playing ? 'Pause' : 'Play',
      toggle: () => {
        if (s.cur < 0) {
          this.load(0);
          return;
        }
        if (s.playing) this.setState({ playing: false });
        else {
          this.setState({ playing: true, prog: s.prog >= 100 ? 0 : s.prog });
          window.setTimeout(() => this.run(), 0);
        }
      },
      stop: () => {
        window.clearInterval(this.it);
        this.setState({ playing: false, prog: 0 });
      },
      next: () => this.load(s.cur < 0 ? 0 : (s.cur + 1) % N),
      prev: () => this.load(s.cur <= 0 ? N - 1 : s.cur - 1),
      ...Object.fromEntries(IDX.map((i) => ['play' + i, () => this.load(i)])),
      ...Object.fromEntries(IDX.map((i) => ['tb' + i, s.cur === i ? 'tb on' : 'tb'])),
      ...Object.fromEntries(IDX.map((i) => ['sp' + i, s.cur === i && s.playing ? 'spin' : 'spin slow'])),
      ...Object.fromEntries(IDX.map((i) => ['big' + i, s.cur === i])),
      ...Object.fromEntries(IDX.map((i) => ['n' + i, s.cur === i])),
      ...Object.fromEntries(
        IDX.flatMap((i) =>
          Array.from({ length: TRACKS[i] }, (_, k) => {
            // Tracks light up one by one across the tape's 90 "seconds".
            const step = 90 / TRACKS[i];
            const at = 8 + k * step;
            const on = s.cur === i && s.prog >= at;
            const now = on && (k === TRACKS[i] - 1 || s.prog < at + step) && s.playing;
            return ['tr' + i + '_' + k, on ? (now ? 'on now' : 'on') : ''];
          }),
        ),
      ),
    };
  }
}

export function Experience() {
  const v = useDC(() => new ExperienceLogic());
  const box = useRef<HTMLDivElement>(null);
  return (
    <div ref={box} style={{ display: 'contents' }}>
      <ExperienceView v={v} />
      {/* On phones the liner notes sit below the tape rack. */}
      <ScrollHint seq={v.pickSeq} label={v.pickLabel} find={() => box.current?.querySelector(`.${styles.notes}`) ?? null} />
    </div>
  );
}
