import { SPRITE, type PixelLayer } from '@/data/sprite';
import styles from './PixelSprite.module.css';

interface PixelSpriteProps {
  width?: number;
  walking?: boolean;
  facing?: 1 | -1;
  className?: string;
}

function Layers({ layers }: { layers: PixelLayer[] }) {
  return (
    <>
      {layers.map((l) => (
        <path key={l.color} d={l.d} fill={l.color} />
      ))}
    </>
  );
}

export function PixelSprite({ width = 64, walking = false, facing = 1, className }: PixelSpriteProps) {
  return (
    <div className={[walking ? '' : styles.bob, className].filter(Boolean).join(' ')}>
      <svg
        className={styles.sprite}
        width={width}
        height={width * 1.5}
        viewBox="0 0 16 24"
        shapeRendering="crispEdges"
        role="img"
        aria-label="Pixel Prajyotsna"
        style={{ transform: `scaleX(${facing})` }}
      >
        <Layers layers={SPRITE.body} />
        <g className={styles.eyes}>
          <Layers layers={SPRITE.eyes} />
        </g>
        <g className={walking ? styles.walkA : undefined}>
          <Layers layers={SPRITE.legsA} />
        </g>
        <g className={walking ? styles.walkB : styles.hidden}>
          <Layers layers={SPRITE.legsB} />
        </g>
      </svg>
    </div>
  );
}
