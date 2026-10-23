import { useState } from 'react';
import { useApp } from '../AppState';
import { FAQ, GITHUB_USER } from '../data';
import { timeAgo } from '../lib/util';

export default function Faq({ github }) {
  const { pops } = useApp();
  const [open, setOpen] = useState(0);
  const latest = github.data?.repos.find((r) => !r.fork && r.fullName.startsWith(`${GITHUB_USER}/`));

  const answer = (item) => {
    if (item.live === 'latest') {
      return latest
        ? `According to GitHub, my most recent push was to ${latest.name}, ${timeAgo(latest.pushedAt)}.`
        : 'GitHub knows. Check the GitHub section once it loads.';
    }
    if (item.live === 'pops') {
      return pops === 0
        ? "0 so far. They're floating around the page; click one."
        : `${pops}. ${pops >= 10 ? 'A true bubble wrap enjoyer.' : 'Keep going.'}`;
    }
    return item.a;
  };

  return (
    <section id="faq" className="section section--narrow">
      <header className="section__head">
        <h2 className="section__title">Get answers before you email</h2>
      </header>
      <ul className="faq">
        {FAQ.map((item, i) => {
          const isOpen = open === i;
          return (
            <li key={item.q} className={`faq__item ${isOpen ? 'is-open' : ''}`}>
              <button
                type="button"
                className="faq__q"
                aria-expanded={isOpen}
                aria-controls={`faq-${i}`}
                onClick={() => setOpen(isOpen ? -1 : i)}
              >
                {item.q}
                <span className="faq__sign" aria-hidden="true">
                  {isOpen ? '−' : '+'}
                </span>
              </button>
              <div className="faq__a" id={`faq-${i}`} hidden={!isOpen}>
                <p>
                  {answer(item)}{' '}
                  {item.link && (
                    <a href={item.link} target="_blank" rel="noreferrer">
                      See the repo
                    </a>
                  )}
                </p>
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}
