import { useEffect, useReducer, useRef } from 'react';
import { SKIES, skyIndexAt } from '@/data/sky';

/**
 * Small bridge between the design canvas' component model and React.
 *
 * Each canvas section keeps its behaviour in a class with `state`, `setState`
 * and `renderVals()`, the same shape the canvas uses, so the logic ports 1:1.
 * `useDC` owns one instance per mounted section and re-renders on `setState`.
 */
export abstract class DCLogic<S extends object> {
  abstract state: S;
  private rerender?: () => void;

  setState(patch: Partial<S>) {
    this.state = { ...this.state, ...patch };
    this.rerender?.();
  }

  componentDidMount?(): void;
  componentWillUnmount?(): void;
  abstract renderVals(): Record<string, unknown>;

  /** @internal */
  attach(rerender?: () => void) {
    this.rerender = rerender;
  }
}

export function useDC<T extends DCLogic<object>>(create: () => T): Record<string, any> {
  const ref = useRef<T>();
  if (!ref.current) ref.current = create();
  const [, force] = useReducer((n: number) => n + 1, 0);

  useEffect(() => {
    const logic = ref.current!;
    logic.attach(force);
    logic.componentDidMount?.();
    return () => {
      logic.componentWillUnmount?.();
      logic.attach(undefined);
    };
  }, []);

  return ref.current.renderVals();
}

/** Maps space-separated class names through a CSS module, leaving unknown names as they are. */
export function makeCx(styles: Record<string, string>) {
  const cache = new Map<string, string>();
  return (names: string) => {
    let out = cache.get(names);
    if (out === undefined) {
      out = names
        .split(/\s+/)
        .filter(Boolean)
        .map((n) => styles[n] ?? n)
        .join(' ');
      cache.set(names, out);
    }
    return out;
  };
}

const styleCache = new Map<string, Record<string, string>>();

/** Parses an inline CSS string (as written on the canvas) into a React style object. */
export function sx(css: string): Record<string, string> {
  let out = styleCache.get(css);
  if (out) return out;
  out = {};
  for (const decl of css.split(';')) {
    const i = decl.indexOf(':');
    if (i < 0) continue;
    const prop = decl.slice(0, i).trim();
    const value = decl.slice(i + 1).trim();
    if (!prop || !value) continue;
    const key = prop.startsWith('--')
      ? prop
      : prop.replace(/^-(webkit|moz|ms)-/, (_, p: string) => p[0].toUpperCase() + p.slice(1) + '-').replace(/-([a-z])/g, (_, ch: string) => ch.toUpperCase());
    out[key] = value;
  }
  if (styleCache.size > 2000) styleCache.clear();
  styleCache.set(css, out);
  return out;
}

const ROWS = [
  '....OOOOOOOO....', '...OHHHHHHHHO...', '..OHHHHHHHCCHO..', '..OHHHHHHHHHHO..', '.OHHHHSSSSHHHHO.', '.OHHSSSSSSSSHHO.',
  '.OHSSESSSSESSHO.', '.OHSSESSSSESSHO.', '.OHSBSSSSSSBSHO.', '.OHHSSSMMSSSHHO.', '.OHHHSSSSSSHHHO.', '.OHHOOSSSSOOHHO.',
  'OHHOTTTTTTTTOHHO', 'OHHTTTTTTTTTTHHO', '.HOTTTTLLTTTTOH.', '.HOTTTLLLLTTTOH.', '..OSTTTTTTTTSO..', '..OSDDDDDDDDSO..',
  '...OPPPPPPPPO...', '...OPPPOOPPPO...', '...OPPPOOPPPO...', '...OPPO..OPPO...', '...OKKO..OKKO...', '..OKKKO..OKKKO..',
];
const MAP: Record<string, string> = {
  O: '#1b1452', H: '#2b1b2e', S: '#c98b63', B: '#f08aa8', M: '#8a3b4a', T: '#ff6fb5',
  D: '#c2408a', L: '#fff6ee', C: '#ffe48a', P: '#3b2a9a', K: '#fff6ee',
};

/** The pixel character as individual cells, the way the canvas sections draw it. */
export const SPRITE_PX: { x: number; y: number; c: string }[] = [];
export const SPRITE_EYES: { x: number; y: number }[] = [];
ROWS.forEach((r, y) => {
  for (let x = 0; x < 16; x++) {
    const k = r[x];
    if (k === 'E') SPRITE_EYES.push({ x, y });
    else if (MAP[k]) SPRITE_PX.push({ x, y, c: MAP[k] });
  }
});

/** One entry per sky layer; only the current IST sky is visible. */
export function skyLayers() {
  const d = new Date();
  const minute = (d.getUTCHours() * 60 + d.getUTCMinutes() + 330) % 1440;
  const idx = skyIndexAt(minute);
  return SKIES.map((_, i) => ({ cls: 's' + i, op: i === idx ? '1' : '0' }));
}
