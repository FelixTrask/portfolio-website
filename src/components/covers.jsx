// src/components/covers.jsx
// Each featured project gets a small toy version of itself. None of them moves
// on its own: they wait for you to grab, tap or click.
import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useMotionValue, useSpring } from 'framer-motion';

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const cssRgb = (name, alpha = 1) =>
  `rgb(${getComputedStyle(document.documentElement).getPropertyValue(name).trim()} / ${alpha})`;

function Frame({ children, hint }) {
  return (
    <div className="tile relative aspect-[4/3] w-full overflow-hidden">
      {children}
      {hint && (
        <p className="pointer-events-none absolute inset-x-0 bottom-4 text-center text-[13px] font-medium text-muted">
          {hint}
        </p>
      )}
    </div>
  );
}

/* ---------- AR: grab the exhibit and turn it, the viewfinder locks on ---------- */
const faces = ['rotateY(0deg)', 'rotateY(90deg)', 'rotateY(180deg)', 'rotateY(-90deg)', 'rotateX(90deg)', 'rotateX(-90deg)'];
const corners = [
  'left-0 top-0 border-l-2 border-t-2 rounded-tl-lg',
  'right-0 top-0 border-r-2 border-t-2 rounded-tr-lg',
  'bottom-0 left-0 border-b-2 border-l-2 rounded-bl-lg',
  'bottom-0 right-0 border-b-2 border-r-2 rounded-br-lg',
];

export function ARCover() {
  const rx = useMotionValue(-22);
  const ry = useMotionValue(30);
  const springX = useSpring(rx, { stiffness: 220, damping: 26 });
  const springY = useSpring(ry, { stiffness: 220, damping: 26 });
  const drag = useRef(null);
  const [grabbing, setGrabbing] = useState(false);
  const [touched, setTouched] = useState(false);

  const turn = (dx, dy) => {
    ry.set(ry.get() + dx);
    rx.set(Math.max(-80, Math.min(80, rx.get() - dy)));
    setTouched(true);
  };

  return (
    <Frame hint={touched ? null : 'Drag to turn the exhibit'}>
      <div
        role="img"
        tabIndex={0}
        aria-label="A 3D exhibit in an AR viewfinder. Drag, or use the arrow keys, to turn it."
        className={`absolute inset-0 grid touch-none select-none place-items-center [perspective:700px] ${
          grabbing ? 'cursor-grabbing' : 'cursor-grab'
        }`}
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture(e.pointerId);
          drag.current = { x: e.clientX, y: e.clientY };
          setGrabbing(true);
        }}
        onPointerMove={(e) => {
          if (!drag.current) return;
          turn((e.clientX - drag.current.x) * 0.6, (e.clientY - drag.current.y) * 0.6);
          drag.current = { x: e.clientX, y: e.clientY };
        }}
        onPointerUp={() => {
          drag.current = null;
          setGrabbing(false);
        }}
        onPointerCancel={() => {
          drag.current = null;
          setGrabbing(false);
        }}
        onKeyDown={(e) => {
          const step = { ArrowLeft: [-20, 0], ArrowRight: [20, 0], ArrowUp: [0, -20], ArrowDown: [0, 20] }[e.key];
          if (!step) return;
          e.preventDefault();
          turn(step[0], step[1]);
        }}
      >
        <motion.div
          className="relative h-24 w-24 [transform-style:preserve-3d] md:h-28 md:w-28"
          style={{ rotateX: springX, rotateY: springY }}
        >
          {faces.map((t) => (
            <div
              key={t}
              className="absolute inset-0 border-2 border-fg/80 bg-fg/[0.03]"
              style={{ transform: `${t} translateZ(3.5rem)` }}
            />
          ))}
        </motion.div>

        {/* The viewfinder tightens and turns accent while you hold the object. */}
        <motion.div
          className="absolute inset-[16%]"
          animate={{ scale: grabbing ? 0.9 : 1 }}
          transition={{ type: 'spring', stiffness: 400, damping: 30 }}
        >
          {corners.map((c) => (
            <span
              key={c}
              className={`absolute h-7 w-7 transition-colors duration-150 ${c} ${
                grabbing ? 'border-accent' : 'border-fg/40'
              }`}
            />
          ))}
        </motion.div>
      </div>
    </Frame>
  );
}

