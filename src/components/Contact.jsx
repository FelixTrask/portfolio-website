// src/components/Contact.jsx
import React from 'react';
import { profile } from '../data/content';
import { useCopyEmail } from '../hooks/useToast';
import { External, SectionTitle } from './ui';

export default function Contact() {
  const copyEmail = useCopyEmail(profile.email);
  return (
    <section id="contact" className="pb-28 pt-24 md:pb-40 md:pt-32">
      <SectionTitle>Say hello</SectionTitle>
      <p className="mt-6 max-w-[48ch] text-lg">
        Collaborations, questions, or something cool you're making. My inbox is open.
      </p>
      <a
        href={`mailto:${profile.email}`}
        className="mt-10 block break-all font-display text-[11vw] font-extrabold uppercase leading-[0.9] decoration-accent decoration-[6px] underline-offset-[10px] hover:underline md:text-[7.5vw] lg:text-[6.5rem]"
      >
        {profile.email}
      </a>
      <div className="mt-8 flex flex-wrap items-center gap-6">
        <button type="button" onClick={copyEmail} className="btn">
          Copy email
        </button>
        <External href={profile.githubUrl}>GitHub</External>
      </div>
    </section>
  );
}
