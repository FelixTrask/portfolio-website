import { useState } from 'react';
import { GITHUB_USER, LANG_COLORS } from '../data';
import { useNow } from '../hooks/useMisc';
import { timeAgo } from '../lib/util';

const SHOWN = 6;

function Numbers({ data, own }) {
  const days = Math.floor((Date.now() - new Date(data.user.createdAt)) / 86400000);
  const rows = [
    ['Public repos', data.user.publicRepos],
    ['Languages written', data.languageCount],
    ['Days on GitHub', days],
    [data.totalStars === 1 ? 'Star collected' : 'Stars collected', data.totalStars],
  ];
  const latest = own[0];
  return (
    <>
      <table className="numbers">
        <tbody>
          {rows.map(([label, value]) => (
            <tr key={label}>
              <th scope="row">{label}</th>
              <td>{value.toLocaleString()}</td>
            </tr>
          ))}
        </tbody>
      </table>
      {latest && (
        <p className="stats__note">
          Last push {timeAgo(latest.pushedAt)}, to{' '}
          <a href={latest.url} target="_blank" rel="noreferrer">
            {latest.name}
          </a>
          .
        </p>
      )}
    </>
  );
}

function LanguageBar({ languages }) {
  return (
    <>
      <h3 className="stats__h">Language mix</h3>
      <p className="stats__note">By bytes of code across my most active repos.</p>
      <div className="langbar" role="img" aria-label={languages.map((l) => `${l.name} ${l.pct.toFixed(1)}%`).join(', ')}>
        {languages.map((l) => (
          <span
            key={l.name}
            style={{ flexGrow: l.pct, '--c': LANG_COLORS[l.name] ?? LANG_COLORS.Other }}
            title={`${l.name} ${l.pct.toFixed(1)}%`}
          />
        ))}
      </div>
      <ul className="legend">
        {languages.map((l) => (
          <li key={l.name}>
            <span className="legend__swatch" style={{ '--c': LANG_COLORS[l.name] ?? LANG_COLORS.Other }} />
            {l.name}
            <span className="legend__pct">{l.pct.toFixed(1)}%</span>
          </li>
        ))}
      </ul>
    </>
  );
}

// Every public repo, newest push first, filterable by primary language.
function RepoList({ repos }) {
  const [lang, setLang] = useState('All');
  const [all, setAll] = useState(false);
  const langs = ['All', ...new Set(repos.map((r) => r.language).filter(Boolean))];
  const filtered = repos.filter((r) => lang === 'All' || r.language === lang);
  const visible = all ? filtered : filtered.slice(0, SHOWN);

  return (
    <>
      <div className="segmented" role="group" aria-label="Filter repos by language">
        {langs.map((l) => (
          <button key={l} type="button" aria-pressed={lang === l} className={lang === l ? 'is-on' : ''} onClick={() => setLang(l)}>
            {l}
          </button>
        ))}
      </div>
      <ol className="repos">
        {visible.map((r) => (
          <li key={r.fullName}>
            <a href={r.url} target="_blank" rel="noreferrer">
              {r.name}
            </a>
            {r.description && <p>{r.description}</p>}
            <span>
              {r.language ? `${r.language}, ` : ''}updated {timeAgo(r.pushedAt)}
            </span>
          </li>
        ))}
      </ol>
      {filtered.length > SHOWN && (
        <button type="button" className="linkbtn repos__more" onClick={() => setAll((a) => !a)}>
          {all ? 'Show fewer' : `Show all ${filtered.length}`}
        </button>
      )}
    </>
  );
}

export default function Stats({ github }) {
  const { data, status, fetchedAt, error, refresh } = github;
  useNow(30000); // keep the "pulled x ago" label fresh

  const own = data?.repos.filter((r) => !r.fork && r.fullName.startsWith(`${GITHUB_USER}/`)) ?? [];
  const busy = status === 'loading' || status === 'refreshing';

  return (
    <section id="stats" className="section stats">
      <header className="section__head">
        <h2 className="section__title">Track what I’m pushing to GitHub</h2>
        <p className="stats__sync">
          {status === 'loading' && 'Loading from GitHub…'}
          {status === 'refreshing' && 'Refreshing…'}
          {status === 'ready' && fetchedAt && `Pulled from the GitHub API ${timeAgo(fetchedAt)}.`}
          {status === 'error' && "GitHub isn't answering right now (probably the hourly rate limit)."}
          {error === 'rate-limited' && status === 'ready' && ' Rate-limited, so this is the cached copy.'}{' '}
          <button type="button" className="linkbtn" onClick={refresh} disabled={busy}>
            Refresh
          </button>
        </p>
      </header>

      {!data && status === 'error' && (
        <p className="stats__note">
          You can still{' '}
          <a href={`https://github.com/${GITHUB_USER}`} target="_blank" rel="noreferrer">
            see everything on GitHub
          </a>
          .
        </p>
      )}

      {data && (
        <div className="stats__grid">
          <div className="stats__side">
            <Numbers data={data} own={own} />
            <LanguageBar languages={data.languages} />
          </div>
          <div className="stats__main">
            <RepoList repos={own} />
          </div>
        </div>
      )}
    </section>
  );
}
