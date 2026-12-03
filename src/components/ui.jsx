// src/components/ui.jsx
// Small building blocks shared by the page sections.
import React from 'react';

// A full-width band. Sections alternate between the page colour and the
// surface colour, so the page reads in layers without lines or cards.
export function Band({ id, tone = 'bg', className = '', children }) {
  return (
    <section id={id} className={tone === 'surface' ? 'bg-surface' : 'bg-bg'}>
      <div className={`mx-auto max-w-page px-5 py-24 md:px-8 md:py-36 ${className}`}>{children}</div>
    </section>
  );
}

// Big section title. No eyebrow, no number, no subtitle.
export function SectionTitle({ children, className = '' }) {
  return (
    <h2
      className={`font-display text-5xl font-bold leading-[1.02] tracking-[-0.035em] [font-stretch:87.5%] md:text-7xl ${className}`}
    >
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