/* ---------- ClearChat: send a message, watch it get read ---------- */
const messages = [
  { me: false, text: 'did you see the demo??', emotion: 'surprise', score: 0.91 },
  { me: true, text: 'yes!! it actually worked', emotion: 'joy', score: 0.97 },
  { me: false, text: 'ok now make it faster', emotion: 'neutral', score: 0.74 },
  { me: true, text: 'on it', emotion: 'calm', score: 0.83 },
];

export function ChatCover() {
  const [sent, setSent] = useState(0);
  const [reading, setReading] = useState(false);
  const timer = useRef();
  useEffect(() => () => clearTimeout(timer.current), []);

  const send = () => {
    if (reading) return;
    if (sent >= messages.length) {
      setSent(0);
      return;
    }
    setSent((n) => n + 1);
    setReading(true);
    timer.current = setTimeout(() => setReading(false), reducedMotion() ? 0 : 650);
  };

  const next = messages[sent];
  return (
    <Frame>
      <div className="absolute inset-0 flex flex-col p-4 md:p-5">
        <div className="flex flex-1 flex-col justify-end gap-2.5 overflow-hidden" aria-live="polite">
          <AnimatePresence initial={false}>
            {messages.slice(0, sent).map((m, i) => {
              const pending = reading && i === sent - 1;
              return (
                <motion.div
                  key={m.text}
                  layout
                  initial={{ opacity: 0, y: 14, scale: 0.92 }}
                  animate={{ opacity: 1, y: 0, scale: 1 }}
                  exit={{ opacity: 0 }}
                  transition={{ type: 'spring', stiffness: 500, damping: 34 }}
                  className={`flex max-w-[80%] flex-col gap-1 ${m.me ? 'items-end self-end' : 'items-start'}`}
                >
                  <span
                    className={`rounded-[18px] px-3.5 py-2 text-[14px] leading-snug ${
                      m.me ? 'rounded-br-[6px] bg-fg text-bg' : 'rounded-bl-[6px] bg-bg text-fg'
                    }`}
                  >
                    {m.text}
                  </span>
                  <span className="font-mono text-[11px] text-muted">
                    {pending ? 'reading face…' : `${m.emotion} ${m.score.toFixed(2)}`}
                  </span>
                </motion.div>
              );
            })}
          </AnimatePresence>
          {sent === 0 && <p className="self-center pb-10 text-[13px] font-medium text-muted">Each message gets a mood.</p>}
        </div>
        <button
          type="button"
          onClick={send}
          className="btn-plain mt-3 w-full justify-between text-left text-[14px]"
          aria-label={next ? `Send “${next.text}”` : 'Start the conversation over'}
        >
          <span className="truncate">{next ? next.text : 'Start over'}</span>
          <span aria-hidden="true" className="text-accent-ink">
            {next ? 'Send ↑' : '↺'}
          </span>
        </button>
      </div>
    </Frame>
  );
}

/* ---------- Genetic algorithm: click to set a goal, the dots learn to reach it ---------- */
const POP = 150;
const STEPS = 170;
const START = { x: 0.5, y: 0.9 };
const WALL = { x0: 0.2, x1: 0.8, y0: 0.47, y1: 0.51 };
const MAX_GEN = 40;

const randomGene = () => {
  const a = Math.random() * Math.PI * 2;
  return [Math.cos(a), Math.sin(a)];
};
const newDot = (genes) => ({ genes, x: START.x, y: START.y, vx: 0, vy: 0, dead: false, reached: false, step: 0 });
const seed = () => Array.from({ length: POP }, () => newDot(Array.from({ length: STEPS }, randomGene)));

function evolve(dots, goal) {
  const fitness = dots.map((d) => {
    if (d.reached) return 1000 + 10000 * (1 - d.step / STEPS);
    const dist = Math.hypot(d.x - goal.x, d.y - goal.y);
    return 1 / (dist * dist + 0.0001);
  });
  const total = fitness.reduce((a, b) => a + b, 0);
  const best = fitness.indexOf(Math.max(...fitness));
  const pick = () => {
    let r = Math.random() * total;
    for (let i = 0; i < dots.length; i++) {
      r -= fitness[i];
      if (r <= 0) return dots[i];
    }
    return dots[best];
  };
  const next = [newDot(dots[best].genes.slice())];
  next[0].elite = true;
  while (next.length < POP) {
    next.push(newDot(pick().genes.map((g) => (Math.random() < 0.015 ? randomGene() : g))));
  }
  return next;
}

