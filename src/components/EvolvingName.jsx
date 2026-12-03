// src/components/EvolvingName.jsx
// The hero. A population of dots evolves until it spells my name. Drag to draw
// walls and the population has to find a way round them.
import React, { useCallback, useEffect, useRef, useState } from 'react';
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
    trail: `rgba(${v('--muted')},0.35)`,
    accent: `rgb(${v('--accent')})`,
  };
}

// Steps of flight shown per 60th of a second. Early generations play slowly so
// the chaos is visible, later ones speed up. Pauses between generations in ms.
const rateFor = (gen) => Math.min(7, 1.4 + gen * 0.6);
const holdFor = (gen) => (gen < 4 ? 220 : 90);

export default function EvolvingName() {
  const sectionRef = useRef(null);
  const canvasRef = useRef(null);
  const h1Ref = useRef(null);
  const ctl = useRef({}); // imperative controls the buttons call into

  const [stats, setStats] = useState({ gen: 0, reached: 0, total: 0 });
  const [settled, setSettled] = useState(false);
  const [fast, setFast] = useState(false);
  const [walls, setWalls] = useState(0);
  const [touch] = useState(isCoarse);
  const [drawMode, setDrawMode] = useState(false);
  const drawModeRef = useRef(false);
  drawModeRef.current = drawMode;

  useEffect(() => {
    const section = sectionRef.current;
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) {
      setSettled(true);
      return undefined;
    }

    const reduced = prefersReduced();
    let colors = readColors();
    let evo = null;
    let w = 0;
    let h = 0;
    let raf = 0;
    let visible = true;
    let mode = 'play'; // play | settling | settled
    let fastOn = false;
    let shown = 0; // flight step currently drawn
    let hold = 0;
    let settleT = 0;
    let lastTs = 0;
    let disposed = false;
    let lastKey = ''; // layout the current targets were sampled from
    let pen = null; // wall currently being drawn
    let clearTimer = 0;

    const publish = () =>
      evo && setStats({ gen: evo.gen, reached: evo.reached, total: evo.N });

    /* ---------- drawing ---------- */
    const dotSize = () => Math.max(2, Math.min(5, evo.step * 0.38));

    const drawWalls = () => {
      if (!evo) return;
      const s = evo.walls.segs;
      ctx.strokeStyle = colors.accent;
      ctx.lineWidth = 3;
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
      ctx.fillStyle = colors.muted;
      for (let i = 0; i < N; i++) {
        if (atEnd && showDist[i] < tol && deadAt[i] >= LIFE) continue;
        const s = Math.min(ib, deadAt[i] + 1);
        const o = i * stride + s * 2;
        ctx.fillRect(traj[o] - hd, traj[o + 1] - hd, d, d);
      }
      if (atEnd) {
        ctx.fillStyle = colors.fg;
        for (let i = 0; i < N; i++) {
          if (!(showDist[i] < tol && deadAt[i] >= LIFE)) continue;
          ctx.fillRect(evo.endX(i) - hd, evo.endY(i) - hd, d, d);
        }
      }
      drawWalls();
      drawNest();
    };

    // Once the real text has faded in over the dots, drop the dots so their
    // edges don't fringe the letters.
    const drawRest = () => {
      ctx.fillStyle = colors.bg;
      ctx.fillRect(0, 0, w, h);
      drawWalls();
      drawNest();
    };
    const restSoon = () => {
      clearTimeout(clearTimer);
      clearTimer = setTimeout(() => mode === 'settled' && drawRest(), 750);
    };

    // Dots gliding from where they landed onto their exact pixels (t: 0..1).
    const drawSettle = (t) => {
      const e = 1 - Math.pow(1 - t, 3);
      ctx.fillStyle = colors.bg;
      ctx.fillRect(0, 0, w, h);
      const d = dotSize();
      const hd = d / 2;
      ctx.fillStyle = colors.fg;
      for (let i = 0; i < evo.N; i++) {
        const x = evo.endX(i) + (evo.tx[i] - evo.endX(i)) * e;
        const y = evo.endY(i) + (evo.ty[i] - evo.endY(i)) * e;
        ctx.fillRect(x - hd, y - hd, d, d);
      }
      drawWalls();
      drawNest();
    };

    /* ---------- loop ---------- */
    const startSettle = () => {
      mode = 'settling';
      settleT = 0;
      setFast(false);
      fastOn = false;
    };

    const nextGeneration = () => {
      evo.stepGeneration();
      shown = 0;
      hold = holdFor(evo.gen);
      publish();
    };

    const frame = (ts) => {
      raf = 0;
      if (!evo || !visible || disposed) return;
      // Frame-rate independent: 1 = one 60 Hz frame. Capped so a stall doesn't skip ahead.
      const dt = lastTs ? Math.min(3, (ts - lastTs) / (1000 / 60)) : 1;
      lastTs = ts;

      if (mode === 'play') {
        if (fastOn) {
          for (let k = 0; k < 3 && !evo.converged; k++) evo.stepGeneration();
          publish();
          drawFlight(LIFE, LIFE);
          if (evo.converged) startSettle();
        } else if (shown < LIFE) {
          const prev = shown;
          shown = Math.min(LIFE, shown + rateFor(evo.gen) * dt);
          drawFlight(prev, shown);
        } else if (hold > 0) {
          hold -= dt * (1000 / 60);
          drawFlight(LIFE, LIFE);
        } else if (evo.converged) {
          startSettle();
        } else {
          nextGeneration();
        }
      } else if (mode === 'settling') {
        settleT = Math.min(1, settleT + dt / 40);
        drawSettle(settleT);
        if (settleT >= 1) {
          mode = 'settled';
          setSettled(true);
          restSoon();
          return; // idle until something changes
        }
      } else {
        return;
      }
      raf = requestAnimationFrame(frame);
    };

    const wake = () => {
      if (!raf && visible && mode !== 'settled' && !reduced) {
        lastTs = 0;
        raf = requestAnimationFrame(frame);
      }
    };

    // Reduced motion: evolve off screen and show only the result.
    const solveInstantly = () => {
      let guard = 0;
      while (!evo.converged && guard++ < 200) evo.stepGeneration();
      publish();
      mode = 'settled';
      drawRest();
      setSettled(true);
    };

    const resume = () => {
      if (reduced) {
        solveInstantly();
        return;
      }
      if (mode === 'settled' || mode === 'settling') {
        mode = 'play';
        nextGeneration();
        setSettled(false);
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

    const measureWords = () => {
      const host = section.getBoundingClientRect();
      const spans = h1Ref.current.querySelectorAll('[data-word]');
      const probe = document.createElement('canvas').getContext('2d');
      return Array.from(spans, (span) => {
        const cs = getComputedStyle(span);
        const font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`;
        probe.font = font;
        const text = cs.textTransform === 'uppercase' ? span.textContent.toUpperCase() : span.textContent;
        const m = probe.measureText(text);
        const r = span.getBoundingClientRect();
        // inline-block box: baseline sits half-leading + ascent below the top
        const lineH = parseFloat(cs.lineHeight) || r.height;
        const asc = m.fontBoundingBoxAscent;
        const desc = m.fontBoundingBoxDescent;
        const y = r.top - host.top + (lineH - (asc + desc)) / 2 + asc;
        return { text, font, x: r.left - host.left, y };
      });
    };

    const init = async () => {
      try {
        await document.fonts.load('800 100px "Big Shoulders Display"');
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
      const { points, step } = sampleTargets(measureWords(), w, h, maxN);
      if (points.length === 0) {
        setSettled(true);
        return;
      }
      // Dots hatch from a nest in open space: bottom centre on wide screens,
      // the empty right-hand side on phones where the controls fill the bottom.
      const nest = w < 768 ? { x: w * 0.82, y: h * 0.47 } : { x: w * 0.5, y: h - 28 };
      evo = new Evolution({ points, step, nest, w, h });
      setWalls(0);
      publish();
      ctx.fillStyle = colors.bg;
      ctx.fillRect(0, 0, w, h);
      mode = 'play';
      shown = 0;
      hold = holdFor(1);
      setSettled(false);
      if (reduced) solveInstantly();
      else wake();
    };

    ctl.current = {
      restart() {
        if (!evo) return;
        evo.reset();
        publish();
        ctx.fillStyle = colors.bg;
        ctx.fillRect(0, 0, w, h);
        mode = 'play';
        shown = 0;
        hold = holdFor(1);
        setSettled(false);
        if (reduced) solveInstantly();
        else wake();
      },
      clearWalls() {
        if (!evo) return;
        evo.clearWalls();
        setWalls(0);
        ctx.fillStyle = colors.bg;
        ctx.fillRect(0, 0, w, h);
        if (mode === 'settled') drawRest();
        publish();
        wake();
      },
      setFast(on) {
        fastOn = on;
        if (on) resume();
      },
    };

    /* ---------- drawing walls ---------- */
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
    };
    const onMove = (e) => {
      if (!pen) return;
      const p = local(e);
      if (Math.hypot(p.x - pen.x, p.y - pen.y) < 10) return;
      evo.addWall(pen.x, pen.y, p.x, p.y);
      pen = p;
      drawWalls();
    };
    const onUp = () => {
      if (!pen) return;
      pen = null;
      evo.reevaluate();
      setWalls(evo.walls.count);
      publish();
      resume();
    };
    canvas.addEventListener('pointerdown', onDown);
    canvas.addEventListener('pointermove', onMove);
    canvas.addEventListener('pointerup', onUp);
    canvas.addEventListener('pointercancel', onUp);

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
      if (mode === 'settled') drawRest();
      else {
        ctx.fillStyle = colors.bg;
        ctx.fillRect(0, 0, w, h);
        drawFlight(shown, shown);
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
    };
  }, []);

  const toggleFast = useCallback(() => {
    const next = !fast;
    setFast(next);
    ctl.current.setFast?.(next);
  }, [fast]);

  let hint;
  if (touch && !drawMode) hint = 'Tap “Draw walls”, then drag across the screen to get in their way.';
  else if (settled) hint = walls ? 'They found a way. Draw another wall.' : 'Draw a wall to make them work for it.';
  else hint = 'Drag anywhere to draw a wall in their way.';

  return (
    <section id="home" ref={sectionRef} className="relative h-[100svh] min-h-[600px] overflow-hidden">
      <canvas
        ref={canvasRef}
        aria-hidden="true"
        className={`absolute inset-0 h-full w-full ${touch && !drawMode ? '' : 'cursor-crosshair'}`}
        style={{ touchAction: touch && !drawMode ? 'pan-y' : 'none' }}
      />

      <div className="pointer-events-none relative mx-auto flex h-full max-w-page flex-col px-4 pb-6 pt-24 md:px-8 md:pb-8 md:pt-28">
        <h1
          ref={h1Ref}
          className="font-display text-[38vw] font-extrabold uppercase leading-[0.86] transition-opacity duration-700 md:text-[min(19vw,18rem)]"
          style={{ opacity: settled ? 1 : 0 }}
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
          <div className="pointer-events-auto bg-bg md:col-span-5 md:bg-transparent">
            <p className="max-w-[34ch] text-lg leading-snug md:text-xl">
              I'm a high school student in Northern Virginia. I make, hack and learn things: AR
              prototypes, AI apps, evolutionary algorithms, tiny chips.
            </p>
            <p className="mt-4 flex gap-6">
              <a className="link" href="#work">
                See my work
              </a>
              <a className="link" href={`mailto:${profile.email}`}>
                Email me
              </a>
            </p>
          </div>

          <div className="pointer-events-auto md:col-span-4 md:col-start-9 md:text-right">
            <p className="font-mono text-xs text-muted" aria-live="off">
              gen {stats.gen} · {fmt(stats.reached)} of {fmt(stats.total)} home
            </p>
            <p className="mt-1 text-sm text-muted">{hint}</p>
            <div className="mt-3 flex flex-wrap gap-2 md:justify-end">
              {touch && (
                <button
                  type="button"
                  className="btn"
                  aria-pressed={drawMode}
                  onClick={() => setDrawMode((d) => !d)}
                >
                  {drawMode ? 'Done drawing' : 'Draw walls'}
                </button>
              )}
              <button type="button" className="btn" aria-pressed={fast} onClick={toggleFast} disabled={settled}>
                Fast-forward
              </button>
              <button type="button" className="btn" onClick={() => ctl.current.clearWalls?.()} disabled={!walls}>
                Clear walls
              </button>
              <button type="button" className="btn" onClick={() => ctl.current.restart?.()}>
                Restart
              </button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
