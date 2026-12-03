// src/components/EvolvingName.jsx
// The hero. My name, made of a population of dots. Nothing moves until you do:
// click the name to scatter it and the dots evolve their way back, generation
// by generation. Drag to draw walls and they have to find a way round.
import React, { useEffect, useRef, useState } from 'react';
import { Evolution, LIFE, sampleTargets } from '../sim/evolve';
import { profile } from '../data/content';

const prefersReduced = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;
const isCoarse = () => window.matchMedia('(pointer: coarse)').matches;
const fmt = (n) => n.toLocaleString('en-US');

function readColors() {
  const cs = getComputedStyle(document.documentElement);
  const v = (name) => cs.getPropertyValue(name).trim().split(/\s+/).join(',');
  return {
    bg: `rgb(${v('--bg')})`,
    fade: `rgba(${v('--bg')},0.24)`,
    fg: `rgb(${v('--fg')})`,
    muted: `rgb(${v('--muted')})`,
    trail: `rgba(${v('--muted')},0.3)`,
    accent: `rgb(${v('--accent')})`,
  };
}

// Canvas only understands keyword widths.
const STRETCH = [
  [62.5, 'extra-condensed'],
  [75, 'condensed'],
  [87.5, 'semi-condensed'],
  [100, 'normal'],
  [112.5, 'semi-expanded'],
  [125, 'expanded'],
];
const stretchKeyword = (pct) =>
  STRETCH.reduce((best, s) => (Math.abs(s[0] - pct) < Math.abs(best[0] - pct) ? s : best))[1];

// Steps of flight shown per 60th of a second. Early generations play slowly so
// the chaos is visible, later ones speed up. Pauses between generations in ms.
const rateFor = (gen) => Math.min(7, 1.4 + gen * 0.6);
const holdFor = (gen) => (gen < 4 ? 220 : 90);
const ease = (t) => 1 - Math.pow(1 - t, 3);