export function GeneticCover() {
  const canvasRef = useRef(null);
  const sim = useRef({ dots: seed(), gen: 0, goal: { x: 0.5, y: 0.12 }, running: false });
  const api = useRef({});
  const [stats, setStats] = useState({ gen: 0, reached: 0, running: false });

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const s = sim.current;
    let w = 0;
    let h = 0;
    let frame = 0;

    const draw = () => {
      const fg = cssRgb('--fg');
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = cssRgb('--fg', 0.18);
      ctx.beginPath();
      ctx.roundRect(WALL.x0 * w, WALL.y0 * h, (WALL.x1 - WALL.x0) * w, (WALL.y1 - WALL.y0) * h, 4);
      ctx.fill();
      ctx.beginPath();
      ctx.arc(s.goal.x * w, s.goal.y * h, 8, 0, Math.PI * 2);
      ctx.fillStyle = cssRgb('--accent');
      ctx.fill();
      for (const d of s.dots) {
        ctx.fillStyle = d.elite ? fg : cssRgb('--muted', d.dead ? 0.35 : 0.9);
        ctx.beginPath();
        ctx.arc(d.x * w, d.y * h, d.elite ? 3.5 : 1.7, 0, Math.PI * 2);
        ctx.fill();
      }
    };

    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      draw();
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    const mo = new MutationObserver(draw);
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    const stepAll = () => {
      let alive = 0;
      for (const d of s.dots) {
        if (d.dead || d.reached) continue;
        if (d.step >= STEPS) {
          d.dead = true;
          continue;
        }
        const [ax, ay] = d.genes[d.step++];
        d.vx = Math.max(-0.011, Math.min(0.011, d.vx + ax * 0.0011));
        d.vy = Math.max(-0.011, Math.min(0.011, d.vy + ay * 0.0011));
        d.x += d.vx;
        d.y += d.vy;
        if (Math.hypot(d.x - s.goal.x, d.y - s.goal.y) < 0.035) d.reached = true;
        else if (d.x < 0 || d.x > 1 || d.y < 0 || d.y > 1) d.dead = true;
        else if (d.x > WALL.x0 && d.x < WALL.x1 && d.y > WALL.y0 && d.y < WALL.y1) d.dead = true;
        else alive++;
      }
      return alive;
    };

    const finishGeneration = () => {
      const reached = s.dots.filter((d) => d.reached).length;
      const done = s.gen >= MAX_GEN || reached >= POP * 0.6;
      if (!done) {
        s.dots = evolve(s.dots, s.goal);
        s.gen += 1;
      }
      s.running = !done;
      setStats({ gen: s.gen, reached, running: s.running });
    };

    const tick = () => {
      let alive = 0;
      for (let i = 0; i < 3; i++) alive = stepAll();
      draw();
      if (alive === 0) finishGeneration();
      frame = s.running ? requestAnimationFrame(tick) : 0;
    };

    api.current.start = (goal) => {
      s.goal = goal;
      s.dots = seed();
      s.gen = 1;
      s.running = true;
      setStats({ gen: 1, reached: 0, running: true });
      cancelAnimationFrame(frame);
      if (reducedMotion()) {
        // Run it all at once and show the outcome.
        while (s.running) {
          while (stepAll() > 0);
          finishGeneration();
        }
        draw();
      } else {
        frame = requestAnimationFrame(tick);
      }
    };

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
      mo.disconnect();
    };
  }, []);

  const setGoalAt = (e) => {
    const r = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0.05, Math.min(0.95, (e.clientX - r.left) / r.width));
    const y = Math.max(0.05, Math.min(0.8, (e.clientY - r.top) / r.height));
    api.current.start?.({ x, y });
  };

  let hint = 'Click anywhere to drop a goal';
  if (stats.running) hint = `Generation ${stats.gen}`;
  else if (stats.gen > 0) hint = `${stats.reached} of ${POP} made it by generation ${stats.gen}. Click to move the goal.`;

  return (
    <Frame hint={hint}>
      <canvas
        ref={canvasRef}
        role="button"
        tabIndex={0}
        aria-label="Genetic algorithm demo. Click to place a goal, or press Enter to run."
        className="absolute inset-0 h-full w-full cursor-crosshair"
        onClick={setGoalAt}
        onKeyDown={(e) => {
          if (e.key !== 'Enter' && e.key !== ' ') return;
          e.preventDefault();
          api.current.start?.({ x: 0.3 + Math.random() * 0.4, y: 0.12 });
        }}
      />
    </Frame>
  );
}

export const covers = { ar: ARCover, chat: ChatCover, genetic: GeneticCover };
