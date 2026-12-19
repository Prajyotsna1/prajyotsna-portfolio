import { useRef } from 'react';
import { ScrollHint } from '@/components/ScrollHint/ScrollHint';
import { DCLogic, SPRITE_PX, useDC } from '@/lib/dc';
import { HobbiesView } from './HobbiesView';
import styles from './Hobbies.module.css';

const NB = 8;
/**
 * Songs on the boombox. `preview` is the official 30-second clip from Apple's catalog,
 * streamed from Apple (nothing is stored in this repo). To change a song, search
 * https://itunes.apple.com/search?entity=song&country=IN&term=<song name> and copy its previewUrl.
 */
const APPLE = 'https://audio-ssl.itunes.apple.com/itunes-assets/';
const SONGS: { title: string; artist: string; preview: string }[] = [
  { title: 'Sahiba', artist: 'Aditya Rikhari', preview: APPLE + 'AudioPreview211/v4/59/15/3c/59153c98-ebe7-6207-cade-004b45f2c20e/mzaf_10492749481288833419.plus.aac.p.m4a' },
  { title: 'Chaar Kadam', artist: 'Shaan & Shreya Ghoshal', preview: APPLE + 'AudioPreview221/v4/49/5d/ce/495dce50-dfb3-5e23-a98c-dcd586ed0175/mzaf_6382157968625051052.plus.aac.p.m4a' },
  { title: 'Dirty Little Secret', artist: 'Zack Knight & Nora Fatehi', preview: APPLE + 'AudioPreview221/v4/13/81/15/13811566-1ff2-2a11-1dee-713b5017f65a/mzaf_14738293197336572987.plus.aac.p.m4a' },
  { title: 'Favorite', artist: 'Isabel LaRosa', preview: APPLE + 'AudioPreview221/v4/cd/fa/82/cdfa82ff-c603-8569-5b1d-bf36cccca4b7/mzaf_15504386665701981920.plus.aac.p.m4a' },
  { title: 'Strangers', artist: 'Kenya Grace', preview: APPLE + 'AudioPreview221/v4/76/be/6e/76be6e54-2413-1411-7563-1e52a63ac767/mzaf_4464148852433554469.plus.aac.p.m4a' },
];
const PREVIEW_VOLUME = 0.7;
const NT = SONGS.length;
/** Characters that fit on the boombox screen at once; longer text scrolls. */
const LCD_CHARS = 13;

function clock(sec: number) {
  const t = Math.floor(sec);
  return Math.floor(t / 60) + ':' + String(t % 60).padStart(2, '0');
}

function songLabel(k: number) {
  const s = SONGS[k];
  return s.artist ? `${s.title} · ${s.artist}` : s.title;
}
// Keep in step with BOOKS in Hobbies.patches.mjs (slots A1, A2, B1 … D2).
const TITLES = [
  'One Arranged Murder',
  'The Notebook',
  'The Choice',
  'Dreamland',
  "Fake It 'Til You Make It",
  'The Love Hypothesis',
  'The Stationery Shop of Tehran',
  'It Ends with Us',
];
const AUTH = [
  'Chetan Bhagat',
  'Nicholas Sparks',
  'Nicholas Sparks',
  'Nicholas Sparks',
  'Laura Carter',
  'Ali Hazelwood',
  'Marjan Kamali',
  'Colleen Hoover',
];
const BACK = ['r', 'n', 'b', 'q', 'k', 'b', 'n', 'r'];
const FILES = 'abcdefgh';
/** 32 pieces: black back rank, black pawns, white pawns, white back rank. */
const START: string[] = [
  ...BACK.map((_, i) => FILES[i] + '8'),
  ...BACK.map((_, i) => FILES[i] + '7'),
  ...BACK.map((_, i) => FILES[i] + '2'),
  ...BACK.map((_, i) => FILES[i] + '1'),
];
const MOVES: [string, string, string][] = [
  ['e2', 'e4', '1. e4'],
  ['e7', 'e5', '1… e5'],
  ['f1', 'c4', '2. Bc4'],
  ['b8', 'c6', '2… Nc6'],
  ['d1', 'h5', '3. Qh5'],
  ['g8', 'f6', '3… Nf6?'],
  ['h5', 'f7', '4. Qxf7# Checkmate!'],
];
const CB = { xlf: 858, xrf: 1166, xlb: 900, xrb: 1128, yf: 692, yb: 596 };
const SAYS = ["Hi! I'm Prajyotsna.", 'Pick a hobby!', 'Get a book!', 'Write a poem!', 'Try the hoop!'];

