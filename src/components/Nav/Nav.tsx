import { useEffect, useRef, useState } from 'react';
import { SECTIONS } from '@/data/sections';
import { useActiveSection } from '@/hooks/useActiveSection';
import { useScrolled } from '@/hooks/useScrolled';
import { useSky } from '@/hooks/useSky';
import { COIN_COUNT, useGame } from '@/game/GameContext';
import styles from './Nav.module.css';

const IDS = SECTIONS.map((s) => s.id);

export function Nav() {
  const pill = useScrolled(40);
  const active = useActiveSection(IDS);
  const { sky } = useSky();
  const { coins, xp, level } = useGame();
  const [open, setOpen] = useState(false);
  const headerRef = useRef<HTMLElement>(null);
  // An open phone menu always sits on the frosted pill, so its links stay readable.
  const dark = sky.light && !pill && !open;

  // Phone menu: close on Escape or a tap outside it.
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false);
    const onDown = (e: PointerEvent) => {
      if (!headerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onDown);
    };
  }, [open]);

  return (
    <div className={styles.wrap}>
      <header
        ref={headerRef}
        className={[styles.nav, (pill || open) && styles.pill, dark && styles.dark, open && styles.open].filter(Boolean).join(' ')}
      >
        <a href="#top" className={styles.logo} onClick={() => setOpen(false)}>
          prajyotsna<span className={styles.dot}>.</span>
        </a>
        <nav id="site-sections" className={styles.links} aria-label="Sections">
          {SECTIONS.map((s) => (
            <a key={s.id} href={`#${s.id}`} aria-current={active === s.id ? 'true' : undefined} onClick={() => setOpen(false)}>
              {s.label}
            </a>
          ))}
        </nav>
        <span className={styles.stats}>
          <span>LVL {String(level).padStart(2, '0')}</span>
          <span className={styles.xpbar} role="meter" aria-label="Experience points" aria-valuenow={xp} aria-valuemin={0} aria-valuemax={100}>
            <span style={{ width: `calc(${xp}% - 2px)` }} />
          </span>
          <span className={styles.coins}>
            ◆ {coins}/{COIN_COUNT}
          </span>
        </span>
        <button
          type="button"
          className={styles.menuBtn}
          aria-expanded={open}
          aria-controls="site-sections"
          aria-label={open ? 'Close menu' : 'Open menu'}
          onClick={() => setOpen((o) => !o)}
        >
          <svg viewBox="0 0 10 10" width="20" height="20" shapeRendering="crispEdges" aria-hidden="true">
            {open ? (
              <path d="M1 1h2v1h1v1h2v-1h1v-1h2v2h-1v1h-1v2h1v1h1v2h-2v-1h-1v-1h-2v1h-1v1h-2v-2h1v-1h1v-2h-1v-1h-1z" fill="currentColor" />
            ) : (
              <path d="M1 2h8v2h-8zM1 5h8v2h-8zM1 8h8v2h-8z" transform="translate(0 -1)" fill="currentColor" />
            )}
          </svg>
        </button>
      </header>
    </div>
  );
}
