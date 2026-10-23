import { GITHUB_USER, PROJECTS } from '../data';
import { getJSON, useCachedFetch } from './useCachedFetch';

const API = 'https://api.github.com';
const TTL = 30 * 60 * 1000;
const MAX_LANGUAGE_REPOS = 15;
const TOP_LANGUAGES = 5;

const slimRepo = (r) => ({
  name: r.name,
  fullName: r.full_name,
  description: r.description,
  language: r.language,
  stars: r.stargazers_count,
  forks: r.forks_count,
  pushedAt: r.pushed_at,
  url: r.html_url,
  fork: r.fork,
});

async function fetchGitHub() {
  const [user, repoList] = await Promise.all([
    getJSON(`${API}/users/${GITHUB_USER}`),
    getJSON(`${API}/users/${GITHUB_USER}/repos?per_page=100&sort=pushed`),
  ]);

  const repos = repoList.map(slimRepo).sort((a, b) => new Date(b.pushedAt) - new Date(a.pushedAt));
  const own = repos.filter((r) => !r.fork);

  // Language breakdown by bytes of code, across the most recently active repos.
  const languageMaps = await Promise.all(
    own
      .slice(0, MAX_LANGUAGE_REPOS)
      .map((r) => getJSON(`${API}/repos/${r.fullName}/languages`).catch(() => ({})))
  );
  const totals = {};
  for (const map of languageMaps) {
    for (const [lang, bytes] of Object.entries(map)) totals[lang] = (totals[lang] ?? 0) + bytes;
  }
  const totalBytes = Object.values(totals).reduce((a, b) => a + b, 0) || 1;
  const sorted = Object.entries(totals).sort((a, b) => b[1] - a[1]);
  const top = sorted.slice(0, TOP_LANGUAGES).map(([name, bytes]) => ({ name, bytes }));
  const otherBytes = sorted.slice(TOP_LANGUAGES).reduce((a, [, b]) => a + b, 0);
  if (otherBytes > 0) top.push({ name: 'Other', bytes: otherBytes });
  const languages = top.map((l) => ({ ...l, pct: (l.bytes / totalBytes) * 100 }));

  // Featured projects that live under someone else's account.
  const external = PROJECTS.filter((p) => p.repo && !p.repo.startsWith(`${GITHUB_USER}/`));
  const externalRepos = await Promise.all(
    external.map((p) => getJSON(`${API}/repos/${p.repo}`).then(slimRepo).catch(() => null))
  );

  return {
    user: {
      login: user.login,
      name: user.name,
      avatar: user.avatar_url,
      url: user.html_url,
      followers: user.followers,
      following: user.following,
      publicRepos: user.public_repos,
      createdAt: user.created_at,
    },
    repos: [...repos, ...externalRepos.filter(Boolean)],
    languages,
    totalStars: own.reduce((sum, r) => sum + r.stars, 0),
    languageCount: Object.keys(totals).length,
  };
}

export function useGitHub() {
  return useCachedFetch('aero:github:v1', fetchGitHub, TTL);
}