type Panel = '' | 'books' | 'poem' | 'chess' | 'ball' | 'music';
const PANEL_NAMES: Record<Panel, string> = { '': '', books: 'Book', poem: 'Poem', chess: 'Chess', ball: 'Basketball', music: 'Music' };
type Sfx = 'swish' | 'scratch' | 'coin' | 'drop' | 'no' | 'key' | 'drip' | 'roll' | 'up' | 'tock' | 'clunk';

interface State {
  panel: Panel;
  b: number;
  score: number;
  pops: number;
  step: number;
  song: number;
  playing: boolean;
  say: number;
  sayOn: boolean;
  mt: number;
  /** Length of the loaded preview in seconds (about 30). */
  mDur: number;
  /** The preview is buffering, or could not be loaded. */
  mLoading: boolean;
  mErr: boolean;
  /** The scene has been swiped, so the phone hint can go. */
  swiped: boolean;
  /** Counts panels opened, for the phone scroll hint. */
  seq: number;
  credits: number;
  vSel: number;
  vCode: string;
  vLcd: string;
  vCoinN: number;
  vShake: number;
  vBusy: boolean;
  vFlap: boolean;
  wOpen: boolean;
  wWriting: boolean;
  wN: number;
  wLines: number;
  wDrip: number;
}

class HobbiesLogic extends DCLogic<State> {
  state: State = {
    panel: '', b: 0, score: 0, pops: 0, step: 0, song: -1, playing: false, say: 0, sayOn: true, mt: 0,
    mDur: 30, mLoading: false, mErr: false, swiped: false, seq: 0,
    credits: 3, vSel: -1, vCode: '', vLcd: 'SELECT', vCoinN: 0, vShake: 0, vBusy: false, vFlap: false,
    wOpen: false, wWriting: false, wN: 0, wLines: 0, wDrip: 0,
  };
  private scEl: HTMLElement | null = null;
  private ballEl: SVGGElement | null = null;
  private ac?: AudioContext;
  private flying = false;
  private scored = false;
  private raf = 0;
  private audio?: HTMLAudioElement;
  private timers: number[] = [];

  componentDidMount() {
    this.later(() => {
      const s = this.scEl;
      if (s && s.scrollWidth > s.clientWidth) s.scrollLeft = 0;
    }, 60);
    // The phone-only "swipe to explore" hint goes away once the scene has been moved.
    this.scEl?.addEventListener('scroll', this.onSceneScroll, { passive: true });
  }

  private onSceneScroll = () => {
    if (!this.state.swiped && (this.scEl?.scrollLeft ?? 0) > 40) {
      this.setState({ swiped: true });
      this.scEl?.removeEventListener('scroll', this.onSceneScroll);
    }
  };

  componentWillUnmount() {
    this.scEl?.removeEventListener('scroll', this.onSceneScroll);
    if (this.audio) {
      this.audio.pause();
      this.audio.removeAttribute('src');
      this.audio = undefined;
    }
    cancelAnimationFrame(this.raf);
    this.timers.forEach((t) => window.clearTimeout(t));
    this.timers = [];
    this.flying = false;
  }

  later(fn: () => void, ms: number) {
    const id = window.setTimeout(() => {
      this.timers = this.timers.filter((t) => t !== id);
      fn();
    }, ms);
    this.timers.push(id);
    return id;
  }

