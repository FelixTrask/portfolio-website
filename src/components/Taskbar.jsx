import { useApp } from '../AppState';
import { NAV } from '../data';
import { homeTime, useNow } from '../hooks/useMisc';
import { useWeather } from '../hooks/useWeather';
import { sounds } from '../lib/sound';
import { scrollToId } from '../lib/util';
import StartMenu from './StartMenu';

// A Vista-style taskbar pinned to the top: start orb and links on the left,
// Felix's local time, weather and the toggles on the right.
export default function Taskbar({ active, avatar, onReplayIntro }) {
  const { theme, toggleTheme, soundOn, toggleSound } = useApp();
  const now = useNow(1000);
  const { data: weather } = useWeather();
  const t = homeTime(now);

  const go = (id) => {
    sounds.click();
    scrollToId(id);
  };

  return (
    <header className="taskbar">
      <div className="taskbar__left">
        <StartMenu avatar={avatar} onReplayIntro={onReplayIntro} />
        <button type="button" className="taskbar__brand" onClick={() => go('home')}>
          felix trask
        </button>
        <nav className="taskbar__nav" aria-label="Sections">
          {NAV.map((item) => (
            <button
              key={item.id}
              type="button"
              className={active === item.id ? 'is-active' : ''}
              aria-current={active === item.id ? 'true' : undefined}
              onClick={() => go(item.id)}
            >
              {item.label}
            </button>
          ))}
        </nav>
      </div>

      <div className="taskbar__tray">
        <span className="tray__info" title="Felix's local time and weather in Northern Virginia">
          {t.label}
          {weather && <span className="tray__weather"> · {weather.temp}°F in NoVa</span>}
        </span>
        <button
          type="button"
          className="tray__btn"
          onClick={() => {
            sounds.click();
            toggleTheme();
          }}
        >
          {theme === 'day' ? 'Night' : 'Day'}
        </button>
        <button type="button" className="tray__btn tray__btn--sound" onClick={toggleSound} aria-pressed={soundOn}>
          {soundOn ? 'Mute' : 'Unmute'}
        </button>
      </div>
    </header>
  );
}
