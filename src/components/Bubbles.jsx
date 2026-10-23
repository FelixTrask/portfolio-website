import { useCallback, useEffect, useRef, useState } from 'react';
import { useApp } from '../AppState';
import { sounds } from '../lib/sound';
import { prefersReducedMotion, rand } from '../lib/util';

let nextId = 0;

function makeBubble({ storm = false, firstRun = false } = {}) {
  const size = storm ? rand(18, 70) : rand(26, 110);
  const duration = storm ? rand(5, 9) : rand(16, 30);
  return {
    id: nextId++,
    storm,
    size,
    left: rand(2, 96),
    duration,
    // On first load spread bubbles across the screen instead of all starting at the bottom.
    delay: firstRun ? -rand(0, duration) : storm ? rand(0, 2.5) : rand(0.5, 5),
    sway: rand(10, 40) * (Math.random() < 0.5 ? -1 : 1),
    swayDuration: rand(3, 6),
    hue: Math.round(rand(0, 360)),
  };
}

export default function Bubbles() {
  const { pop, storm } = useApp();
  const [bubbles, setBubbles] = useState(() => {
    if (prefersReducedMotion()) return [];
    const count = window.innerWidth < 640 ? 6 : 11;
    return Array.from({ length: count }, () => makeBubble({ firstRun: true }));
  });
  const [bursts, setBursts] = useState([]);
  const lastStorm = useRef(storm);

  useEffect(() => {
    if (storm === lastStorm.current) return;
    lastStorm.current = storm;
    setBubbles((list) => [...list, ...Array.from({ length: 40 }, () => makeBubble({ storm: true }))]);
  }, [storm]);

  const handlePop = useCallback(
    (e, bubble) => {
      e.preventDefault();
      const rect = e.currentTarget.getBoundingClientRect();
      const burst = {
        id: bubble.id,
        x: rect.left + rect.width / 2,
        y: rect.top + rect.height / 2,
        size: rect.width,
      };
      setBursts((list) => [...list, burst]);
      setTimeout(() => setBursts((list) => list.filter((b) => b !== burst)), 650);
      setBubbles((list) => {
        const rest = list.filter((b) => b.id !== bubble.id);
        return bubble.storm ? rest : [...rest, makeBubble()];
      });
      sounds.pop();
      pop();
    },
    [pop]
  );

  const retire = (bubble) => setBubbles((list) => list.filter((b) => b.id !== bubble.id));

  return (
    <div className="bubbles" aria-hidden="true">
      {bubbles.map((b) => (
        <div
          key={b.id}
          className="bubble-track"
          style={{
            left: `${b.left}%`,
            animationDuration: `${b.duration}s`,
            animationDelay: `${b.delay}s`,
            animationIterationCount: b.storm ? 1 : 'infinite',
          }}
          onAnimationEnd={(e) => b.storm && e.target === e.currentTarget && retire(b)}
        >
          <div
            className="bubble"
            style={{
              width: b.size,
              height: b.size,
              '--sway': `${b.sway}px`,
              '--hue': `${b.hue}deg`,
              animationDuration: `${b.swayDuration}s`,
            }}
            onPointerDown={(e) => handlePop(e, b)}
          />
        </div>
      ))}
      {bursts.map((b) => (
        <div key={b.id} className="burst" style={{ left: b.x, top: b.y, '--size': `${b.size}px` }}>
          {Array.from({ length: 8 }, (_, i) => (
            <i key={i} style={{ '--a': `${i * 45}deg` }} />
          ))}
        </div>
      ))}
    </div>
  );
}