export default function EvolvingName() {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const h1Ref = useRef(null);
  const ctl = useRef({}); // imperative controls the buttons call into

  const [stats, setStats] = useState({ gen: 0, reached: 0, total: 0 });
  const [phase, setPhase] = useState('idle'); // idle | evolving | settled
  const [walls, setWalls] = useState(0);
  const [touch] = useState(isCoarse);
  const [drawMode, setDrawMode] = useState(false);
  const drawModeRef = useRef(false);
  drawModeRef.current = drawMode;

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return undefined;

    const reduced = prefersReduced();
    let colors = readColors();
    let evo = null;
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;
    let mode = 'idle'; // idle | burst | play | settling | settled
    let fastOn = false;
    let shown = 0; // flight step currently drawn
    let hold = 0;
    let animT = 0; // progress of burst / settle, 0..1
    let burst = null; // per-dot scatter offsets
    let lastTs = 0;
    let disposed = false;
    let lastKey = ''; // layout the current targets were sampled from
    let pen = null; // wall currently being drawn
    let drew = false;
    let pressHandled = false;
    let clearTimer = 0;

    const publish = () => evo && setStats({ gen: evo.gen, reached: evo.reached, total: evo.N });

    /* ---------- drawing ---------- */
    const dotSize = () => Math.max(2, Math.min(5, evo.step * 0.4));
    const clear = () => {
      ctx.fillStyle = colors.bg;
      ctx.fillRect(0, 0, w, h);
    };

    const drawWalls = () => {
      if (!evo) return;
      const s = evo.walls.segs;
      ctx.strokeStyle = colors.accent;
      ctx.lineWidth = 4;
      ctx.lineCap = 'round';
      ctx.beginPath();
      for (let i = 0; i < s.length; i += 4) {
        ctx.moveTo(s[i], s[i + 1]);
        ctx.lineTo(s[i + 2], s[i + 3]);
      }
      ctx.stroke();
    };

    const drawNest = () => {
      ctx.strokeStyle = colors.muted;
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      ctx.arc(evo.nest.x, evo.nest.y, 7, 0, Math.PI * 2);
      ctx.stroke();
    };

    // Resting: the real <h1> is showing, so the canvas only holds the walls.
    const drawRest = () => {
      clear();
      drawWalls();
    };

    // One frame of a generation in flight, from step a to step b.
    const drawFlight = (a, b) => {
      const { N, traj, deadAt, showDist, tol } = evo;
      const stride = (LIFE + 1) * 2;
      ctx.fillStyle = colors.fade;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = colors.trail;
      ctx.lineWidth = 1;
      ctx.beginPath();
      const ia = a | 0;
      const ib = b | 0;
      for (let i = 0; i < N; i++) {
        const o = i * stride;
        const end = Math.min(ib, deadAt[i] + 1);
        if (end <= ia) continue;
        ctx.moveTo(traj[o + ia * 2], traj[o + ia * 2 + 1]);
        for (let s = ia + 1; s <= end; s++) ctx.lineTo(traj[o + s * 2], traj[o + s * 2 + 1]);
      }
      ctx.stroke();

      const d = dotSize();
      const hd = d / 2;
      const atEnd = ib >= LIFE;
      const home = (i) => atEnd && showDist[i] < tol && deadAt[i] >= LIFE;
      ctx.fillStyle = colors.muted;
      for (let i = 0; i < N; i++) {
        if (home(i)) continue;
        const o = i * stride + Math.min(ib, deadAt[i] + 1) * 2;
        ctx.fillRect(traj[o] - hd, traj[o + 1] - hd, d, d);
      }
      if (atEnd) {
        ctx.fillStyle = colors.fg;
        for (let i = 0; i < N; i++) if (home(i)) ctx.fillRect(evo.endX(i) - hd, evo.endY(i) - hd, d, d);
      }
      drawWalls();
      drawNest();
    };

    // The name breaking apart from where it was clicked (t: 0..1).
    const drawBurst = (t) => {
      clear();
      const e = ease(t);
      const d = dotSize();
      const hd = d / 2;
      ctx.fillStyle = colors.fg;
      ctx.globalAlpha = 1 - t;
      for (let i = 0; i < evo.N; i++) {
        ctx.fillRect(evo.tx[i] + burst[i * 2] * e - hd, evo.ty[i] + burst[i * 2 + 1] * e - hd, d, d);
      }
      ctx.globalAlpha = 1;
      drawWalls();
    };

    // Dots gliding from where they landed onto their exact pixels (t: 0..1).
    const drawSettle = (t) => {
      clear();
      const e = ease(t);
      const d = dotSize();
      const hd = d / 2;
      ctx.fillStyle = colors.fg;
      for (let i = 0; i < evo.N; i++) {
        const x = evo.endX(i) + (evo.tx[i] - evo.endX(i)) * e;
        const y = evo.endY(i) + (evo.ty[i] - evo.endY(i)) * e;
        ctx.fillRect(x - hd, y - hd, d, d);
      }
      drawWalls();
    };

    /* ---------- state changes ---------- */
    const settleNow = () => {
      mode = 'settled';
      fastOn = false;
      setPhase('settled');
      // Let the real text fade in over the dots, then drop the dots.
      clearTimeout(clearTimer);
      clearTimer = setTimeout(() => mode === 'settled' && drawRest(), 600);
    };

    const nextGeneration = () => {
      evo.stepGeneration();
      shown = 0;
      hold = holdFor(evo.gen);
      publish();
    };

    // Reduced motion: evolve off screen and show only the result.
    const solveInstantly = () => {
      let guard = 0;
      while (!evo.converged && guard++ < 200) evo.stepGeneration();
      publish();
      mode = 'settled';
      drawRest();
      setPhase('settled');
    };

    const frame = (ts) => {
      raf = 0;
      if (!evo || !visible || disposed) return;
      // Frame-rate independent: 1 = one 60 Hz frame. Capped so a stall doesn't skip ahead.
      const dt = lastTs ? Math.min(3, (ts - lastTs) / (1000 / 60)) : 1;
      lastTs = ts;

      if (mode === 'burst') {
        animT = Math.min(1, animT + dt / 32);
        drawBurst(animT);
        if (animT >= 1 || fastOn) {
          mode = 'play';
          shown = 0;
          hold = holdFor(evo.gen);
          clear();
        }
      } else if (mode === 'play') {
        if (fastOn) {
          for (let k = 0; k < 3 && !evo.converged; k++) evo.stepGeneration();
          publish();
          drawFlight(LIFE, LIFE);
          if (evo.converged) {
            mode = 'settling';
            animT = 0;
          }
        } else if (shown < LIFE) {
          const prev = shown;
          shown = Math.min(LIFE, shown + rateFor(evo.gen) * dt);
          drawFlight(prev, shown);
        } else if (hold > 0) {
          hold -= dt * (1000 / 60);
          drawFlight(LIFE, LIFE);
        } else if (evo.converged) {
          mode = 'settling';
          animT = 0;
        } else {
          nextGeneration();
        }
      } else if (mode === 'settling') {
        animT = Math.min(1, animT + dt / 36);
        drawSettle(animT);
        if (animT >= 1) {
          settleNow();
          return; // idle until the visitor does something
        }
      } else {
        return;
      }
      raf = requestAnimationFrame(frame);
    };

    const wake = () => {
      if (!raf && visible && !reduced && mode !== 'idle' && mode !== 'settled') {
        lastTs = 0;
        raf = requestAnimationFrame(frame);
      }
    };

    // Break the name apart from (px, py) and evolve a fresh population back.
    const scatter = (px, py) => {
      if (!evo) return;
      evo.reset();
      publish();
      setPhase('evolving');
      if (reduced) {
        solveInstantly();
        return;
      }
      burst = new Float32Array(evo.N * 2);
      for (let i = 0; i < evo.N; i++) {
        const dx = evo.tx[i] - px;
        const dy = evo.ty[i] - py;
        const dist = Math.hypot(dx, dy) || 1;
        const push = (40 + Math.random() * 220) * Math.max(0.25, 1 - dist / 900);
        const jitter = (Math.random() - 0.5) * 0.6;
        const a = Math.atan2(dy, dx) + jitter;
        burst[i * 2] = Math.cos(a) * push;
        burst[i * 2 + 1] = Math.sin(a) * push;
      }
      clearTimeout(clearTimer);
      mode = 'burst';
      animT = 0;
      wake();
    };

    // Walls changed: start (or carry on) evolving around them.
    const resume = () => {
      setPhase('evolving');
      if (reduced) {
        solveInstantly();
        return;
      }
      clearTimeout(clearTimer);
      if (mode === 'idle') {
        mode = 'play';
        shown = 0;
        hold = holdFor(evo.gen);
        clear();
      } else if (mode === 'settled' || mode === 'settling') {
        mode = 'play';
        clear();
        nextGeneration();
      }
      wake();
    };

    /* ---------- setup ---------- */
    // Where each word sits, relative to the hero. Changes when the font swaps
    // in, the name wraps, or the width changes.
    const layoutKey = () => {
      const host = section.getBoundingClientRect();
      const words = Array.from(h1Ref.current.querySelectorAll('[data-word]'), (el) => {
        const r = el.getBoundingClientRect();
        return [r.left - host.left, r.top - host.top, r.width].map(Math.round).join(',');
      });
      return `${section.clientWidth}|${words.join('|')}`;
    };

    // One entry per letter, positioned exactly where the browser laid it out, so
    // tracking and the condensed width are matched glyph by glyph.
    const measureGlyphs = () => {
      const host = section.getBoundingClientRect();
      const probe = document.createElement('canvas').getContext('2d');
      const glyphs = [];
      h1Ref.current.querySelectorAll('[data-word]').forEach((span) => {
        const node = span.firstChild;
        if (!node || node.nodeType !== Node.TEXT_NODE) return;
        const cs = getComputedStyle(span);
        const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        const stretch = stretchKeyword(parseFloat(cs.fontStretch) || 100);
        const tracking = parseFloat(cs.letterSpacing) || 0;
        probe.font = font;
        if ('fontStretch' in probe) probe.fontStretch = stretch;
        const upper = cs.textTransform === 'uppercase';
        const range = document.createRange();
        for (let i = 0; i < node.length; i++) {
          let ch = node.data[i];
          if (!ch.trim()) continue;
          if (upper) ch = ch.toUpperCase();
          range.setStart(node, i);
          range.setEnd(node, i + 1);
          const r = range.getBoundingClientRect();
          const m = probe.measureText(ch);
          // If canvas can't do the condensed width, squeeze the glyph to fit.
          const sx = m.width > 0 ? Math.max(0.5, Math.min(1.5, (r.width - tracking) / m.width)) : 1;
          glyphs.push({
            text: ch,
            font,
            stretch,
            sx,
            x: r.left - host.left,
            y: r.top - host.top + m.fontBoundingBoxAscent,
          });
        }
      });
      return glyphs;
    };

    const init = async () => {
      try {
        await document.fonts.load('800 100px "Mona Sans"');
        await document.fonts.ready;
      } catch {}
      if (disposed) return;
      lastKey = layoutKey();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = section.clientWidth;
      h = section.clientHeight;
      canvas.width = Math.round(w * dpr);
      canvas.height = Math.round(h * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

      const maxN = w < 640 ? 650 : w < 1100 ? 1100 : 1500;
      const { points, step } = sampleTargets(measureGlyphs(), w, h, maxN);
      if (points.length === 0) return;
      // Dots hatch from a nest in open space: bottom centre on wide screens,
      // the empty right-hand side on phones where the controls fill the bottom.
      const nest = w < 768 ? { x: w * 0.82, y: h * 0.47 } : { x: w * 0.5, y: h - 28 };
      evo = new Evolution({ points, step, nest, w, h });
      setWalls(0);
      publish();
      mode = 'idle';
      fastOn = false;
      clear();
      setPhase('idle');
    };

    ctl.current = {
      evolve() {
        if (!evo) return;
        const r = h1Ref.current.getBoundingClientRect();
        const host = section.getBoundingClientRect();
        scatter(r.left - host.left + r.width / 2, r.top - host.top + r.height / 2);
      },
      skip() {
        fastOn = true;
        wake();
      },
      clearWalls() {
        if (!evo) return;
        evo.clearWalls();
        setWalls(0);
        publish();
        if (mode === 'settled' || mode === 'idle') drawRest();
        else clear();
        wake();
      },
    };

    /* ---------- pointer: click scatters, drag draws walls ---------- */
    const local = (e) => {
      const r = canvas.getBoundingClientRect();
      return { x: e.clientX - r.left, y: e.clientY - r.top };
    };
    const onDown = (e) => {
      if (!evo || e.button > 0) return;
      if (e.pointerType !== 'mouse' && !drawModeRef.current) return;
      e.preventDefault();
      canvas.setPointerCapture(e.pointerId);
      pen = local(e);
      drew = false;
    };
    const onMove = (e) => {
      if (!pen) return;
      const p = local(e);
      if (Math.hypot(p.x - pen.x, p.y - pen.y) < 10) return;
      evo.addWall(pen.x, pen.y, p.x, p.y);
      drew = true;
      pen = p;
      drawWalls();
    };
    const onUp = (e) => {
      if (!pen) return;
      if (e.type === 'pointerup') pressHandled = true; // its click event follows
      const at = pen;
      pen = null;
      if (drew) {
        evo.reevaluate();
        setWalls(evo.walls.count);
        publish();
        resume();
      } else if (e.type === 'pointerup') {
        scatter(at.x, at.y);
      }
    };
    // Taps on touch screens arrive as clicks (pointerdown is left to scrolling).
    const onClick = (e) => {
      if (pressHandled) {
        pressHandled = false;
        return;
      }
      const p = local(e);
      scatter(p.x, p.y);
    };
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);
    canvas.addEventListener('click', onClick);

    /* ---------- lifecycle ---------- */
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting && !document.hidden;
      if (visible) wake();
    });
    io.observe(section);
    const onVisibility = () => {
      visible = !document.hidden;
      if (visible) wake();
    };
    document.addEventListener('visibilitychange', onVisibility);

    let resizeTimer;
    const ro = new ResizeObserver(() => {
      // Re-sample when the width or the heading's box changes (including the web
      // font swapping in). Height-only changes are the mobile URL bar: ignore.
      if (!lastKey || layoutKey() === lastKey) return;
      clearTimeout(resizeTimer);
      resizeTimer = setTimeout(() => {
        cancelAnimationFrame(raf);
        raf = 0;
        init();
      }, 250);
    });
    ro.observe(section);
    h1Ref.current.querySelectorAll('[data-word]').forEach((el) => ro.observe(el));

    const mo = new MutationObserver(() => {
      colors = readColors();
      if (!evo) return;
      if (mode === 'settled' || mode === 'idle') drawRest();
      else {
        clear();
        if (mode === 'play') drawFlight(shown, shown);
      }
    });
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme'] });

    init();

    return () => {
      disposed = true;
      cancelAnimationFrame(raf);
      clearTimeout(resizeTimer);
      clearTimeout(clearTimer);
      io.disconnect();
      ro.disconnect();
      mo.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      canvas.removeEventListener('pointerdown', onDown);
      canvas.removeEventListener('pointermove', onMove);
      canvas.removeEventListener('pointerup', onUp);
      canvas.removeEventListener('pointercancel', onUp);
      canvas.removeEventListener('click', onClick);
    };
  }, []);

  const verb = touch ? 'Tap' : 'Click';
  let hint;
  if (phase === 'idle') {
    hint = touch
      ? 'My name is a population of dots. Tap it to scatter them.'
      : 'My name is a population of dots. Click it to scatter them, or drag to draw a wall.';
  } else if (phase === 'evolving') {
    hint = touch && !drawMode ? 'Turn on “Draw walls” to get in their way.' : 'Drag to put a wall in their way.';
  } else {
    hint = `Back together. ${verb} to scatter it again${walls ? ', or add another wall.' : '.'}`;
  }

  return (
    <section id="home" ref={sectionRef} className="relative h-[100svh] min-h-[600px] overflow-hidden">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`absolute inset-0 h-full w-full ${touch && !drawMode ? 'cursor-pointer' : 'cursor-crosshair'}`}
        style={{ touchAction: touch && !drawMode ? 'pan-y' : 'none' }}
      />

      <div className="pointer-events-none relative mx-auto flex h-full max-w-page flex-col px-5 pb-8 pt-24 md:px-8 md:pb-10 md:pt-28">
        <h1
          ref={h1Ref}
          className={`font-display text-[33vw] font-extrabold uppercase leading-[0.86] tracking-[-0.025em] [font-stretch:75%] md:text-[min(20vw,19rem)] ${
            phase === 'evolving' ? 'opacity-0 duration-150' : 'opacity-100 duration-500'
          } transition-opacity`}
        >
          <span data-word className="inline-block">
            Felix
          </span>{' '}
          <br className="md:hidden" />
          <span data-word className="inline-block">
            Trask
          </span>
        </h1>

        <div className="mt-auto grid items-end gap-8 md:grid-cols-12">
          <div className="pointer-events-auto md:col-span-5">
            <p className="max-w-[32ch] text-xl font-medium leading-snug tracking-[-0.01em] md:text-2xl">
              I'm a high school student in Northern Virginia. I make, hack and learn things: AR
              prototypes, AI apps, evolutionary algorithms, tiny chips.
            </p>
            <p className="mt-5 flex gap-6 text-[17px]">
              <a className="link" href="#work">
                See my work <span aria-hidden="true">›</span>
              </a>
              <a className="link" href={`mailto:${profile.email}`}>
                Email me <span aria-hidden="true">›</span>
              </a>
            </p>
          </div>

          <div className="pointer-events-auto md:col-span-5 md:col-start-8 md:text-right">
            {phase !== 'idle' && (
              <p className="font-mono text-xs text-muted">
                gen {stats.gen} · {fmt(stats.reached)} of {fmt(stats.total)} home
              </p>
            )}
            <p className="mt-1 text-[15px] text-muted md:ml-auto md:max-w-[38ch]">{hint}</p>
            <div className="mt-4 flex flex-wrap gap-2 md:justify-end">
              {touch && (
                <button
                  type="button"
                  className="btn-plain aria-pressed:bg-fg aria-pressed:text-bg"
                  aria-pressed={drawMode}
                  onClick={() => setDrawMode((d) => !d)}
                >
                  Draw walls
                </button>
              )}
              {walls > 0 && (
                <button type="button" className="btn-plain" onClick={() => ctl.current.clearWalls?.()}>
                  Clear walls
                </button>
              )}
              {phase === 'evolving' ? (
                <button type="button" className="btn-plain" onClick={() => ctl.current.skip?.()}>
                  Skip ahead
                </button>
              ) : (
                <button type="button" className="btn-primary" onClick={() => ctl.current.evolve?.()}>
                  {phase === 'idle' ? 'Scatter it' : 'Again'}
                </button>
              )}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
