import { SKIES } from '@/data/sky';
import styles from './SkyBackdrop.module.css';

interface SkyBackdropProps {
  active: number;
  position?: string;
}

export function SkyBackdrop({ active, position = 'center top' }: SkyBackdropProps) {
  return (
    <div className={styles.backdrop} aria-hidden="true">
      {SKIES.map((sky, i) => (
        <div
          key={sky.name}
          className={styles.layer}
          style={{ backgroundImage: `url(${sky.src})`, backgroundPosition: position, opacity: i === active ? 1 : 0 }}
        />
      ))}
    </div>
  );
}
