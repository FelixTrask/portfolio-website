import { useMemo } from 'react';
import { rand } from '../lib/util';

// The hero wallpaper: gradient sky, a flat sun (day) or moon and stars (night),
// and drifting cartoon clouds.
export default function Sky() {
  const stars = useMemo(
    () =>
      Array.from({ length: 60 }, (_, i) => ({
        id: i,
        left: `${rand(0, 100)}%`,
        top: `${rand(0, 70)}%`,
        size: rand(1.5, 3),
        delay: `${rand(0, 6)}s`,
      })),
    []
  );

  return (
    <div className="sky" aria-hidden="true">
      <div className="sky__gradient" />

      <div className="sky__layer sky__layer--far">
        <div className="sky__sun" />
        <div className="sky__moon" />
        <div className="sky__stars">
          {stars.map((s) => (
            <span
              key={s.id}
              style={{ left: s.left, top: s.top, width: s.size, height: s.size, animationDelay: s.delay }}
            />
          ))}
        </div>
      </div>

      <div className="sky__layer sky__layer--mid">
        {[0, 1, 2, 3, 4].map((i) => (
          <div key={i} className={`cloud cloud--${i}`} />
        ))}
      </div>
    </div>
  );
}
