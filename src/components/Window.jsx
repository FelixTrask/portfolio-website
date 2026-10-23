import { useState } from 'react';
import { useApp } from '../AppState';
import { sounds } from '../lib/sound';

const CLOSE_QUIPS = [
  'This window is load-bearing.',
  'Closing is disabled in the demo version of Felix.',
  'Error 418: I am a portfolio.',
  'Nope. It likes it here.',
];

// Brushed-chrome window frame. Minimize works; close just shakes and complains.
export default function Window({ title, children, className = '', bodyClassName = '' }) {
  const { toast, unlock } = useApp();
  const [minimized, setMinimized] = useState(false);
  const [shaking, setShaking] = useState(false);
  const [quip, setQuip] = useState(0);

  const close = () => {
    sounds.plop();
    setShaking(true);
    setTimeout(() => setShaking(false), 280);
    toast({ title: "Can't close", text: CLOSE_QUIPS[quip % CLOSE_QUIPS.length] });
    setQuip((q) => q + 1);
    unlock('closeAttempt');
  };

  return (
    <div className={`window ${minimized ? 'is-min' : ''} ${shaking ? 'is-shaking' : ''} ${className}`}>
      <div className="window__bar">
        <span className="window__title">{title}</span>
        <div className="window__caps">
          <button
            type="button"
            className="cap cap--min"
            aria-label={minimized ? 'Restore' : 'Minimize'}
            onClick={() => {
              sounds.click();
              setMinimized((m) => !m);
            }}
          >
            {minimized ? '+' : '–'}
          </button>
          <button type="button" className="cap cap--close" aria-label="Close" onClick={close}>
            ×
          </button>
        </div>
      </div>
      <div className={`window__body ${bodyClassName}`} hidden={minimized}>
        {children}
      </div>
    </div>
  );
}
