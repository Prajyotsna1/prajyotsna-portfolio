import { createContext, useCallback, useContext, useMemo, useState, type ReactNode } from 'react';

export const COIN_COUNT = 5;
const XP_PER_COIN = 20;

interface GameState {
  collected: boolean[];
  coins: number;
  xp: number;
  level: number;
  collect: (index: number) => number;
}

const GameContext = createContext<GameState | null>(null);

export function GameProvider({ children }: { children: ReactNode }) {
  const [collected, setCollected] = useState<boolean[]>(() => Array(COIN_COUNT).fill(false));

  const collect = useCallback(
    (index: number) => {
      const next = collected.map((c, i) => c || i === index);
      setCollected(next);
      return next.filter(Boolean).length;
    },
    [collected],
  );

  const value = useMemo(() => {
    const coins = collected.filter(Boolean).length;
    const xp = Math.min(100, coins * XP_PER_COIN);
    return { collected, coins, xp, level: 1 + Math.floor(xp / 40), collect };
  }, [collected, collect]);

  return <GameContext.Provider value={value}>{children}</GameContext.Provider>;
}

export function useGame(): GameState {
  const ctx = useContext(GameContext);
  if (!ctx) throw new Error('useGame must be used inside GameProvider');
  return ctx;
}
