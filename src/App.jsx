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
import Toast from './components/Toast';
import { ThemeProvider } from './hooks/useTheme';
import { ToastProvider } from './hooks/useToast';
import useActiveSection from './hooks/useActiveSection';
import useGithub from './hooks/useGithub';
import { profile, projects, sections } from './data/content';

const sectionIds = ['home', ...sections.map((s) => s.id)];
const featuredRepos = projects.map((p) => p.repo);

function Site() {
  const active = useActiveSection(sectionIds);
  const github = useGithub(profile.github, featuredRepos);

  useEffect(() => {
    // eslint-disable-next-line no-console
    console.log(
      '%cHey, curious one.%c\nThe dots up top are a genetic algorithm. Source is on GitHub. Say hi: ' + profile.email,
      'font: 700 16px system-ui; color: #DCE8D5; background: #12352E; padding: 6px 10px',
      'font: 13px system-ui'
    );
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-clip">
      <a
        href="#main"
        className="fixed left-4 top-4 z-[70] -translate-y-24 bg-fg px-4 py-2 text-sm font-semibold text-bg transition focus:translate-y-0"
      >
        Skip to content
      </a>

      <Nav active={active} />

      <main id="main">
        <EvolvingName />
        <div className="mx-auto max-w-page px-4 md:px-8">
          <Projects github={github} />
          <About />
          <Toolbox />
          <Contact />
        </div>
      </main>

      <Footer />
      <Toast />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <ToastProvider>
        <MotionConfig reducedMotion="user">
          <Site />
        </MotionConfig>
      </ToastProvider>
    </ThemeProvider>
  );
}