  sfx(kind: Sfx) {
    try {
      const AC = window.AudioContext || (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AC) return;
      this.ac = this.ac || new AC();
      const ac = this.ac;
      const t = ac.currentTime;
      const g = ac.createGain();
      g.connect(ac.destination);
      if (kind === 'swish' || kind === 'scratch') {
        const swish = kind === 'swish';
        const len = swish ? 0.3 : 0.5;
        const n = ac.createBufferSource();
        const b = ac.createBuffer(1, ac.sampleRate * len, ac.sampleRate);
        const d = b.getChannelData(0);
        for (let i = 0; i < d.length; i++) d[i] = (Math.random() * 2 - 1) * (swish ? 1 - i / d.length : 0.5 * Math.abs(Math.sin(i / 900)));
        const f = ac.createBiquadFilter();
        f.type = swish ? 'bandpass' : 'highpass';
        f.frequency.value = swish ? 2400 : 3000;
        n.buffer = b;
        n.connect(f);
        f.connect(g);
        g.gain.setValueAtTime(swish ? 0.18 : 0.05, t);
        n.start(t);
        return;
      }
      const table: Partial<Record<Sfx, [number, number, OscillatorType]>> = {
        coin: [880, 1320, 'square'], drop: [220, 90, 'triangle'], no: [160, 120, 'triangle'], key: [600, 600, 'triangle'],
        drip: [900, 300, 'sine'], roll: [300, 180, 'sine'], up: [520, 780, 'square'], tock: [520, 300, 'sine'],
      };
      const F = table[kind] || [150, 60, 'square'];
      const o = ac.createOscillator();
      o.type = F[2];
      o.frequency.setValueAtTime(F[0], t);
      o.frequency.exponentialRampToValueAtTime(F[1], t + 0.1);
      g.gain.setValueAtTime(0.09, t);
      g.gain.exponentialRampToValueAtTime(0.001, t + 0.16);
      o.connect(g);
      o.start(t);
      o.stop(t + 0.17);
    } catch {
      /* audio is optional */
    }
  }

  pick(kind: Panel, extra?: Partial<State>) {
    const opened = kind !== this.state.panel;
    this.setState({ panel: kind, ...(extra || {}), seq: this.state.seq + (opened ? 1 : 0) });
  }

  shoot() {
    if (this.flying) return;
    const el = this.ballEl;
    this.pick('ball');
    if (!el) return;
    this.flying = true;
    this.scored = false;
    const S = [958.0, 534.0];
    const Rr = [1086.0, 250.0];
    const Fl = [1046, 540];
    const t0 = performance.now();
    const D = 1800;
    const step = (now: number) => {
      const t = Math.min(1, (now - t0) / D);
      let x: number, y: number, sc: number, op = 1;
      if (t < 0.5) {
        const u = t / 0.5;
        const cx = (S[0] + Rr[0]) / 2;
        const cy = Math.min(S[1], Rr[1]) - 170;
        x = (1 - u) ** 2 * S[0] + 2 * (1 - u) * u * cx + u * u * Rr[0];
        y = (1 - u) ** 2 * S[1] + 2 * (1 - u) * u * cy + u * u * (Rr[1] - 16);
        sc = 1 - 0.32 * u;
      } else if (t < 0.62) {
        const u = (t - 0.5) / 0.12;
        x = Rr[0];
        y = Rr[1] - 16 + u * 64;
        sc = 0.68;
        if (!this.scored) {
          this.scored = true;
          this.sfx('swish');
          this.setState({ score: this.state.score + 1, pops: this.state.pops + 1 });
        }
      } else if (t < 0.9) {
        const u = (t - 0.62) / 0.28;
        x = Rr[0] + (Fl[0] - Rr[0]) * u;
        const yl = Rr[1] + 48 + (Fl[1] - Rr[1] - 48) * Math.min(1, u * 1.6);
        y = yl - (u > 0.62 ? Math.abs(Math.sin(((u - 0.62) / 0.38) * Math.PI)) * 26 : 0);
        sc = 0.68 + 0.32 * u;
      } else {
        const u = (t - 0.9) / 0.1;
        x = Fl[0];
        y = Fl[1];
        sc = 1;
        op = 1 - u;
      }
      el.style.transform = `translate(${(x - S[0]).toFixed(1)}px, ${(y - S[1]).toFixed(1)}px) scale(${sc.toFixed(3)})`;
      el.style.opacity = String(op);
      if (t < 1) this.raf = requestAnimationFrame(step);
      else {
        el.style.transform = '';
        el.style.opacity = '0';
        el.style.transition = 'opacity .45s';
        requestAnimationFrame(() => {
          el.style.opacity = '1';
        });
        this.later(() => {
          el.style.transition = '';
          this.flying = false;
        }, 480);
      }
    };
    this.raf = requestAnimationFrame(step);
  }

