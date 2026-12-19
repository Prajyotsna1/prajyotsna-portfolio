import type { KeyboardEvent, MouseEvent } from 'react';
import { PixelSprite } from '@/components/PixelSprite/PixelSprite';
import type { Coin, Sign, useWalker } from './useWalker';
import styles from './PlayWorld.module.css';

interface PlayWorldProps {
  coins: Coin[];
  signs: Sign[];
  collected: boolean[];
  poppedCoin: number | null;
  showSecret: boolean;
  walker: ReturnType<typeof useWalker>;
}

export function PlayWorld({ coins, signs, collected, poppedCoin, showSecret, walker }: PlayWorldProps) {
  const onClick = (e: MouseEvent<HTMLDivElement>) => {
    if ((e.target as HTMLElement).closest('a,button')) return;
    const r = e.currentTarget.getBoundingClientRect();
    walker.walkTo(((e.clientX - r.left) / r.width) * 100);
  };

  const onKeyDown = (e: KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowRight' || e.key === 'ArrowLeft') {
      e.preventDefault();
      walker.step(e.key === 'ArrowRight' ? 7 : -7);
    } else if (e.key === ' ' || e.key === 'ArrowUp') {
      e.preventDefault();
      walker.jump();
    } else if (e.key === 'Enter') {
      walker.enterNearest();
    }
  };

  return (
    <div
      className={styles.world}
      tabIndex={0}
      onClick={onClick}
      onKeyDown={onKeyDown}
      aria-label="Play area. Left and right arrows walk, space jumps, enter opens the nearest sign."
    >
      <p className={styles.prompt}>CLICK TO WALK · GRAB THE COINS</p>

      {signs.map((s, i) => (
        <a
          key={s.id}
          ref={(el) => {
            walker.signRefs.current[i] = el;
          }}
          className={styles.sign}
          href={`#${s.id}`}
          style={{ left: `${s.x}%` }}
          onMouseEnter={() => walker.setBubble(`${s.label} this way!`)}
        >
          <span className={`${styles.board} ${s.accent ? styles.accent : ''}`}>{s.label.toUpperCase()}</span>
          <span className={styles.post} />
        </a>
      ))}

      {coins.map((c, i) => (
        <div key={i}>
          {!collected[i] && (
            <button
              type="button"
              aria-label="Coin"
              className={styles.coin}
              style={{ left: `${c.x}%`, bottom: c.y }}
              onClick={(e) => {
                e.stopPropagation();
                walker.walkTo(c.x);
              }}
            >
              <svg className={styles.coinSpin} width="26" height="26" viewBox="0 0 8 8" shapeRendering="crispEdges" aria-hidden="true">
                <path fill="#e8a33a" d="M2 0h4v1h1v1h1v4h-1v1h-1v1h-4v-1h-1v-1h-1v-4h1v-1h1z" />
                <path fill="#ffe48a" d="M3 2h2v4h-2z" />
              </svg>
            </button>
          )}
          {poppedCoin === i && (
            <span className={styles.plus} style={{ left: `${c.x}%`, bottom: c.y }}>
              +20
            </span>
          )}
        </div>
      ))}

      <div className={styles.player} style={{ left: `${walker.x}%`, transitionDuration: `${walker.duration}s` }}>
        <div className={styles.bubble} style={walker.x > 70 ? { right: 0 } : { left: 0 }} aria-live="polite">
          {walker.bubble}
        </div>
        <div className={walker.jumping ? styles.jump : undefined}>
          <PixelSprite width={64} facing={walker.facing} walking={walker.walking} />
        </div>
      </div>

      {showSecret && (
        <div className={styles.toast} role="status">
          <p className={styles.toastTitle}>Level up!</p>
          <p className={styles.toastBody}>Secret: I write and recite poetry.</p>
        </div>
      )}

      <div className={styles.ground} aria-hidden="true">
        <span />
      </div>
    </div>
  );
}
