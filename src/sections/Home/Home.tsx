import { useCallback, useEffect, useRef, useState } from 'react';
import { COIN_COUNT, useGame } from '@/game/GameContext';
import { useSky } from '@/hooks/useSky';
import { HandheldConsole } from './HandheldConsole';
import { PlayWorld } from './PlayWorld';
import { SkyBackdrop } from './SkyBackdrop';
import { useWalker, type Coin, type Sign } from './useWalker';
import styles from './Home.module.css';

const COINS: Coin[] = [
  { x: 10, y: 150 },
  { x: 31, y: 190 },
  { x: 52, y: 160 },
  { x: 73, y: 200 },
  { x: 93, y: 150 },
];

const SIGNS: Sign[] = [
  { id: 'about', label: 'About', x: 20 },
  { id: 'work', label: 'Work', x: 41 },
  { id: 'experience', label: 'Experience', x: 62 },
  { id: 'contact', label: 'Contact', x: 83, accent: true },
];

export function Home() {
  const { index: skyIndex, sky } = useSky();
  const { collected, collect } = useGame();
  const [poppedCoin, setPoppedCoin] = useState<number | null>(null);
  const [showSecret, setShowSecret] = useState(false);
  const popTimer = useRef<number>();
  const secretTimer = useRef<number>();

  const onCollect = useCallback(
    (i: number) => {
      const total = collect(i);
      setPoppedCoin(i);
      window.clearTimeout(popTimer.current);
      popTimer.current = window.setTimeout(() => setPoppedCoin(null), 1000);
      walkerRef.current?.setBubble(total === COIN_COUNT ? 'All five! Secret unlocked.' : `Nice, ${total} of ${COIN_COUNT} coins.`);
      if (total === COIN_COUNT) {
        setShowSecret(true);
        window.clearTimeout(secretTimer.current);
        secretTimer.current = window.setTimeout(() => setShowSecret(false), 4000);
      }
    },
    [collect],
  );

  const walker = useWalker({ coins: COINS, signs: SIGNS, collected, onCollect });
  const walkerRef = useRef(walker);
  walkerRef.current = walker;

  useEffect(
    () => () => {
      window.clearTimeout(popTimer.current);
      window.clearTimeout(secretTimer.current);
    },
    [],
  );

  return (
    <div id="top" className={`${styles.home} ${sky.light ? styles.light : ''}`}>
      <SkyBackdrop active={skyIndex} />
      <div className={styles.wrap}>
        <section className={styles.hero} aria-labelledby="home-title">
          <div className={styles.intro}>
            <p className={styles.eyebrow}>Player 01 &nbsp;/&nbsp; IT engineer &nbsp;/&nbsp; Class of 2027</p>
            <h1 id="home-title" className={styles.title}>
              Prajyotsna
            </h1>
            <p className={styles.lede}>
              I build websites and test frameworks that make releases calmer. Off-screen, I write poems.
            </p>
            <div className={styles.actions}>
              <a className={styles.cta} href="#work">
                See my work <span aria-hidden="true">→</span>
              </a>
              <a className={styles.link} href="#contact">
                Say hello
              </a>
            </div>
          </div>
          <HandheldConsole
            skyIndex={skyIndex}
            facing={walker.facing}
            walking={walker.walking}
            jumping={walker.jumping}
            onLeft={() => walker.step(-8)}
            onRight={() => walker.step(8)}
            onJump={walker.jump}
            onEnter={walker.enterNearest}
          />
        </section>
      </div>
      <PlayWorld coins={COINS} signs={SIGNS} collected={collected} poppedCoin={poppedCoin} showSecret={showSecret} walker={walker} />
    </div>
  );
}
