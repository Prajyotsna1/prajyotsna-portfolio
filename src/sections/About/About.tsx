import { useRef } from 'react';
import { ScrollHint } from '@/components/ScrollHint/ScrollHint';
import { DCLogic, SPRITE_EYES, SPRITE_PX, skyLayers, useDC } from '@/lib/dc';
import { AboutView } from './AboutView';
import styles from './About.module.css';

const NAMES = ['ME', 'SKILLS', 'QUESTS', 'TRAINING'];
const FILES = ['me.txt', 'skills.inv', 'quests.log', 'training.log'];
const LABELS = ['Me', 'Skills', 'Quests', 'Training'];
const IDX = [0, 1, 2, 3];

interface State {
  cur: number;
  phase: 'empty' | 'load' | 'ready';
  load: number;
  jumping: boolean;
  talk: boolean;
  /** Counts cartridge inserts, for the phone scroll hint. */
  seq: number;
}

class AboutLogic extends DCLogic<State> {
  state: State = { cur: -1, phase: 'empty', load: 0, jumping: false, talk: false, seq: 0 };
  private lt?: number;

  componentWillUnmount() {
    window.clearInterval(this.lt);
  }

  insert(i: number) {
    window.clearInterval(this.lt);
    if (this.state.cur === i) {
      this.setState({ cur: -1, phase: 'empty' });
      return;
    }
    this.setState({ cur: i, phase: 'load', load: 0, seq: this.state.seq + 1 });
    this.lt = window.setInterval(() => {
      if (this.state.load >= 6) {
        window.clearInterval(this.lt);
        this.setState({ phase: 'ready' });
        return;
      }
      this.setState({ load: this.state.load + 1 });
    }, 110);
  }

  renderVals() {
    const s = this.state;
    const at = Math.max(0, s.cur);
    return {
      px: SPRITE_PX,
      eyes: SPRITE_EYES,
      skies: skyLayers(),
      jumpCls: s.jumping ? 'jump' : '',
      talk: s.talk,
      empty: s.cur < 0,
      noCart: s.cur < 0,
      clear: () => {
        window.clearInterval(this.lt);
        this.setState({ cur: -1, phase: 'empty' });
      },
      loading: s.phase === 'load',
      loaded: s.phase === 'ready' && s.cur >= 0,
      cartName: NAMES[at],
      cartFile: FILES[at],
      loadBar: '■'.repeat(s.load) + '□'.repeat(6 - s.load),
      ...Object.fromEntries(IDX.map((i) => ['v' + i, s.cur === i])),
      ...Object.fromEntries(IDX.map((i) => ['in' + i, s.cur === i])),
      ...Object.fromEntries(IDX.map((i) => ['cb' + i, s.cur === i ? 'cbt out' : 'cbt'])),
      ...Object.fromEntries(IDX.map((i) => ['al' + i, `Insert the ${LABELS[i]} cartridge`])),
      ...Object.fromEntries(IDX.map((i) => ['ins' + i, () => this.insert(i)])),
      pickSeq: s.seq,
      pickLabel: `View ${LABELS[at]}`,
    };
  }
}

export function About() {
  const v = useDC(() => new AboutLogic());
  const box = useRef<HTMLDivElement>(null);
  return (
    <div ref={box} style={{ display: 'contents' }}>
      <AboutView v={v} />
      {/* On phones the computer screen sits above the cartridges. */}
      <ScrollHint seq={v.pickSeq} label={v.pickLabel} find={() => box.current?.querySelector(`.${styles.pc}`) ?? null} />
    </div>
  );
}
