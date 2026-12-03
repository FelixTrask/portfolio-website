// src/components/Projects.jsx
import React, { useMemo, useState } from 'react';
import { profile, projects } from '../data/content';
import { timeAgo } from '../hooks/useGithub';
import { covers } from './covers';
import { External, SectionTitle } from './ui';

function Project({ project, live }) {
  const Cover = covers[project.cover];
  return (
    <article className="grid gap-6 md:grid-cols-12 md:gap-10">
      <div className="md:col-span-5">
        <Cover />
      </div>
      <div className="flex flex-col md:col-span-7">
        <h3 className="font-display text-5xl font-extrabold uppercase leading-[0.9] md:text-7xl">{project.title}</h3>
        <p className="mt-5 max-w-[56ch] text-lg">{project.blurb}</p>
        {project.notes && <p className="mt-3 max-w-[56ch] text-muted">{project.notes}</p>}
        <p className="mt-5 text-sm text-muted">{project.tags.join(', ')}</p>
        <div className="mt-6 flex flex-wrap items-baseline gap-x-6 gap-y-2">
          <External href={project.link}>Source on GitHub</External>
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
  const visible = expanded ? filtered : filtered.slice(0, 8);

  return (
    <div className="mt-28">
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <h3 className="font-display text-4xl font-extrabold uppercase leading-none md:text-5xl">More on GitHub</h3>
        {github.status === 'ready' && langs.length > 2 && (
          <div role="group" aria-label="Filter repositories by language" className="flex flex-wrap gap-x-4 gap-y-1 text-sm">
            {langs.map((l) => (
              <button
                key={l}
                type="button"
                aria-pressed={lang === l}
                onClick={() => {
                  setLang(l);
                  setExpanded(false);
                }}
                className={`font-semibold underline-offset-4 transition-colors ${
                  lang === l ? 'text-fg underline decoration-accent decoration-2' : 'text-muted hover:text-fg'
                }`}
              >
                {l}
              </button>
            ))}
          </div>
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
          <ul className="mt-8 border-t border-fg/20">
            {visible.map((r) => (
              <li key={r.name} className="border-b border-fg/20">
                <a
                  href={r.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group grid grid-cols-[1fr_auto] gap-x-6 gap-y-1 py-4 transition-colors hover:bg-surface md:grid-cols-[18rem_1fr_7rem_9rem] md:items-baseline md:px-2"
                >
                  <span className="break-words font-semibold group-hover:underline group-hover:decoration-accent group-hover:decoration-2 group-hover:underline-offset-4">
                    {r.name}
                  </span>
                  <span className="order-3 col-span-2 text-sm text-muted md:order-none md:col-span-1 md:truncate">
                    {r.description || 'No description yet.'}
                  </span>
                  <span className="font-mono text-xs text-muted md:text-left">
                    {r.language || ''}
                    {r.stars > 0 && ` ★ ${r.stars}`}
                  </span>
                  <span className="hidden font-mono text-xs text-muted md:block md:text-right">{timeAgo(r.pushedAt)}</span>
                </a>
              </li>
            ))}
          </ul>

          <div className="mt-6 flex flex-wrap items-baseline gap-6">
            {filtered.length > 8 && (
              <button type="button" onClick={() => setExpanded((e) => !e)} className="btn">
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
    <section id="work" className="pb-24 pt-24 md:pt-36">
      <SectionTitle>Things I've built</SectionTitle>
      <div className="mt-14 space-y-24 md:mt-20 md:space-y-32">
        {projects.map((p) => (
          <Project key={p.id} project={p} live={github.data?.featured[p.repo]} />
        ))}
      </div>
      <MoreOnGithub github={github} />
    </section>
  );
}
