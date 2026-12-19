import { PixelSprite } from '@/components/PixelSprite/PixelSprite';
import { SkyBackdrop } from './SkyBackdrop';
import styles from './HandheldConsole.module.css';

interface HandheldConsoleProps {
  skyIndex: number;
  facing: 1 | -1;
  walking: boolean;
  jumping: boolean;
  onLeft: () => void;
  onRight: () => void;
  onJump: () => void;
  onEnter: () => void;
}

const TRACES = ['M40 330 V300 H120', 'M60 470 V500 H150 V520', 'M280 330 V310 H210', 'M250 470 L230 450 H190', 'M90 520 H40 V480', 'M300 420 H320', 'M14 420 H30 V380', 'M200 500 H250 V480'];
const PADS: [number, number][] = [[40, 330], [120, 300], [60, 470], [150, 520], [280, 330], [210, 310], [250, 470], [190, 450], [90, 520], [40, 480], [300, 420], [320, 420], [14, 420], [30, 380], [200, 500], [250, 480]];
const SCREWS: [number, number][] = [[12, 12], [306, 12], [12, 520], [306, 520], [160, 300]];

export function HandheldConsole({ skyIndex, facing, walking, jumping, onLeft, onRight, onJump, onEnter }: HandheldConsoleProps) {
  return (
    <div className={styles.deck}>
      <div className={styles.scale}>
        <div className={styles.body}>
          <span aria-hidden="true" className={`${styles.side} ${styles.sideL}`} />
          <span aria-hidden="true" className={`${styles.side} ${styles.sideR}`} />
          <div className={styles.shell}>
            <svg aria-hidden="true" className={styles.traces} width="330" height="550" viewBox="0 0 330 550">
              {TRACES.map((d) => (
                <path key={d} d={d} />
              ))}
              <g className={styles.pads}>
                {PADS.map(([cx, cy]) => (
                  <circle key={`${cx}-${cy}`} cx={cx} cy={cy} r="3" />
                ))}
              </g>
            </svg>
            <span aria-hidden="true" className={styles.chip} style={{ left: 262, top: 500, width: 26, height: 18 }} />
            <span aria-hidden="true" className={styles.chip} style={{ left: 150, top: 478, width: 22, height: 16 }} />
            {SCREWS.map(([left, top]) => (
              <span key={`${left}-${top}`} aria-hidden="true" className={styles.screw} style={{ left, top }} />
            ))}
            <div aria-hidden="true" className={styles.slot}>
              <span />
            </div>

            <div className={styles.bezel}>
              <div className={styles.screen}>
                <SkyBackdrop active={skyIndex} position="center 75%" />
                <div className={styles.stage}>
                  <div className={jumping ? styles.jump : undefined}>
                    <PixelSprite width={56} facing={facing} walking={walking} />
                  </div>
                </div>
                <span aria-hidden="true" className={styles.shadow} />
                <span aria-hidden="true" className={styles.scanlines} />
                {(['tl', 'tr', 'bl', 'br'] as const).map((corner) => (
                  <i key={corner} aria-hidden="true" className={`${styles.bracket} ${styles[corner]}`} />
                ))}
              </div>
              <div className={styles.status}>
                <span className={styles.ledLabel}>
                  <span className={styles.led} aria-hidden="true" />
                  CLEAR · PJ-27
                </span>
                <span aria-hidden="true" className={styles.battery}>
                  <i />
                  <i />
                  <i />
                </span>
              </div>
            </div>

            <div className={styles.dpadRing}>
              <div className={styles.dpad}>
                <button type="button" className={styles.key} onClick={onJump} aria-label="Jump" style={{ left: 29, top: 0 }}>
                  ▲
                </button>
                <button type="button" className={styles.key} onClick={onLeft} aria-label="Walk left" style={{ left: 0, top: 29 }}>
                  ◀
                </button>
                <button type="button" className={styles.key} onClick={onRight} aria-label="Walk right" style={{ left: 58, top: 29 }}>
                  ▶
                </button>
                <button type="button" className={styles.key} onClick={onEnter} aria-label="Open the nearest section" style={{ left: 29, top: 58 }}>
                  ▼
                </button>
                <span aria-hidden="true" className={styles.hub} />
                <span aria-hidden="true" className={styles.hubDot} />
              </div>
            </div>
            <span aria-hidden="true" className={styles.sparkle}>
              ✦
            </span>
            <div aria-hidden="true" className={styles.speaker} />
            <button type="button" className={styles.ab} onClick={onJump} aria-label="A: jump" style={{ left: 250, top: 336 }}>
              A
            </button>
            <button type="button" className={styles.ab} onClick={onEnter} aria-label="B: open the nearest section" style={{ left: 196, top: 372 }}>
              B
            </button>
            <div aria-hidden="true" className={styles.legend}>
              <span>A · JUMP</span>
              <span>B · ENTER</span>
            </div>
          </div>
        </div>
      </div>
      <p className={styles.hint}>◀ ▶ WALK, ▲ JUMP, ▼ ENTER</p>
    </div>
  );
}
