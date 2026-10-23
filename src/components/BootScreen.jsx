import { useCallback, useEffect, useRef, useState } from 'react';
import { prefersReducedMotion } from '../lib/util';

const MESSAGES = [
  'Inflating bubbles…',
  'Polishing the gloss…',
  'Watering the grass…',
  'Calibrating lens flare…',
  'Teaching fish Verilog…',
  'Almost aero…',
];

// Timeline in ms. Orbs orbit, converge into a glossy orb, then the orb
// swells and the overlay melts away to reveal the sky.
const FULL = { converge: 1300, orb: 1800, ready: 3000, exit: 3350, done: 4150 };
const REDUCED = { converge: 0, orb: 0, ready: 500, exit: 700, done: 1100 };

export default function BootScreen({ onDone }) {
  const t = useRef(prefersReducedMotion() ? REDUCED : FULL).current;
  const [phase, setPhase] = useState('orbit');
  const [progress, setProgress] = useState(0);
  const [message, setMessage] = useState(0);
  const exiting = useRef(false);
  const timers = useRef([]);

  const exit = useCallback(() => {
    if (exiting.current) return;
    exiting.current = true;
    timers.current.forEach(clearTimeout);
    setProgress(100);
    setPhase('exit');
    timers.current = [setTimeout(onDone, t.done - t.exit)];
  }, [onDone, t]);

  useEffect(() => {
    const at = (ms, fn) => timers.current.push(setTimeout(fn, ms));
    at(t.converge, () => setPhase('converge'));
    at(t.orb, () => setPhase('orb'));
    at(t.ready, () => setPhase('ready'));
    at(t.exit, exit);

    const start = performance.now();
    let raf;
    const tick = (now) => {
      const x = Math.min(1, (now - start) / t.ready);
      setProgress(Math.round(100 * (1 - Math.pow(1 - x, 2.2))));
      if (x < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    const msg = setInterval(() => setMessage((m) => Math.min(m + 1, MESSAGES.length - 1)), 560);

    const skip = (e) => {
      if (e.type === 'keydown' && ['Shift', 'Control', 'Alt', 'Meta', 'Tab'].includes(e.key)) return;
      exit();
    };
    window.addEventListener('keydown', skip);
    const list = timers.current;
    return () => {
      list.forEach(clearTimeout);
      cancelAnimationFrame(raf);
      clearInterval(msg);
      window.removeEventListener('keydown', skip);
    };
  }, [exit, t]);

  return (
    <div className={`boot boot--${phase}`} onClick={exit} role="status" aria-live="polite">
      <div className="boot__aurora" aria-hidden="true" />
      <div className="boot__stage" aria-hidden="true">
        <div className="boot__orbit">
          {['aqua', 'lime', 'blue', 'white'].map((c, i) => (
            <span key={c} className={`boot__light boot__light--${c}`} style={{ '--i': i }} />
          ))}
        </div>
        <div className="boot__orb">
          <span className="boot__orb-text">felix</span>
        </div>
        <div className="boot__ripple" />
      </div>

      <div className="boot__footer">
        <p className="boot__title">
          {phase === 'ready' || phase === 'exit' ? 'Welcome' : 'Starting FelixOS Aero'}
        </p>
        <div className="boot__bar" aria-hidden="true">
          <div className="boot__fill" style={{ width: `${progress}%` }} />
        </div>
        <p className="boot__msg">{phase === 'ready' || phase === 'exit' ? 'Ready.' : MESSAGES[message]}</p>
      </div>

      <button
        type="button"
        className="boot__skip"
        onClick={(e) => {
          e.stopPropagation();
          exit();
        }}
      >
        Skip intro
      </button>
    </div>
  );
}
