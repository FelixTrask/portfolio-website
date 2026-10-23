import { useEffect, useRef, useState } from 'react';
import { HOME } from '../data';

export function useNow(interval = 1000) {
  const [now, setNow] = useState(() => new Date());
  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), interval);
    return () => clearInterval(id);
  }, [interval]);
  return now;
}

// Wall-clock parts in Felix's time zone, whatever the visitor's zone is.
export function homeTime(date) {
  const parts = Object.fromEntries(
    new Intl.DateTimeFormat('en-US', {
      timeZone: HOME.timeZone,
      hour: 'numeric',
      minute: 'numeric',
      second: 'numeric',
      weekday: 'short',
      hourCycle: 'h23',
    })
      .formatToParts(date)
      .map((p) => [p.type, p.value])
  );
  return {
    h: Number(parts.hour),
    m: Number(parts.minute),
    s: Number(parts.second),
    weekday: parts.weekday,
    label: new Intl.DateTimeFormat('en-US', {
      timeZone: HOME.timeZone,
      hour: 'numeric',
      minute: '2-digit',
    }).format(date),
  };
}

// Which section is currently most in view, for the taskbar highlight.
export function useActiveSection(ids) {
  const [active, setActive] = useState(ids[0]);
  const ratios = useRef({});
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        for (const e of entries) ratios.current[e.target.id] = e.intersectionRatio;
        const best = Object.entries(ratios.current).sort((a, b) => b[1] - a[1])[0];
        if (best && best[1] > 0) setActive(best[0]);
      },
      { threshold: [0, 0.15, 0.3, 0.5, 0.75, 1] }
    );
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) observer.observe(el);
    });
    return () => observer.disconnect();
  }, [ids]);
  return active;
}

export function useInView(ref, rootMargin = '0px') {
  const [inView, setInView] = useState(false);
  useEffect(() => {
    if (!ref.current) return;
    const observer = new IntersectionObserver(([e]) => setInView(e.isIntersecting), { rootMargin });
    observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref, rootMargin]);
  return inView;
}
