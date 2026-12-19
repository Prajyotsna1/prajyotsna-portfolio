import { useLayoutEffect, useRef, type ReactNode } from 'react';

interface FitToScreenProps {
  children: ReactNode;
  /** Smallest scale allowed, so text never gets too small to read. */
  min?: number;
}

/** On-screen size of one background grid square, the same in every section. */
const GRID_PX = 56;
/** On-screen thickness of a grid line. */
const GRID_LINE_PX = 4;

let alignFrame = 0;

/**
 * Each section is scaled by its own amount, which would scale its background grid too.
 * This gives every section CSS variables that undo its scale and shift the grid so the
 * squares are one size everywhere and the lines continue from one section into the next:
 * --grid-size, --grid-line and --grid-y (used by the sections' `.grid` backgrounds).
 */
function scheduleGridAlign() {
  if (alignFrame) return;
  alignFrame = requestAnimationFrame(() => {
    alignFrame = 0;
    document.querySelectorAll<HTMLElement>('[data-fit]').forEach((el) => {
      const zoom = parseFloat(el.style.zoom) || 1;
      const top = el.getBoundingClientRect().top + window.scrollY;
      const shift = (((-top % GRID_PX) + GRID_PX) % GRID_PX) / zoom;
      el.style.setProperty('--grid-size', `${GRID_PX / zoom}px`);
      el.style.setProperty('--grid-line', `${GRID_LINE_PX / zoom}px`);
      el.style.setProperty('--grid-y', `${shift}px`);
    });
  });
}

/**
 * Scales a section down (never up) so it fits in one screen height.
 * Only on desktop widths; phones scroll normally.
 */
export function FitToScreen({ children, min = 0.7 }: FitToScreenProps) {
  const ref = useRef<HTMLDivElement>(null);

  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    let frame = 0;

    const fit = () => {
      frame = 0;
      el.style.zoom = '';
      if (window.innerWidth >= 1000) {
        // Measure twice: a smaller zoom gives the layout more width, which can change its height.
        let zoom = 1;
        for (let i = 0; i < 2; i++) {
          const natural = el.getBoundingClientRect().height / zoom;
          zoom = Math.max(min, Math.min(1, window.innerHeight / natural));
          el.style.zoom = String(zoom);
        }
      }
      // Any section's height change moves the sections below it, so realign them all.
      scheduleGridAlign();
    };

    const schedule = () => {
      if (!frame) frame = requestAnimationFrame(fit);
    };

    fit();
    document.fonts?.ready.then(schedule);
    const late = window.setTimeout(schedule, 500);
    window.addEventListener('resize', schedule);
    return () => {
      cancelAnimationFrame(frame);
      window.clearTimeout(late);
      window.removeEventListener('resize', schedule);
    };
  }, [min]);

  return (
    <div ref={ref} data-fit="">
      {children}
    </div>
  );
}
