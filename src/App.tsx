import { FitToScreen } from '@/components/FitToScreen/FitToScreen';
import { Nav } from '@/components/Nav/Nav';
import { GameProvider } from '@/game/GameContext';
import { About } from '@/sections/About/About';
import { Footer } from '@/sections/Footer/Footer';
import { Experience } from '@/sections/Experience/Experience';
import { Hobbies } from '@/sections/Hobbies/Hobbies';
import { Home } from '@/sections/Home/Home';
import { Work } from '@/sections/Work/Work';

export function App() {
  return (
    <GameProvider>
      <Nav />
      <main>
        <FitToScreen>
          <Home />
        </FitToScreen>
        <FitToScreen>
          <About />
        </FitToScreen>
        <FitToScreen>
          <Work />
        </FitToScreen>
        <FitToScreen>
          <Experience />
        </FitToScreen>
        {/* Hobbies is already exactly one screen tall. */}
        <Hobbies />
        <FitToScreen>
          <Footer />
        </FitToScreen>
      </main>
    </GameProvider>
  );
}