  advance() {
    const s = this.state;
    const step = s.step >= MOVES.length ? 0 : s.step + 1;
    this.sfx('tock');
    this.pick('chess', { step });
  }

  vCoin() {
    const s = this.state;
    const c = Math.min(9, s.credits + 1);
    this.sfx('coin');
    this.setState({ credits: c, vCoinN: s.vCoinN + 1, vLcd: 'CREDIT ' + c });
  }

  vChoose(i: number) {
    const s = this.state;
    if (s.vBusy) return;
    if (s.credits <= 0) {
      this.sfx('no');
      this.setState({ vLcd: 'INSERT COIN', vShake: s.vShake + 1 });
      return;
    }
    this.sfx('key');
    this.setState({ vSel: -1, vBusy: true, vFlap: false, credits: s.credits - 1, vLcd: 'VENDING…', panel: '' });
    this.later(() => this.setState({ vSel: i }), 40);
    this.later(() => {
      this.sfx('drop');
      this.setState({ vFlap: true, vLcd: 'ENJOY!' });
    }, 1000);
    this.later(() => {
      this.setState({ vBusy: false });
      this.pick('books', { b: i });
    }, 1350);
  }

  vKey(k: string) {
    const s = this.state;
    this.sfx('key');
    if (/[A-D]/.test(k)) this.setState({ vCode: k, vLcd: k + '_' });
    else if (s.vCode) {
      const i = 'ABCD'.indexOf(s.vCode) * 2 + (+k - 1);
      this.setState({ vCode: '' });
      this.vChoose(i);
    } else this.setState({ vLcd: 'LETTER?', vShake: s.vShake + 1 });
  }

  write() {
    const s = this.state;
    if (s.wWriting) return;
    const go = () => {
      this.sfx('scratch');
      this.later(() => this.sfx('scratch'), 1300);
      this.later(() => this.sfx('scratch'), 2200);
      this.pick('poem', { wWriting: true, wN: this.state.wN + 1 });
      this.later(() => this.setState({ wWriting: false, wLines: 3 }), 3600);
    };
    if (!s.wOpen) {
      this.sfx('roll');
      this.setState({ wOpen: true });
      this.later(go, 650);
    } else go();
  }

  /** One shared <audio> element; its events drive the boombox screen and progress bar. */
  player() {
    if (this.audio) return this.audio;
    const a = new Audio();
    a.preload = 'auto';
    a.volume = PREVIEW_VOLUME;
    a.addEventListener('timeupdate', () => this.setState({ mt: a.currentTime }));
    a.addEventListener('loadedmetadata', () => {
      if (isFinite(a.duration) && a.duration > 0) this.setState({ mDur: a.duration });
    });
    a.addEventListener('waiting', () => this.setState({ mLoading: true }));
    a.addEventListener('playing', () => this.setState({ mLoading: false, mErr: false, playing: true }));
    a.addEventListener('pause', () => this.setState({ playing: false }));
    // At the end of a preview, roll on to the next song like a mixtape.
    a.addEventListener('ended', () => this.mPlay((this.state.song + 1) % NT, false));
    a.addEventListener('error', () => {
      if (a.getAttribute('src')) this.setState({ playing: false, mLoading: false, mErr: true });
    });
    this.audio = a;
    return a;
  }

  mStart() {
    const a = this.player();
    a.play().catch((e: DOMException) => {
      // A newer play()/pause() call interrupting this one is not a failure.
      if (e.name !== 'AbortError') this.setState({ playing: false, mLoading: false, mErr: true });
    });
  }

  mPlay(k: number, click = true) {
    if (click) this.sfx('clunk');
    const a = this.player();
    a.src = SONGS[k].preview;
    this.pick('music', { song: k, playing: true, mt: 0, mDur: 30, mLoading: true, mErr: false });
    this.mStart();
  }

  mToggle() {
    const s = this.state;
    this.sfx('up');
    if (s.song < 0) {
      this.mPlay(0, false);
      return;
    }
    const a = this.player();
    if (s.playing) {
      a.pause();
      this.pick('music', { playing: false });
    } else {
      if (!a.getAttribute('src') || s.mErr) a.src = SONGS[s.song].preview;
      this.pick('music', { playing: true, mErr: false });
      this.mStart();
    }
  }

