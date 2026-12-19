import { useRef, type KeyboardEvent } from 'react';
import { ScrollHint } from '@/components/ScrollHint/ScrollHint';
import { DCLogic, useDC } from '@/lib/dc';
import { WorkView } from './WorkView';
import styles from './Work.module.css';

// One entry per project, in step with Work.patches.mjs (capsule spots and PROJECTS).
const COLS = [27, 38, 48.5, 59.5, 70, 81, 92];
const LOW = [true, false, true, false, true, false, true];
const FILES = [
  'roomiefriend.exe',
  'mindfulconnect.exe',
  'cybersentinel.exe',
  'algotrader.exe',
  'lytus_digital.site',
  'pandya_juris.site',
  'chromasense.site',
];
const NAMES = [
  'RoomieFriend',
  'MindfulConnect',
  'CyberSentinel',
  'AlgoTrader',
  'Lytus Digital website',
  'Pandya Juris website',
  'ChromaSense',
];
const N = NAMES.length;
const ALL = NAMES.map((_, i) => i);

interface State {
  pos: number;
  phase: 'idle' | 'down' | 'shut' | 'up' | 'carry' | 'drop';
  held: number;
  credit: number;
  won: number[];
  card: number;
  last: number;
  tilt: number;
  /** Counts prize cards opened, for the phone scroll hint. */
  seq: number;
}

class WorkLogic extends DCLogic<State> {
  state: State = { pos: 0, phase: 'idle', held: -1, credit: 3, won: [], card: -1, last: -1, tilt: 0, seq: 0 };
  private timers: number[] = [];
  private wrapEl: HTMLElement | null = null;
  private machEl: HTMLElement | null = null;
  private onResize = () => this.fit();

  componentDidMount() {
    this.fit();
    this.later(() => this.fit(), 400);
    window.addEventListener('resize', this.onResize);
  }

  componentWillUnmount() {
    this.timers.forEach((t) => window.clearTimeout(t));
    this.timers = [];
    window.removeEventListener('resize', this.onResize);
  }

  fit() {
    if (this.wrapEl && this.machEl) this.wrapEl.style.setProperty('--mh', this.machEl.offsetHeight + 'px');
  }

  later(fn: () => void, ms: number) {
    this.timers.push(window.setTimeout(fn, ms));
  }

  move(d: number) {
    const s = this.state;
    if (s.phase !== 'idle') return;
    const pos = s.pos < 0 ? 0 : Math.max(0, Math.min(N - 1, s.pos + d));
    this.setState({ pos, tilt: d });
    this.later(() => this.setState({ tilt: 0 }), 220);
  }

  grab() {
    const s = this.state;
    if (s.phase !== 'idle' || s.credit < 1 || s.pos < 0) return;
    const target = s.pos;
    const hit = !s.won.includes(target);
    this.setState({ phase: 'down', credit: s.credit - 1 });
    this.later(() => this.setState({ phase: 'shut' }), 850);
    this.later(() => this.setState({ phase: 'up', held: hit ? target : -1 }), 1150);
    if (!hit) {
      this.later(() => this.setState({ phase: 'idle' }), 1950);
      return;
    }
    this.later(() => this.setState({ phase: 'carry', pos: -1 }), 1950);
    this.later(() => this.setState({ phase: 'drop' }), 2550);
    this.later(() => {
      const won = this.state.won.concat(target);
      const next = ALL.find((i) => !won.includes(i));
      this.setState({
        phase: 'idle',
        held: -1,
        won,
        card: target,
        last: target,
        pos: next === undefined ? 0 : next,
        seq: this.state.seq + 1,
      });
    }, 3150);
  }

  renderVals() {
    const s = this.state;
    const shut = s.phase === 'shut' || s.phase === 'up' || s.phase === 'carry';
    return {
      setWrap: (el: HTMLElement | null) => {
        this.wrapEl = el;
      },
      setMach: (el: HTMLElement | null) => {
        this.machEl = el;
      },
      clawX: s.pos < 0 ? 11 : COLS[s.pos],
      cable: s.phase === 'down' || s.phase === 'shut' ? (LOW[Math.max(0, s.pos)] ? 268 : 238) : 18,
      headCls: shut ? 'hd' : 'hd open',
      tilt: s.tilt * 10,
      credit: String(s.credit).padStart(2, '0'),
      coinCls: s.credit < 1 ? 'blink' : '',
      coin: () => this.setState({ credit: Math.min(9, s.credit + 1) }),
      noGrab: s.credit < 1 || s.phase !== 'idle' || s.pos < 0,
      empty: s.won.length >= N && s.phase === 'idle',
      restock: () => this.setState({ won: [], pos: 0, last: -1 }),
      left: () => this.move(-1),
      right: () => this.move(1),
      grab: () => this.grab(),
      key: (e: KeyboardEvent) => {
        if (e.key === 'ArrowLeft') {
          e.preventDefault();
          this.move(-1);
        } else if (e.key === 'ArrowRight') {
          e.preventDefault();
          this.move(1);
        } else if (e.key === ' ' || e.key === 'Enter') {
          e.preventDefault();
          this.grab();
        }
      },
      pickSeq: s.seq,
      pickLabel: s.card < 0 ? '' : `View ${NAMES[s.card]}`,
      noCard: s.card < 0,
      noDoor: s.last < 0,
      cardFile: s.card < 0 ? 'prize.txt' : FILES[s.card],
      wonTxt: s.won.length + '/' + N,
      ...Object.fromEntries(ALL.map((i) => ['pz' + i, s.won.includes(i) || s.held === i ? 'pz gone' : 'pz'])),
      ...Object.fromEntries(ALL.map((i) => ['h' + i, s.held === i && (s.phase === 'up' || s.phase === 'carry')])),
      ...Object.fromEntries(ALL.map((i) => ['f' + i, s.held === i && s.phase === 'drop'])),
      ...Object.fromEntries(ALL.map((i) => ['dr' + i, s.last === i])),
      ...Object.fromEntries(ALL.map((i) => ['c' + i, s.card === i])),
      ...Object.fromEntries(ALL.map((i) => ['ch' + i, s.card === i ? 'chp on' : 'chp'])),
      ...Object.fromEntries(
        ALL.map((i) => ['show' + i, () => this.setState({ card: i, won: s.won.includes(i) ? s.won : s.won.concat(i), seq: s.seq + 1 })]),
      ),
    };
  }
}

export function Work() {
  const v = useDC(() => new WorkLogic());
  const box = useRef<HTMLDivElement>(null);
  return (
    <div ref={box} style={{ display: 'contents' }}>
      <WorkView v={v} />
      {/* On phones the prize card sits below the machine and above the project chips. */}
      <ScrollHint seq={v.pickSeq} label={v.pickLabel} find={() => box.current?.querySelector(`.${styles.prize}`) ?? null} />
    </div>
  );
}
