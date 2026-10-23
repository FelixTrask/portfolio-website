import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react';
import { ACHIEVEMENTS } from './data';
import { load, save } from './lib/util';
import { setSoundEnabled, sounds } from './lib/sound';

const AppState = createContext(null);
export const useApp = () => useContext(AppState);

const initialTheme = () =>
  load('aero:theme', null) ??
  (window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'night' : 'day');

export function AppStateProvider({ children }) {
  const [theme, setTheme] = useState(initialTheme);
  const [soundOn, setSoundOn] = useState(() => load('aero:sound', true));
  const [pops, setPops] = useState(() => load('aero:pops', 0));
  const [unlocked, setUnlocked] = useState(() => load('aero:achievements', []));
  const [toasts, setToasts] = useState([]);
  const [storm, setStorm] = useState(0);
  const toastId = useRef(0);

  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    save('aero:theme', theme);
  }, [theme]);

  useEffect(() => {
    setSoundEnabled(soundOn);
    save('aero:sound', soundOn);
  }, [soundOn]);

  useEffect(() => save('aero:pops', pops), [pops]);
  useEffect(() => save('aero:achievements', unlocked), [unlocked]);

  const dismissToast = useCallback((id) => {
    setToasts((list) => list.filter((t) => t.id !== id));
  }, []);

  const toast = useCallback(
    ({ title, text, timeout = 4500 }) => {
      const id = ++toastId.current;
      setToasts((list) => [...list.slice(-2), { id, title, text }]);
      sounds.chime();
      setTimeout(() => dismissToast(id), timeout);
    },
    [dismissToast]
  );

  // Refs mirror state so these callbacks can decide synchronously, without
  // side effects inside state updaters (which StrictMode runs twice).
  const unlockedRef = useRef(unlocked);
  const popsRef = useRef(pops);

  const unlock = useCallback(
    (key) => {
      if (unlockedRef.current.includes(key) || !ACHIEVEMENTS[key]) return;
      unlockedRef.current = [...unlockedRef.current, key];
      setUnlocked(unlockedRef.current);
      toast(ACHIEVEMENTS[key]);
    },
    [toast]
  );

  const pop = useCallback(() => {
    popsRef.current += 1;
    setPops(popsRef.current);
    unlock('firstPop');
    if (popsRef.current >= 10) unlock('tenPops');
  }, [unlock]);

  const toggleTheme = useCallback(() => {
    const next = document.documentElement.dataset.theme === 'night' ? 'day' : 'night';
    setTheme(next);
    if (next === 'night') unlock('nightOwl');
  }, [unlock]);

  const startStorm = useCallback(() => setStorm((n) => n + 1), []);

  const value = useMemo(
    () => ({
      theme,
      toggleTheme,
      soundOn,
      toggleSound: () => setSoundOn((s) => !s),
      pops,
      pop,
      unlocked,
      unlock,
      toasts,
      toast,
      dismissToast,
      storm,
      startStorm,
    }),
    [theme, toggleTheme, soundOn, pops, pop, unlocked, unlock, toasts, toast, dismissToast, storm, startStorm]
  );

  return <AppState.Provider value={value}>{children}</AppState.Provider>;
}
