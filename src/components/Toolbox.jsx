// src/components/Toolbox.jsx
import React from 'react';
import { skills } from '../data/content';
import { Band, SectionTitle } from './ui';

export default function Toolbox() {
  return (
    <Band id="toolbox">
      <SectionTitle>Toolbox.</SectionTitle>
      <div className="mt-14 grid gap-6 md:grid-cols-3">
        {skills.map((g) => (
          <div key={g.group}>
            <h3 className="mb-2 px-5 text-[13px] font-semibold text-muted">{g.group}</h3>
            <ul className="tile overflow-hidden">
              {g.items.map((item, i) => (
                <li key={item} className={`px-5 py-3.5 text-[17px] font-medium ${i > 0 ? 'border-t border-fg/10' : ''}`}>
                  {item}
                </li>
              ))}
            </ul>
          </div>
        ))}
      </div>
    </Band>
  );
}
