import { useEffect, useRef, useState } from 'react';
import { useApp } from '../AppState';
import { ACHIEVEMENTS, EMAIL, GITHUB_USER, NAV } from '../data';
import { sounds } from '../lib/sound';
import { asset, scrollToId } from '../lib/util';

// The Vista start orb: a glossy button that opens a menu of shortcuts.
export default function StartMenu({ avatar, onReplayIntro }) {
  const { unlocked, startStorm, toggleTheme, theme, pops } = useApp();
  const [open, setOpen] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    if (!open) return;
    const onDown = (e) => !ref.current?.contains(e.target) && setOpen(false);
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    document.addEventListener('pointerdown', onDown);
    document.addEventListener('keydown', onKey);
    return () => {
      document.removeEventListener('pointerdown', onDown);
      document.removeEventListener('keydown', onKey);
    };
  }, [open]);

  const run = (fn) => () => {
    sounds.click();
    setOpen(false);
    fn();
  };

  const total = Object.keys(ACHIEVEMENTS).length;

  return (
    <div className="start" ref={ref}>
      <button
        type="button"
        className={`start__orb ${open ? 'is-open' : ''}`}
        aria-label="Open start menu"
        aria-expanded={open}
        aria-controls="start-menu"
        onClick={() => {
          sounds.click();
          setOpen((o) => !o);
        }}
      >
        <span className="start__glyph">ft</span>
      </button>

      {open && (
        <div className="start__menu" id="start-menu">
          <div className="start__head">
            <img className="start__avatar" src={avatar ?? asset('img/avatar-dinghy.png')} alt="" width="44" height="44" />
            <div>
              <strong>Felix Trask</strong>
              <span>Student developer, Northern Virginia</span>
            </div>
          </div>

          <div className="start__cols">
            <ul className="start__left">
              {NAV.map((item) => (
                <li key={item.id}>
                  <button type="button" onClick={run(() => scrollToId(item.id))}>
                    {item.label}
                  </button>
                </li>
              ))}
            </ul>
            <ul className="start__right">
              <li>
                <a href={`https://github.com/${GITHUB_USER}`} target="_blank" rel="noreferrer">
                  GitHub
                </a>
              </li>
              <li>
                <a href={`mailto:${EMAIL}`}>Email me</a>
              </li>
              <li>
                <button type="button" onClick={run(onReplayIntro)}>
                  Replay intro
                </button>
              </li>
              <li>
                <button type="button" onClick={run(startStorm)}>
                  Bubble storm
                </button>
              </li>
              <li>
                <button type="button" onClick={run(toggleTheme)}>
                  {theme === 'day' ? 'Night sky' : 'Day sky'}
                </button>
              </li>
            </ul>
          </div>

          <p className="start__foot">
            {unlocked.length} of {total} achievements · {pops} {pops === 1 ? 'bubble' : 'bubbles'} popped
          </p>
        </div>
      )}
    </div>
  );
}
