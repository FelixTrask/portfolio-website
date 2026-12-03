// src/components/Footer.jsx
import React from 'react';
import { badges, profile } from '../data/content';

export default function Footer() {
  return (
    <footer className="border-t border-fg/10 bg-bg">
      <div className="mx-auto flex max-w-page flex-col gap-8 px-5 py-10 md:flex-row md:items-end md:justify-between md:px-8">
        <div>
          <ul className="flex flex-wrap gap-2" aria-label="Web buttons">
            {badges.map((b) => (
              <li key={b.src}>
                <img
                  src={`${process.env.PUBLIC_URL}/${b.src}`}
                  alt={b.alt}
                  width={88}
                  height={31}
                  loading="lazy"
                  className="pixelated"
                />
              </li>
            ))}
          </ul>
          <p className="mt-6 text-[13px] text-muted">
            © {new Date().getFullYear()} {profile.name}. Hand built with React, Tailwind and a canvas.
          </p>
        </div>
        <a href="#home" className="link text-[13px]">
          Back to top ↑
        </a>
      </div>
    </footer>
  );
}
