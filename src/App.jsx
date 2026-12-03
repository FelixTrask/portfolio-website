// src/App.jsx
import React, { useEffect } from 'react';
import { MotionConfig } from 'framer-motion';
import Nav from './components/Nav';
import EvolvingName from './components/EvolvingName';
import Projects from './components/Projects';
import About from './components/About';
import Toolbox from './components/Toolbox';
import Contact from './components/Contact';
import Footer from './components/Footer';
import { ThemeProvider } from './hooks/useTheme';
import useActiveSection from './hooks/useActiveSection';
import useGithub from './hooks/useGithub';
import { profile, projects, sections } from './data/content';

const sectionIds = ['home', ...sections.map((s) => s.id)];
// Private repos 404 on the public API, so don't ask for them.
const featuredRepos = projects.filter((p) => !p.private).map((p) => p.repo);

function Site() {
  const active = useActiveSection(sectionIds);
  const github = useGithub(profile.github, featuredRepos);

  useEffect(() => {
    // eslint-disable-next-line no-console
    console.log(
      '%cHey, curious one.%c\nThe dots up top are a genetic algorithm. Source is on GitHub. Say hi: ' + profile.email,
      'font: 700 16px system-ui; color: #F5F5F7; background: #0B7A66; padding: 6px 10px; border-radius: 8px',
      'font: 13px system-ui'
    );
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-clip">
      <a
        href="#main"
        className="fixed left-4 top-2 z-[70] -translate-y-24 rounded-full bg-fg px-4 py-2 text-sm font-semibold text-bg transition focus:translate-y-0"
      >
        Skip to content
      </a>

      <Nav active={active} />

      <main id="main">
        <EvolvingName />
        <Projects github={github} />
        <About />
        <Toolbox />
        <Contact />
      </main>

      <Footer />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <MotionConfig reducedMotion="user">
        <Site />
      </MotionConfig>
    </ThemeProvider>
  );
}
