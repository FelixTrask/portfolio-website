import { useApp } from '../AppState';
import { EMAIL, GITHUB_USER, NAV, WEB_BUTTONS } from '../data';
import { asset, scrollToId } from '../lib/util';

export default function Footer({ onReplayIntro }) {
  const { startStorm, toggleTheme, theme } = useApp();
  return (
    <footer className="footer">
      <div className="footer__cols">
        <div>
          <h4>sections</h4>
          <ul>
            {NAV.map((n) => (
              <li key={n.id}>
                <button type="button" onClick={() => scrollToId(n.id)}>
                  {n.label}
                </button>
              </li>
            ))}
          </ul>
        </div>
        <div>
          <h4>elsewhere</h4>
          <ul>
            <li>
              <a href={`https://github.com/${GITHUB_USER}`} target="_blank" rel="noreferrer">
                github
              </a>
            </li>
            <li>
              <a href={`mailto:${EMAIL}`}>email</a>
            </li>
          </ul>
        </div>
        <div>
          <h4>extras</h4>
          <ul>
            <li>
              <button type="button" onClick={onReplayIntro}>
                replay intro
              </button>
            </li>
            <li>
              <button type="button" onClick={startStorm}>
                bubble storm
              </button>
            </li>
            <li>
              <button type="button" onClick={toggleTheme}>
                {theme === 'day' ? 'night sky' : 'day sky'}
              </button>
            </li>
          </ul>
        </div>
        <div>
          <h4>fine print</h4>
          <p>No flat design was harmed in the making of this website. Try ↑↑↓↓←→←→BA.</p>
        </div>
      </div>

      <ul className="badges" aria-label="88 by 31 web buttons">
        {WEB_BUTTONS.map((b) => {
          const img = <img src={asset(b.src)} alt={b.alt} width="88" height="31" loading="lazy" />;
          return (
            <li key={b.src}>
              {b.href ? (
                <a href={b.href} target="_blank" rel="noreferrer">
                  {img}
                </a>
              ) : (
                img
              )}
            </li>
          );
        })}
      </ul>
      <p className="footer__copy">© {new Date().getFullYear()} Felix Trask</p>
    </footer>
  );
}
