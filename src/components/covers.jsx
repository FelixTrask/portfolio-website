// src/components/covers.jsx
// Small live demos of each featured project. Each only runs while visible.
import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, motion, useInView } from 'framer-motion';

const reducedMotion = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const cssRgb = (name, alpha = 1) =>
  `rgb(${getComputedStyle(document.documentElement).getPropertyValue(name).trim()} / ${alpha})`;

function Frame({ children }) {
  return <div className="relative aspect-[4/3] w-full overflow-hidden rounded-[4px] bg-surface">{children}</div>;
}

/* ---------- AR: a wireframe artifact being tracked through a viewfinder ---------- */
const faces = [
  'rotateY(0deg)',
  'rotateY(90deg)',
  'rotateY(180deg)',
  'rotateY(-90deg)',
  'rotateX(90deg)',
  'rotateX(-90deg)',
];

export function ARCover() {
  const ref = useRef(null);
  const inView = useInView(ref);
  const run = inView && !reducedMotion();
  return (
    <Frame>
      <div ref={ref} className="absolute inset-0 grid place-items-center [perspective:600px]">
        <motion.div
          className="relative h-24 w-24 [transform-style:preserve-3d]"
          initial={{ rotateX: -22, rotateY: 30 }}
          animate={run ? { rotateY: [30, 390] } : undefined}
          transition={{ duration: 14, repeat: Infinity, ease: 'linear' }}
        >
          {faces.map((t) => (
            <div
              key={t}
              className="absolute inset-0 border-2 border-fg/80"
              style={{ transform: `${t} translateZ(3rem)` }}
            />
          ))}
        </motion.div>

        {/* viewfinder corners */}
        <div className="absolute inset-[18%]">
          {['left-0 top-0 border-l border-t', 'right-0 top-0 border-r border-t', 'bottom-0 left-0 border-b border-l', 'bottom-0 right-0 border-b border-r'].map(
            (c) => (
              <span key={c} className={`absolute h-6 w-6 border-fg/60 ${c}`} />
            )
          )}
          <motion.span
            className="absolute inset-x-0 h-0.5 bg-fg/50"
            animate={run ? { top: ['0%', '100%', '0%'] } : { top: '50%' }}
            transition={{ duration: 3.2, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>
      </div>
    </Frame>
  );
}

/* ---------- ClearChat: messages annotated with detected emotion ---------- */
const messages = [
  { me: false, text: 'did you see the demo??', emotion: 'surprise', score: 0.91 },
  { me: true, text: 'yes!! it actually worked', emotion: 'joy', score: 0.97 },
  { me: false, text: 'ok now make it faster', emotion: 'neutral', score: 0.74 },
  { me: true, text: 'on it', emotion: 'calm', score: 0.83 },
];

export function ChatCover() {
  const ref = useRef(null);
  const inView = useInView(ref);
  const [count, setCount] = useState(reducedMotion() ? messages.length : 1);

  useEffect(() => {
    if (!inView || reducedMotion()) return;
    const id = setInterval(() => setCount((c) => (c >= messages.length + 1 ? 1 : c + 1)), 1400);
    return () => clearInterval(id);
  }, [inView]);

  const shown = messages.slice(0, Math.min(count, messages.length));
  return (
    <Frame>
      <div ref={ref} className="absolute inset-0 flex flex-col justify-end gap-2.5 p-5">
        <AnimatePresence initial={false}>
          {shown.map((m) => (
            <motion.div
              key={m.text}
              layout
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.35 }}
              className={`flex max-w-[78%] flex-col gap-1 ${m.me ? 'items-end self-end' : 'items-start'}`}
            >
              <span
                className={`rounded-[4px] px-3 py-1.5 text-[14px] ${m.me ? 'bg-fg text-bg' : 'bg-bg text-fg'}`}
              >
                {m.text}
              </span>
              <span className="font-mono text-[10px] text-muted">
                {m.emotion} {m.score.toFixed(2)}
              </span>
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </Frame>
  );
}

/* ---------- Genetic algorithm: dots evolving a path around a wall to the goal ---------- */
const POP = 150;
const STEPS = 170;
const START = { x: 0.5, y: 0.9 };
const GOAL = { x: 0.5, y: 0.1 };
const WALL = { x0: 0.2, x1: 0.8, y0: 0.47, y1: 0.51 };

const randomGene = () => {
  const a = Math.random() * Math.PI * 2;
  return [Math.cos(a), Math.sin(a)];
};

function newDot(genes) {
  return { genes, x: START.x, y: START.y, vx: 0, vy: 0, dead: false, reached: false, step: 0 };
}

function evolve(dots) {
  const fitness = dots.map((d) => {
    if (d.reached) return 1000 + 10000 * (1 - d.step / STEPS);
    const dist = Math.hypot(d.x - GOAL.x, d.y - GOAL.y);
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
    const genes = pick().genes.map((g) => (Math.random() < 0.015 ? randomGene() : g));
    next.push(newDot(genes));
  }
  return next;
}

export function GeneticCover() {
  const canvasRef = useRef(null);
  const wrapRef = useRef(null);
  const inView = useInView(wrapRef);
  const [stats, setStats] = useState({ gen: 1, reached: 0 });
  const simRef = useRef(null); // survives scrolling out of view and back

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    let w = 0;
    let h = 0;
    const resize = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth;
      h = canvas.clientHeight;
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);

    const seed = () => Array.from({ length: POP }, () => newDot(Array.from({ length: STEPS }, randomGene)));
    if (!simRef.current) simRef.current = { dots: seed(), gen: 1 };
    const sim = simRef.current;
    let frame;
    let colors;
    const readColors = () => {
      colors = { fg: cssRgb('--muted'), wall: cssRgb('--fg', 0.35), goal: cssRgb('--fg'), ink: cssRgb('--fg') };
    };
    readColors();

    const stepAll = () => {
      let alive = 0;
      for (const d of sim.dots) {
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
        if (Math.hypot(d.x - GOAL.x, d.y - GOAL.y) < 0.035) d.reached = true;
        else if (d.x < 0 || d.x > 1 || d.y < 0 || d.y > 1) d.dead = true;
        else if (d.x > WALL.x0 && d.x < WALL.x1 && d.y > WALL.y0 && d.y < WALL.y1) d.dead = true;
        else alive++;
      }
      return alive;
    };

    const draw = () => {
      ctx.clearRect(0, 0, w, h);
      ctx.fillStyle = colors.wall;
      ctx.fillRect(WALL.x0 * w, WALL.y0 * h, (WALL.x1 - WALL.x0) * w, (WALL.y1 - WALL.y0) * h);

      ctx.beginPath();
      ctx.arc(GOAL.x * w, GOAL.y * h, 7, 0, Math.PI * 2);
      ctx.fillStyle = colors.goal;
      ctx.fill();

      for (const d of sim.dots) {
        ctx.fillStyle = d.elite ? colors.ink : colors.fg;
        ctx.globalAlpha = d.dead ? 0.25 : 1;
        ctx.beginPath();
        ctx.arc(d.x * w, d.y * h, d.elite ? 3.5 : 1.6, 0, Math.PI * 2);
        ctx.fill();
      }
      ctx.globalAlpha = 1;
    };

    const tick = () => {
      let alive = 0;
      for (let i = 0; i < 2; i++) alive = stepAll();
      draw();
      if (alive === 0) {
        const reached = sim.dots.filter((d) => d.reached).length;
        if (sim.gen >= 40) {
          sim.dots = seed();
          sim.gen = 1;
        } else {
          sim.dots = evolve(sim.dots);
          sim.gen++;
        }
        readColors();
        setStats({ gen: sim.gen, reached });
      }
      frame = requestAnimationFrame(tick);
    };

    if (inView && !reducedMotion()) frame = requestAnimationFrame(tick);
    else draw();

    return () => {
      cancelAnimationFrame(frame);
      ro.disconnect();
    };
  }, [inView]);

  return (
    <div ref={wrapRef}>
      <Frame>
        <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />
        <span className="absolute left-4 top-3 font-mono text-[11px] text-muted">
          gen {stats.gen}, {stats.reached} of {POP} reached the goal last run
        </span>
      </Frame>
    </div>
  );
}

export const covers = { ar: ARCover, chat: ChatCover, genetic: GeneticCover };
