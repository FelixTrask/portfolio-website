import { useCallback, useEffect, useState } from 'react';
import { useApp } from './AppState';
import BootScreen from './components/BootScreen';
import Bubbles from './components/Bubbles';
import Taskbar from './components/Taskbar';
import Toasts from './components/Toasts';
import { NAV } from './data';
import { useGitHub } from './hooks/useGitHub';
import { useActiveSection } from './hooks/useMisc';
import About from './sections/About';
import Aquarium from './sections/Aquarium';
import Faq from './sections/Faq';
import Footer from './sections/Footer';
import Hero from './sections/Hero';
import Marquee from './sections/Marquee';
import Projects from './sections/Projects';
import Stats from './sections/Stats';
import Terminal from './sections/Terminal';

const SECTION_IDS = ['home', ...NAV.map((n) => n.id)];
const KONAMI = ['ArrowUp', 'ArrowUp', 'ArrowDown', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'ArrowLeft', 'ArrowRight', 'b', 'a'];

// The intro plays once per browser session (or on demand from the start menu).
const seenIntro = () => {
  try {
    return sessionStorage.getItem('aero:booted') === '1';
  } catch {
    return false;
  }
};

export default function App() {
  const { startStorm, unlock } = useApp();
  const [booting, setBooting] = useState(() => !seenIntro());
  const [bootKey, setBootKey] = useState(0);
  const active = useActiveSection(SECTION_IDS);
  const github = useGitHub();

  const finishBoot = useCallback(() => {
    setBooting(false);
    try {
      sessionStorage.setItem('aero:booted', '1');
    } catch {
      /* fine */
    }
  }, []);

  // Scroll position drives the hero parallax.
  useEffect(() => {
    let raf = 0;
    const update = () => {
      raf = 0;
      const max = document.documentElement.scrollHeight - window.innerHeight || 1;
      const root = document.documentElement.style;
      root.setProperty('--sy', String(window.scrollY));
      root.setProperty('--p', (window.scrollY / max).toFixed(4));
    };
    const onScroll = () => {
      if (!raf) raf = requestAnimationFrame(update);
    };
    update();
    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('resize', onScroll);
    return () => {
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', onScroll);
      cancelAnimationFrame(raf);
    };
  }, []);

  useEffect(() => {
    let i = 0;
    const onKey = (e) => {
      const key = e.key.length === 1 ? e.key.toLowerCase() : e.key;
      i = key === KONAMI[i] ? i + 1 : key === KONAMI[0] ? 1 : 0;
      if (i === KONAMI.length) {
        i = 0;
        startStorm();
        unlock('konami');
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [startStorm, unlock]);

  useEffect(() => {
    document.documentElement.classList.toggle('is-booting', booting);
  }, [booting]);

  const replayIntro = useCallback(() => {
    window.scrollTo({ top: 0 });
    setBootKey((k) => k + 1);
    setBooting(true);
  }, []);

  return (
    <>
      <Bubbles />

      <Taskbar active={active} avatar={github.data?.user.avatar} onReplayIntro={replayIntro} />

      <main className="page" inert={booting ? true : undefined}>
        <Hero booted={!booting} />
        <Aquarium />
        <About />
        <Marquee text="make cool things" />
        <Projects github={github} />
        <Stats github={github} />
        <Terminal />
        <Faq github={github} />
        <Footer onReplayIntro={replayIntro} />
      </main>

      <Toasts />

      {booting && <BootScreen key={bootKey} onDone={finishBoot} />}
    </>
  );
}