  mStop() {
    this.sfx('clunk');
    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
    }
    this.setState({ playing: false, mt: 0 });
  }

  jumpTo(frac: number, fn: () => void) {
    const s = this.scEl;
    if (s && s.scrollWidth > s.clientWidth) s.scrollTo({ left: Math.max(0, s.scrollWidth * frac - s.clientWidth / 2), behavior: 'smooth' });
    fn();
  }

  /** What the boombox screen shows: the song (and artist), scrolling when it doesn't fit. */
  lcdVals() {
    const s = this.state;
    const label = s.song < 0 ? 'PRESS PLAY' : songLabel(s.song);
    const scroll = label.length > LCD_CHARS;
    const gap = '   ✦   ';
    return {
      m_title: scroll ? label + gap + label + gap : label,
      m_titleLabel: s.song < 0 ? 'No song playing' : `Now playing: ${label}`,
      m_titleX: scroll ? 350 : 450,
      m_titleAnchor: scroll ? 'start' : 'middle',
      m_marqCls: scroll && s.playing ? 'run' : '',
      m_marqDur: ((label.length + gap.length) * 0.32).toFixed(1) + 's',
    };
  }

  chessVals() {
    const s = this.state;
    const pos = [...START];
    const gone: boolean[] = [];
    let last = -1;
    for (let m = 0; m < s.step; m++) {
      const [a, b] = MOVES[m];
      const mover = pos.findIndex((sq, n) => sq === a && !gone[n]);
      const cap = pos.findIndex((sq, n) => sq === b && !gone[n]);
      if (cap >= 0) gone[cap] = true;
      if (mover >= 0) {
        pos[mover] = b;
        last = mover;
      }
    }
    const o: Record<string, string> = {};
    pos.forEach((sq, n) => {
      const f = sq.charCodeAt(0) - 97;
      const r = +sq[1];
      const u = (f + 0.5) / 8;
      const vv = (r - 0.5) / 8;
      const xl = CB.xlf + (CB.xlb - CB.xlf) * vv;
      const xr = CB.xrf + (CB.xrb - CB.xrf) * vv;
      o['pst' + n] = `translate:${(xl + (xr - xl) * u).toFixed(1)}px ${(CB.yf + (CB.yb - CB.yf) * vv).toFixed(1)}px;scale:${(1 - 0.32 * vv).toFixed(3)}`;
      o['pcl' + n] = (gone[n] ? 'gone' : '') + (n === last ? ' mv' : '');
    });
    return o;
  }

  renderVals() {
    const s = this.state;
    const range = (n: number) => Array.from({ length: n }, (_, i) => i);
    return {
      pickSeq: s.seq,
      pickLabel: `View ${PANEL_NAMES[s.panel]}`,
      px: SPRITE_PX,
      swipeCls: s.swiped ? 'gone' : '',
      scRef: (el: HTMLElement | null) => {
        this.scEl = el;
      },
      ballRef: (el: SVGGElement | null) => {
        this.ballEl = el;
      },
      roomCls: s.panel ? 'sel-' + s.panel : '',
      pBook: s.panel === 'books',
      pPoem: s.panel === 'poem',
      pChess: s.panel === 'chess',
      pBall: s.panel === 'ball',
      closePanel: () => this.setState({ panel: '' }),
      bookNo: 'Book ' + (s.b + 1) + ' of ' + NB,
      bookTitle: TITLES[s.b],
      bookAuthor: AUTH[s.b],
      prevBook: () => this.setState({ b: (s.b + NB - 1) % NB }),
      nextBook: () => this.setState({ b: (s.b + 1) % NB }),
      ...Object.fromEntries(range(NB).map((i) => ['mb' + i, s.b === i])),
      pickBall: () => this.shoot(),
      scoreTxt: String(s.score).padStart(2, '0'),
      popCls: s.pops ? 'p' + (s.pops % 2) : '',
      ...this.chessVals(),
      moveTxt: s.step === 0 ? 'Click the board to play a move.' : MOVES.slice(0, s.step).map((m) => m[2]).join('  '),
      nextLbl: s.step >= MOVES.length ? 'Play again' : 'Next move',
      nextMove: () => this.advance(),
      resetChess: () => this.pick('chess', { step: 0 }),
      sayHi: () => {
        this.sfx('tock');
        this.setState({ say: (s.say + 1) % SAYS.length, sayOn: true });
        this.later(() => this.setState({ sayOn: false }), 2600);
      },
      sayTxt: SAYS[s.say],
      sayCls: s.sayOn ? 'on' : '',
      ...Object.fromEntries(range(NB).map((i) => ['v_open' + i, () => this.vChoose(i)])),
      ...Object.fromEntries(range(NB).map((i) => ['v_bc' + i, s.vSel === i ? 'on' : ''])),
      ...Object.fromEntries(range(NB).map((i) => ['v_coil' + i, s.vSel === i ? 'spin' : ''])),
      ...Object.fromEntries(['A', 'B', 'C', 'D', '1', '2'].map((k) => ['v_key' + k, () => this.vKey(k)])),
      v_lcd: s.vLcd,
      v_credTxt: String(s.credits),
      v_coin: () => this.vCoin(),
      v_coinCls: s.vCoinN ? 'c' + (s.vCoinN % 2) : '',
      v_shakeCls: s.vShake ? 's' + (s.vShake % 2) : '',
      v_flapCls: s.vFlap ? 'open' : '',
      w_openCls: s.wOpen ? 'open' : '',
      w_qCls: s.wN ? 'q' + (s.wN % 2) : '',
      w_lnCls: s.wWriting ? 'w' + (s.wN % 2) : s.wLines ? 'done' : '',
      w_write: () => this.write(),
      w_toggleScroll: () => {
        if (s.wWriting) return;
        this.sfx('roll');
        this.setState({ wOpen: !s.wOpen });
      },
      w_inkClick: () => {
        this.sfx('drip');
        this.setState({ wDrip: s.wDrip + 1 });
      },
      w_dripCls: s.wDrip ? 'd' + (s.wDrip % 2) : '',
      m_playIcon: s.playing ? '❚❚' : '▶',
      m_toggle: () => this.mToggle(),
      m_stop: () => this.mStop(),
      m_next: () => this.mPlay(((s.song < 0 ? -1 : s.song) + 1) % NT),
      m_prev: () => this.mPlay(((s.song < 0 ? 0 : s.song) + NT - 1) % NT),
      m_spinCls: s.playing ? 'on' : '',
      m_pulseCls: s.playing ? 'on' : '',
      m_noteCls: s.playing ? 'on' : '',
      ...this.lcdVals(),
      m_timeTxt:
        s.song < 0 ? '0:00 / 0:30'
        : s.mErr ? 'NO SIGNAL'
        : s.mLoading && s.playing ? 'TUNING IN…'
        : (s.playing ? '▶ ' : '❚❚ ') + clock(s.mt) + ' / ' + clock(s.mDur),
      m_progW160: ((200 * Math.min(s.mt, s.mDur)) / s.mDur).toFixed(1),
      c1: s.panel === 'books' ? 'on' : '',
      c2: s.panel === 'poem' ? 'on' : '',
      c3: s.panel === 'chess' ? 'on' : '',
      c4: s.panel === 'ball' ? 'on' : '',
      c5: s.panel === 'music' ? 'on' : '',
      jBooks: () => this.jumpTo(0.15, () => this.setState({ vLcd: 'PICK A BOOK', vShake: s.vShake + 1 })),
      jPoem: () => this.jumpTo(0.42, () => this.write()),
      jMusic: () => this.jumpTo(0.62, () => this.mToggle()),
      jChess: () => this.jumpTo(0.84, () => this.advance()),
      jBall: () => this.jumpTo(0.86, () => this.shoot()),
    };
  }
}

export function Hobbies() {
  const v = useDC(() => new HobbiesLogic());
  const box = useRef<HTMLDivElement>(null);
  return (
    <div ref={box} style={{ display: 'contents' }}>
      <HobbiesView v={v} />
      <ScrollHint seq={v.pickSeq} label={v.pickLabel} find={() => box.current?.querySelector(`.${styles.pnl}`) ?? null} />
    </div>
  );
}
