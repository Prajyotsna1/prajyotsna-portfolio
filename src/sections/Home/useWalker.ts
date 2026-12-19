import { useCallback, useEffect, useRef, useState } from 'react';

export interface Coin {
  x: number;
  y: number;
}

export interface Sign {
  id: string;
  label: string;
  x: number;
  accent?: boolean;
}

interface WalkerOptions {
  coins: Coin[];
  signs: Sign[];
  collected: boolean[];
  onCollect: (index: number) => void;
}

const MIN_X = 8;
const MAX_X = 92;
const SECONDS_PER_PERCENT = 0.035;
const JUMP_MS = 560;

export function useWalker({ coins, signs, collected, onCollect }: WalkerOptions) {
  const [x, setX] = useState(9);
  const [duration, setDuration] = useState(0);
  const [facing, setFacing] = useState<1 | -1>(1);
  const [walking, setWalking] = useState(false);
  const [jumping, setJumping] = useState(false);
  const [bubble, setBubble] = useState('Hi! Click the ground and I will walk there.');

  const xRef = useRef(x);
  const jumpingRef = useRef(false);
  const collectedRef = useRef(collected);
  const signRefs = useRef<(HTMLAnchorElement | null)[]>([]);
  const walkTimer = useRef<number>();
  const jumpTimer = useRef<number>();

  collectedRef.current = collected;

  useEffect(
    () => () => {
      window.clearTimeout(walkTimer.current);
      window.clearTimeout(jumpTimer.current);
    },
    [],
  );

  const arrive = useCallback(
    (at: number) => {
      const coin = coins.findIndex((c, i) => !collectedRef.current[i] && Math.abs(c.x - at) < 4);
      if (coin >= 0) return onCollect(coin);
      const sign = signs.findIndex((s) => Math.abs(s.x - at) < 5);
      if (sign >= 0) setBubble(`${signs[sign].label}? Press B or Enter.`);
    },
    [coins, signs, onCollect],
  );

  const walkTo = useCallback(
    (target: number) => {
      const next = Math.max(MIN_X, Math.min(MAX_X, target));
      const secs = Math.max(0.2, Math.abs(next - xRef.current) * SECONDS_PER_PERCENT);
      setFacing(next < xRef.current ? -1 : 1);
      setDuration(secs);
      setX(next);
      setWalking(true);
      xRef.current = next;
      window.clearTimeout(walkTimer.current);
      walkTimer.current = window.setTimeout(() => {
        setWalking(false);
        arrive(next);
      }, secs * 1000);
    },
    [arrive],
  );

  const step = useCallback((delta: number) => walkTo(xRef.current + delta), [walkTo]);

  const jump = useCallback(() => {
    if (jumpingRef.current) return;
    jumpingRef.current = true;
    setJumping(true);
    jumpTimer.current = window.setTimeout(() => {
      jumpingRef.current = false;
      setJumping(false);
    }, JUMP_MS);
  }, []);

  const enterNearest = useCallback(() => {
    const sign = signs.findIndex((s) => Math.abs(s.x - xRef.current) < 7);
    const el = sign >= 0 ? signRefs.current[sign] : null;
    if (el) el.click();
    else setBubble('Walk me to a sign first.');
  }, [signs]);

  return { x, duration, facing, walking, jumping, bubble, setBubble, walkTo, step, jump, enterNearest, signRefs };
}
