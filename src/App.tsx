import { ConsoleGuard } from './components/ConsoleGuard';
import { SpaceBg } from './components/SpaceBg';
import { ErenTitan } from './components/ErenTitan';
import { HollowPurple } from './components/HollowPurple';
import { Intro } from './components/Intro';
import { KonamiToast } from './components/KonamiToast';
import { PrintCv } from './components/PrintCv';
import { ProjectPeek } from './components/ProjectPeek';
import { usePrintTitle } from './hooks/usePrintTitle';
import { useReveal } from './hooks/useMotion';
import { Contact } from './sections/Contact';
import { Hero } from './sections/Hero';
import { Nav } from './sections/Nav';
import { Parcours } from './sections/Parcours';
import { Passions } from './sections/Passions';
import { Projects } from './sections/Projects';
import { Terminal } from './sections/Terminal';

export default function App() {
  usePrintTitle();
  useReveal();

  return (
    <>
      <Intro />
      <div className="screen">
        {/* Fond « espace » ; l'ancien fond de points reste dans DotGrid.tsx. */}
        <SpaceBg />
        <ProjectPeek />
        <a className="skip-link" href="#projets">Aller au contenu</a>
        <Nav />
        <main id="top">
          <Hero />
          <Projects />
          <Parcours />
          <Passions />
          <Terminal />
        </main>
        <Contact />
      </div>
      <KonamiToast />
      <HollowPurple />
      <ErenTitan />
      <ConsoleGuard />
      <PrintCv />
    </>
  );
}
