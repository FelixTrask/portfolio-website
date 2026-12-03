// src/components/Nav.jsx
import React, { useEffect, useState } from 'react';
import { profile, sections } from '../data/content';
import { useTheme } from '../hooks/useTheme';

function ThemeToggle() {
  const { theme, toggleTheme } = useTheme();
  const next = theme === 'dark' ? 'light' : 'dark';
  return (
    <button
      type="button"
      onClick={toggleTheme}
      aria-label={`Switch to ${next} theme`}
      className="text-sm font-semibold text-muted transition-colors hover:text-fg"
    >
      {next === 'light' ? 'Light' : 'Dark'}
    </button>
  );
}

export default function Nav({ active }) {
  const [open, setOpen] = useState(false);

  useEffect(() => {
    if (!open) return undefined;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header className="fixed inset-x-0 top-0 z-50 bg-bg">
      <nav aria-label="Main" className="mx-auto flex h-14 max-w-page items-center justify-between px-4 md:px-8">
        <a href="#home" className="font-display text-2xl font-extrabold uppercase leading-none">
          {profile.name}
        </a>

        <div className="hidden items-center gap-8 md:flex">
          {sections.map((s) => (
            <a
              key={s.id}
              href={`#${s.id}`}
              aria-current={active === s.id ? 'true' : undefined}
              className={`relative text-sm font-semibold transition-colors hover:text-fg ${
                active === s.id ? 'text-fg' : 'text-muted'
              }`}
            >
              {s.label}
              <span
                className={`absolute -bottom-1 left-0 h-[2px] w-full origin-left bg-accent transition-transform duration-300 ${
                  active === s.id ? 'scale-x-100' : 'scale-x-0'
                }`}
              />
            </a>
          ))}
          <ThemeToggle />
        </div>

        <div className="flex items-center gap-5 md:hidden">
          <ThemeToggle />
          <button
            type="button"
            onClick={() => setOpen((o) => !o)}
            aria-expanded={open}
            aria-controls="mobile-menu"
            className="text-sm font-semibold"
          >
            {open ? 'Close' : 'Menu'}
          </button>
        </div>
      </nav>

      {open && (
        <ul id="mobile-menu" className="border-b-2 border-fg bg-bg px-4 pb-6 md:hidden">
          {sections.map((s) => (
            <li key={s.id}>
              <a
                href={`#${s.id}`}
                onClick={() => setOpen(false)}
                className="block py-2 font-display text-5xl font-extrabold uppercase leading-none"
              >
                {s.label}
              </a>
            </li>
          ))}
        </ul>
      )}
    </header>
  );
}
