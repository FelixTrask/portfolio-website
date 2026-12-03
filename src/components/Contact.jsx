// src/components/Contact.jsx
import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { profile } from '../data/content';
import { Band, External, SectionTitle } from './ui';

async function copyText(text) {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    // Older browsers / denied permission: fall back to a hidden textarea.
    const ta = Object.assign(document.createElement('textarea'), { value: text });
    ta.style.cssText = 'position:fixed;opacity:0';
    document.body.appendChild(ta);
    ta.select();
    const ok = document.execCommand('copy');
    ta.remove();
    return ok;
  }
}

// The button itself confirms the copy, right where you clicked, then resets.
function CopyButton({ text }) {
  const [state, setState] = useState('idle'); // idle | copied | failed
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);

  const onClick = async () => {
    const ok = await copyText(text);
    setState(ok ? 'copied' : 'failed');
    clearTimeout(timer.current);
    timer.current = setTimeout(() => setState('idle'), 1800);
  };

  const label = { idle: 'Copy email', copied: 'Copied', failed: 'Copy failed' }[state];
  return (
    <motion.button
      layout
      type="button"
      onClick={onClick}
      className="btn-primary overflow-hidden"
      transition={{ type: 'spring', stiffness: 500, damping: 35 }}
    >
      <AnimatePresence mode="popLayout" initial={false}>
        <motion.span
          key={state}
          initial={{ y: 14, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: -14, opacity: 0 }}
          transition={{ type: 'spring', stiffness: 600, damping: 36 }}
          className="inline-flex items-center gap-1.5"
        >
          {state === 'copied' && <span aria-hidden="true">✓</span>}
          {label}
        </motion.span>
      </AnimatePresence>
      <span className="sr-only" aria-live="polite">
        {state === 'copied' ? 'Email address copied to clipboard' : ''}
      </span>
    </motion.button>
  );
}

export default function Contact() {
  return (
    <Band id="contact" tone="surface">
      <SectionTitle>Say hello.</SectionTitle>
      <p className="mt-5 max-w-[46ch] text-lg text-muted">
        Collaborations, questions, or something cool you're making. My inbox is open.
      </p>
      <a
        href={`mailto:${profile.email}`}
        className="mt-12 block break-all font-display text-[10.5vw] font-extrabold leading-[0.95] tracking-[-0.035em] [font-stretch:75%] decoration-accent decoration-[5px] underline-offset-[12px] hover:underline md:text-[min(8.5vw,7.5rem)]"
      >
        {profile.email}
      </a>
      <div className="mt-10 flex flex-wrap items-center gap-6">
        <CopyButton text={profile.email} />
        <External href={profile.githubUrl}>GitHub</External>
      </div>
    </Band>
  );
}
