// src/components/ui.jsx
// Small building blocks shared by the page sections.
import React from 'react';

// Big condensed section title. No eyebrow, no number, no subtitle.
export function SectionTitle({ children, className = '' }) {
  return (
    <h2 className={`font-display text-6xl font-extrabold uppercase leading-[0.88] md:text-8xl ${className}`}>
      {children}
    </h2>
  );
}

export function External({ href, children, className = '' }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={`link ${className}`}>
      {children}
      <span aria-hidden="true">↗</span>
    </a>
  );
}
