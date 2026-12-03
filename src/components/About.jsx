// src/components/About.jsx
import React from 'react';
import { bio, interests } from '../data/content';
import { Band, SectionTitle } from './ui';

export default function About() {
  return (
    <Band id="about" tone="surface" className="grid gap-10 md:grid-cols-12">
      <SectionTitle className="md:col-span-4">About.</SectionTitle>

      <div className="md:col-span-7 md:col-start-6">
        <p className="text-2xl font-medium leading-snug tracking-[-0.015em] md:text-[2rem]">{bio[0]}</p>
        <p className="mt-6 max-w-[50ch] text-lg text-muted">{bio[1]}</p>

        <dl className="mt-14 grid gap-8 sm:grid-cols-3">
          {interests.map((i) => (
            <div key={i.title}>
              <dt className="text-xl font-bold tracking-[-0.02em]">{i.title}</dt>
              <dd className="mt-1.5 text-[15px] text-muted">{i.note}</dd>
            </div>
          ))}
        </dl>
      </div>
    </Band>
  );
}
