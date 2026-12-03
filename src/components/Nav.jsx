// src/components/Nav.jsx
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import { profile, sections } from '../data/content';
import { useTheme } from '../hooks/useTheme';

const spring = { type: 'spring', stiffness: 500, damping: 36 };

// An actual switch for dark appearance; the knob slides when you flip it.
function ThemeSwitch() {
  const { theme, toggleTheme } = useTheme();
  const dark = theme === 'dark';
  return (
    <button
      type="button"
      role="switch"
      aria-checked={dark}
      onClick={toggleTheme}
      className="group flex items-center gap-2 text-[13px] font-medium text-muted hover:text-fg"
    >
      Dark
      <span className={`flex h-[22px] w-[38px] rounded-full p-[2px] transition-colors ${dark ? 'justify-end bg-accent' : 'justify-start bg-fg/15'}`}>
        <motion.span
          layout
          transition={spring}
          className="h-[18px] w-[18px] rounded-full bg-white shadow-[0_1px_3px_rgb(0_0_0/0.25)] group-active:w-[22px]"
        />
      </span>
    </button>
  );
}

export default function Nav({ active }) {
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8);
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className={`fixed inset-x-0 top-0 z-50 bg-bg transition-[border-color] ${scrolled || open ? 'border-b border-fg/10' : 'border-b border-transparent'}`}>
      <nav aria-label="Main" className="mx-auto flex h-12 max-w-page items-center justify-between px-5 md:px-8">
        <a href="#home" className="text-[17px] font-extrabold uppercase tracking-[-0.01em] [font-stretch:75%]">
          {profile.name}
        </a>

        <div className="hidden items-center gap-7 md:flex">
          {sections.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              aria-current={active === s.id ? 'true' : undefined}
              className={`relative py-1 text-[13px] font-medium transition-colors hover:text-fg ${
                active === s.id ? 'text-fg' : 'text-muted'
              }`}
            >
              {s.label}
              {active === s.id && (
                <motion.span layoutId="nav-marker" transition={spring} className="absolute -bottom-0.5 left-0 right-0 h-[2px] rounded-full bg-accent" />
              )}
            </a>
          ))}
          <ThemeSwitch />
        </div>

        <div className="flex items-center gap-5 md:hidden">
          <ThemeSwitch />
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="text-[15px] font-semibold"
          >
            {open ? 'Close' : 'Menu'}
          </button>
        </div>
      </nav>

      {open && (
        <motion.ul
          id="mobile-menu"
          initial={{ opacity: 0, y: -8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={spring}
          className="bg-bg px-5 pb-6 md:hidden"
        >
          {sections.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                onClick={() => setOpen(false)}
                className="block py-2 text-4xl font-bold tracking-[-0.03em] [font-stretch:87.5%]"
              >
                {s.label}
              </a>
            </li>
          ))}
        </motion.ul>
      )}
    </header>
  );
}
