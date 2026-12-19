import { useEffect, useRef, useState } from 'react';
import { createPortal } from 'react-dom';
import styles from './ScrollHint.module.css';

interface ScrollHintProps {
  /** Goes up by one each time the visitor picks something. 0 means nothing picked yet. */
  seq: number;
  /** Button text, e.g. "View CyberSentinel". */
  label: string;
  /** Finds the element that shows what was picked (a card, a panel, a screen). */
  find: () => HTMLElement | null;
}

/** Room left at the top for the floating nav, so the target isn't hidden under it. */
const NAV_SPACE = 96;
const PHONE = '(max-width: 700px)';

/**
 * Phones only. When the visitor picks something whose details open somewhere off screen,
 * a floating button points at them; tapping it scrolls there. It goes away once the
 * details are in view, after a few seconds, or on the next pick.
 */
export function ScrollHint({ seq, label, find }: ScrollHintProps) {
  const [hint, setHint] = useState<{ dir: 'up' | 'down'; label: string } | null>(null);
  const target = useRef<HTMLElement | null>(null);
  const findRef = useRef(find);
  findRef.current = find;

  useEffect(() => {
    if (!seq || !window.matchMedia(PHONE).matches) return;
    let io: IntersectionObserver | undefined;
    let timer = 0;

    const mostlyVisible = (el: HTMLElement) => {
      const r = el.getBoundingClientRect();
      const shown = Math.min(r.bottom, window.innerHeight) - Math.max(r.top, NAV_SPACE);
      return shown >= Math.min(r.height, window.innerHeight - NAV_SPACE) * 0.5;
    };

    // Wait a frame so the picked item's details have rendered.
    const frame = requestAnimationFrame(() => {
      const el = findRef.current();
      if (!el || mostlyVisible(el)) return;
      target.current = el;
      setHint({ dir: el.getBoundingClientRect().top > NAV_SPACE ? 'down' : 'up', label });
      io = new IntersectionObserver(
        () => {
          if (mostlyVisible(el)) setHint(null);
        },
        { threshold: [0, 0.25, 0.5, 0.75, 1] },
      );
      io.observe(el);
      timer = window.setTimeout(() => setHint(null), 8000);
    });

    return () => {
      cancelAnimationFrame(frame);
      io?.disconnect();
      window.clearTimeout(timer);
      setHint(null);
    };
    // Only a new pick should start a new hint.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [seq]);

  if (!hint) return null;

  const go = () => {
    const el = target.current;
    setHint(null);
    if (!el) return;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    window.scrollTo({
      top: el.getBoundingClientRect().top + window.scrollY - NAV_SPACE,
      behavior: calm ? 'auto' : 'smooth',
    });
  };

  return createPortal(
    <button type="button" className={styles.hint} onClick={go}>
      <span className={hint.dir === 'up' ? `${styles.arrow} ${styles.up}` : styles.arrow} aria-hidden="true">
        {hint.dir === 'up' ? '▲' : '▼'}
      </span>
      {hint.label}
    </button>,
    document.body,
  );
}
