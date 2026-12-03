// src/hooks/useGithub.js
import { useEffect, useState } from 'react';

const API = 'https://api.github.com';
const CACHE_KEY = 'gh-cache-v1';
const CACHE_MS = 30 * 60 * 1000; // stay well under the 60 req/hr unauthenticated limit

async function fetchJson(url) {
  const res = await fetch(url, { headers: { Accept: 'application/vnd.github+json' } });
  if (!res.ok) throw new Error(`${res.status} ${url}`);
  return res.json();
}

function readCache(user) {
  try {
    const cached = JSON.parse(sessionStorage.getItem(CACHE_KEY));
    if (cached?.user === user && Date.now() - cached.at < CACHE_MS) return cached.data;
  } catch {}
  return null;
}

// Fetches the public profile, recent repos and the featured project repos in one go.
export default function useGithub(user, featuredRepos) {
  const [state, setState] = useState(() => {
    const data = readCache(user);
    return { status: data ? 'ready' : 'loading', data };
  });

  useEffect(() => {
    if (state.status === 'ready') return;
    let cancelled = false;

    Promise.all([
      fetchJson(`${API}/users/${user}`),
      fetchJson(`${API}/users/${user}/repos?per_page=100&sort=pushed`),
      Promise.all(featuredRepos.map((r) => fetchJson(`${API}/repos/${r}`).catch(() => null))),
    ])
      .then(([profile, repos, featured]) => {
        const data = {
          profile: {
            publicRepos: profile.public_repos,
            followers: profile.followers,
            since: profile.created_at,
          },
          repos: repos
            .filter((r) => !r.fork && !r.archived)
            .map((r) => ({
              name: r.name,
              url: r.html_url,
              description: r.description,
              language: r.language,
              stars: r.stargazers_count,
              pushedAt: r.pushed_at,
            })),
          languages: [...new Set(repos.map((r) => r.language).filter(Boolean))],
          featured: Object.fromEntries(
            featuredRepos.map((r, i) => [
              r,
              featured[i] && { stars: featured[i].stargazers_count, language: featured[i].language },
            ])
          ),
        };
        try {
          sessionStorage.setItem(CACHE_KEY, JSON.stringify({ user, at: Date.now(), data }));
        } catch {}
        if (!cancelled) setState({ status: 'ready', data });
      })
      .catch(() => !cancelled && setState({ status: 'error', data: null }));

    return () => {
      cancelled = true;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [user]);

  return state;
}

export function timeAgo(iso) {
  const s = (Date.now() - new Date(iso).getTime()) / 1000;
  const units = [
    ['year', 31536000],
    ['month', 2592000],
    ['week', 604800],
    ['day', 86400],
    ['hour', 3600],
    ['minute', 60],
  ];
  const rtf = new Intl.RelativeTimeFormat('en', { numeric: 'auto' });
  for (const [unit, secs] of units) {
    if (s >= secs) return rtf.format(-Math.floor(s / secs), unit);
  }
  return 'just now';
}
