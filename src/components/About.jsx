// src/components/About.jsx
import React from 'react';
import { bio, interests } from '../data/content';
import { SectionTitle } from './ui';

export default function About() {
  return (
    <section id="about" className="grid gap-10 py-24 md:grid-cols-12 md:py-32">
      <SectionTitle className="md:col-span-4">About</SectionTitle>

      <div className="md:col-span-7 md:col-start-6">
        <p className="text-2xl leading-snug md:text-3xl">{bio[0]}</p>
        <p className="mt-6 max-w-[52ch] text-lg text-muted">{bio[1]}</p>

        <dl className="mt-12 grid gap-6 sm:grid-cols-3">
          {interests.map((i) => (
            <div key={i.title}>
              <dt className="font-display text-3xl font-extrabold uppercase leading-none">{i.title}</dt>
              <dd className="mt-2 text-muted">{i.note}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}
