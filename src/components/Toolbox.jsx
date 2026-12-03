// src/components/Toolbox.jsx
import React from 'react';
import { skills } from '../data/content';
import { SectionTitle } from './ui';

export default function Toolbox() {
  return (
    <section id="toolbox" className="py-24 md:py-28">
      <SectionTitle>Toolbox</SectionTitle>
      <div className="mt-12 grid gap-10 sm:grid-cols-3">
        {skills.map((g) => (
          <div key={g.group}>
            <h3 className="text-sm font-semibold text-muted">{g.group}</h3>
            <ul className="mt-3 space-y-1">
              {g.items.map((item) => (
                <li key={item} className="text-2xl font-semibold">
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </section>
  );
}
