// src/components/Projects.jsx
import React, { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import { profile, projects } from '../data/content';
import { timeAgo } from '../hooks/useGithub';
import { covers } from './covers';
import { Band, External, SectionTitle } from './ui';

function Project({ project, live }) {
  const Cover = covers[project.cover];
  return (
    <article className="group grid gap-8 md:grid-cols-12 md:items-center md:gap-12">
      <div className="md:col-span-6">
        <Cover />
      </div>
      <div className="md:col-span-6">
        {/* While you're playing with its demo, an accent underline rises into place under the title. */}
        <h3 className="font-display text-4xl font-bold leading-[1.12] tracking-[-0.03em] [font-stretch:87.5%] underline decoration-transparent decoration-[3px] underline-offset-[16px] transition-[text-decoration-color,text-underline-offset] duration-300 ease-out group-focus-within:decoration-accent group-focus-within:underline-offset-[6px] group-hover:decoration-accent group-hover:underline-offset-[6px] md:text-[3.25rem]">
          {project.title}
        </h3>
        <p className="mt-5 max-w-[52ch] text-lg text-fg/85">{project.blurb}</p>
        {project.notes && <p className="mt-3 max-w-[52ch] text-muted">{project.notes}</p>}
        <p className="mt-4 text-[15px] text-muted">{project.tags.join(', ')}</p>
        <div className="mt-6 flex flex-wrap items-baseline gap-x-6 gap-y-2">
          {project.private ? (
            <span className="text-[15px] font-semibold text-muted">Source is private for now</span>
          ) : (
            <External href={project.link}>Source on GitHub</External>
          )}
          {live && (live.language || live.stars > 0) && (
            <span className="font-mono text-xs text-muted">
              {[live.language, live.stars > 0 && `★ ${live.stars}`].filter(Boolean).join('  ')}
            </span>
          )}
        </div>
      </div>
    </article>
  );
}

// A segmented control: the selected thumb slides to whatever you pick.
function Segmented({ options, value, onChange, label }) {
  return (
    <div role="radiogroup" aria-label={label} className="inline-flex flex-wrap rounded-full bg-fg/[0.06] p-1">
      {options.map((o) => {
        const on = o === value;
        return (
          <button
            key={o}
            type="button"
            role="radio"
            aria-checked={on}
            onClick={() => onChange(o)}
            className={`relative rounded-full px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
              on ? 'text-fg' : 'text-muted hover:text-fg'
            }`}
          >
            {on && (
              <motion.span
                layoutId="repo-filter-thumb"
                className="absolute inset-0 rounded-full bg-surface shadow-[0_1px_2px_rgb(0_0_0/0.12)]"
                transition={{ type: 'spring', stiffness: 500, damping: 38 }}
              />
            )}
            <span className="relative">{o}</span>
          </button>
        );
      })}
    </div>
  );
}

function MoreOnGithub({ github }) {
  const [lang, setLang] = useState('All');
  const [expanded, setExpanded] = useState(false);
  const featured = useMemo(() => new Set(projects.map((p) => p.repo.split('/')[1].toLowerCase())), []);

  const repos = useMemo(
    () => (github.data?.repos ?? []).filter((r) => !featured.has(r.name.toLowerCase())),
    [github.data, featured]
  );
  const langs = useMemo(() => ['All', ...new Set(repos.map((r) => r.language).filter(Boolean))], [repos]);
  const filtered = lang === 'All' ? repos : repos.filter((r) => r.language === lang);
  const visible = expanded ? filtered : filtered.slice(0, 6);

  return (
    <div className="mt-32">
      <div className="flex flex-col gap-5 md:flex-row md:items-end md:justify-between">
        <h3 className="font-display text-3xl font-bold tracking-[-0.03em] [font-stretch:87.5%] md:text-4xl">
          More on GitHub
        </h3>
        {github.status === 'ready' && langs.length > 2 && (
          <Segmented
            label="Filter repositories by language"
            options={langs}
            value={lang}
            onChange={(l) => {
              setLang(l);
              setExpanded(false);
            }}
          />
        )}
      </div>

      {github.status === 'loading' && <p className="mt-8 text-muted">Loading repositories from GitHub…</p>}

      {github.status === 'error' && (
        <p className="mt-8 text-muted">
          GitHub isn't answering right now. <External href={profile.githubUrl}>See everything on my profile</External>
        </p>
      )}

      {github.status === 'ready' && (
        <>
          <ul className="tile mt-8 overflow-hidden">
            {visible.map((r, i) => (
              <li key={r.name} className={i > 0 ? 'border-t border-fg/10' : ''}>
                <a
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 px-5 py-4 transition-colors hover:bg-fg/[0.03] active:bg-fg/[0.06] md:grid-cols-[18rem_1fr_7rem_8rem] md:items-baseline md:px-7"
                >
                  <span className="break-words font-semibold">{r.name}</span>
                  <span className="order-3 col-span-2 text-[15px] text-muted md:order-none md:col-span-1 md:truncate">
                    {r.description || 'No description yet.'}
                  </span>
                  <span className="font-mono text-xs text-muted">
                    {r.language || ''}
                    {r.stars > 0 && ` ★ ${r.stars}`}
                  </span>
                  <span className="hidden text-right font-mono text-xs text-muted md:block">{timeAgo(r.pushedAt)}</span>
                </a>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-wrap items-center gap-6">
            {filtered.length > 6 && (
              <button type="button" onClick={() => setExpanded((e) => !e)} className="btn-plain">
                {expanded ? 'Show fewer' : `Show all ${filtered.length}`}
              </button>
            )}
            <External href={profile.githubUrl}>Everything on GitHub</External>
          </div>
        </>
      )}
    </div>
  );
}

export default function Projects({ github }) {
  return (
    <Band id="work">
      <SectionTitle>Things I've built.</SectionTitle>
      <div className="mt-16 space-y-28 md:mt-24 md:space-y-36">
        {projects.map((p) => (
          <Project key={p.id} project={p} live={github.data?.featured[p.repo]} />
        ))}
      </div>
      <MoreOnGithub github={github} />
    </Band>
  );
}
