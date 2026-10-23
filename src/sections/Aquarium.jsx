import { useEffect, useRef, useState } from 'react';
import { useApp } from '../AppState';
import Window from '../components/Window';
import { LANG_COLORS } from '../data';
import { useInView } from '../hooks/useMisc';
import { sounds } from '../lib/sound';
import { load, prefersReducedMotion, rand, save } from '../lib/util';

const FISH = ['Python', 'C++', 'JavaScript', 'Verilog', 'Java', 'C', 'React', 'MIPS'];
const MAX_SPEED = 1.1;
const HUNT_SPEED = 2.2;

function makeFish(w, h, name) {
  return {
    name,
    color: LANG_COLORS[name],
    x: rand(60, w - 60),
    y: rand(50, h - 90),
    vx: rand(-1, 1),
    vy: rand(-0.3, 0.3),
    size: rand(16, 24),
    phase: rand(0, Math.PI * 2),
    tx: rand(40, w - 40),
    ty: rand(40, h - 90),
    heart: 0,
  };
}

function shade(hex, amt) {
  const n = parseInt(hex.slice(1), 16);
  const c = [n >> 16, (n >> 8) & 255, n & 255].map((v) => Math.max(0, Math.min(255, Math.round(v + amt))));
  return `rgb(${c.join(',')})`;
}

function drawFish(ctx, f, t) {
  const dir = f.vx < 0 ? -1 : 1;
  const s = f.size;
  const wag = Math.sin(t * 0.012 + f.phase) * 0.35;
  ctx.save();
  ctx.translate(f.x, f.y);
  ctx.scale(dir, 1);
  ctx.rotate(Math.max(-0.4, Math.min(0.4, f.vy * 0.4)));

  // tail
  ctx.save();
  ctx.translate(-s * 0.9, 0);
  ctx.rotate(wag);
  ctx.beginPath();
  ctx.moveTo(0, 0);
  ctx.quadraticCurveTo(-s * 0.5, -s * 0.7, -s * 0.8, -s * 0.6);
  ctx.quadraticCurveTo(-s * 0.55, 0, -s * 0.8, s * 0.6);
  ctx.quadraticCurveTo(-s * 0.5, s * 0.7, 0, 0);
  ctx.fillStyle = shade(f.color, -25);
  ctx.fill();
  ctx.restore();

  // body
  const g = ctx.createLinearGradient(0, -s * 0.6, 0, s * 0.6);
  g.addColorStop(0, shade(f.color, 70));
  g.addColorStop(0.45, f.color);
  g.addColorStop(1, shade(f.color, -50));
  ctx.beginPath();
  ctx.ellipse(0, 0, s, s * 0.58, 0, 0, Math.PI * 2);
  ctx.fillStyle = g;
  ctx.fill();
  ctx.lineWidth = 1;
  ctx.strokeStyle = 'rgba(255,255,255,0.55)';
  ctx.stroke();

  // fin
  ctx.beginPath();
  ctx.moveTo(-s * 0.2, -s * 0.45);
  ctx.quadraticCurveTo(s * 0.05, -s * 1.05 - wag * 4, s * 0.35, -s * 0.5);
  ctx.fillStyle = shade(f.color, 20);
  ctx.globalAlpha = 0.85;
  ctx.fill();
  ctx.globalAlpha = 1;

  // gloss
  ctx.beginPath();
  ctx.ellipse(s * 0.05, -s * 0.22, s * 0.62, s * 0.2, -0.08, 0, Math.PI * 2);
  ctx.fillStyle = 'rgba(255,255,255,0.45)';
  ctx.fill();

  // eye
  ctx.beginPath();
  ctx.arc(s * 0.55, -s * 0.08, s * 0.17, 0, Math.PI * 2);
  ctx.fillStyle = '#fff';
  ctx.fill();
  ctx.beginPath();
  ctx.arc(s * 0.6, -s * 0.07, s * 0.09, 0, Math.PI * 2);
  ctx.fillStyle = '#0b2033';
  ctx.fill();
  ctx.restore();

  if (f.heart > 0) {
    // a little heart floats up after a fish eats
    const hx = f.x;
    const hy = f.y - s - 10 - (60 - f.heart) * 0.4;
    ctx.globalAlpha = Math.min(1, f.heart / 30);
    ctx.beginPath();
    ctx.moveTo(hx, hy + 5);
    ctx.bezierCurveTo(hx - 9, hy - 2, hx - 4, hy - 9, hx, hy - 4);
    ctx.bezierCurveTo(hx + 4, hy - 9, hx + 9, hy - 2, hx, hy + 5);
    ctx.fillStyle = '#ff4fa3';
    ctx.fill();
    ctx.globalAlpha = 1;
  }
}

function drawLabel(ctx, f) {
  const text = f.name;
  ctx.font = '700 12px Nunito, system-ui, sans-serif';
  const w = ctx.measureText(text).width + 18;
  const x = f.x - w / 2;
  const y = f.y - f.size - 30;
  ctx.beginPath();
  ctx.roundRect(x, y, w, 22, 11);
  ctx.fillStyle = 'rgba(255,255,255,0.85)';
  ctx.fill();
  ctx.strokeStyle = 'rgba(255,255,255,1)';
  ctx.stroke();
  ctx.fillStyle = '#08304f';
  ctx.fillText(text, x + 9, y + 15);
}

export default function Aquarium() {
  const { unlock } = useApp();
  const wrapRef = useRef(null);
  const canvasRef = useRef(null);
  const world = useRef({ fish: [], food: [], bubbles: [], weeds: [], w: 0, h: 0, mouse: null });
  const inView = useInView(wrapRef, '100px');
  const [fed, setFed] = useState(() => load('aero:fed', 0));
  const fedRef = useRef(fed);

  // Size the canvas to its container (and the device pixel ratio).
  useEffect(() => {
    const canvas = canvasRef.current;
    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      canvas.getContext('2d').setTransform(dpr, 0, 0, dpr, 0, 0);
      const W = world.current;
      const first = W.fish.length === 0;
      W.w = rect.width;
      W.h = rect.height;
      if (first) {
        W.fish = FISH.map((name) => makeFish(rect.width, rect.height, name));
        W.bubbles = Array.from({ length: 18 }, () => ({ x: rand(0, rect.width), y: rand(0, rect.height), r: rand(1.5, 5), v: rand(0.3, 0.9) }));
      }
      W.weeds = Array.from({ length: Math.round(rect.width / 70) }, (_, i) => ({
        x: (i + 0.5) * 70 + rand(-20, 20),
        h: rand(50, 130),
        phase: rand(0, 6),
        hue: rand(95, 150),
      }));
      W.fish.forEach((f) => {
        f.x = Math.min(f.x, rect.width - 30);
        f.y = Math.min(f.y, rect.height - 60);
      });
    };
    resize();
    const ro = new ResizeObserver(resize);
    ro.observe(canvas);
    return () => ro.disconnect();
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    const reduced = prefersReducedMotion();
    let raf;

    const step = (t) => {
      const W = world.current;
      const { w, h } = W;
      const floor = h - 34;
      ctx.clearRect(0, 0, w, h);

      // light rays
      for (let i = 0; i < 4; i++) {
        const x = ((i + 0.5) / 4) * w + Math.sin(t * 0.0004 + i) * 40;
        const g = ctx.createLinearGradient(x, 0, x + 60, h);
        g.addColorStop(0, 'rgba(255,255,255,0.28)');
        g.addColorStop(1, 'rgba(255,255,255,0)');
        ctx.beginPath();
        ctx.moveTo(x - 30, 0);
        ctx.lineTo(x + 30, 0);
        ctx.lineTo(x + 140, h);
        ctx.lineTo(x + 20, h);
        ctx.fillStyle = g;
        ctx.fill();
      }

      // sand
      const sand = ctx.createLinearGradient(0, floor, 0, h);
      sand.addColorStop(0, '#fbe9b7');
      sand.addColorStop(1, '#e2c27e');
      ctx.beginPath();
      ctx.moveTo(0, floor + 6);
      for (let x = 0; x <= w; x += 40) ctx.quadraticCurveTo(x + 20, floor - 6, x + 40, floor + 6);
      ctx.lineTo(w, h);
      ctx.lineTo(0, h);
      ctx.fillStyle = sand;
      ctx.fill();

      // seaweed
      for (const weed of W.weeds) {
        ctx.beginPath();
        ctx.moveTo(weed.x, floor + 8);
        const sway = Math.sin(t * 0.0012 + weed.phase) * 14;
        ctx.bezierCurveTo(weed.x - 14, floor - weed.h * 0.4, weed.x + 14 + sway, floor - weed.h * 0.7, weed.x + sway, floor - weed.h);
        ctx.lineWidth = 7;
        ctx.lineCap = 'round';
        ctx.strokeStyle = `hsl(${weed.hue} 60% 40% / 0.85)`;
        ctx.stroke();
        ctx.lineWidth = 2;
        ctx.strokeStyle = `hsl(${weed.hue} 70% 70% / 0.6)`;
        ctx.stroke();
      }

      // bubbles
      for (const b of W.bubbles) {
        b.y -= b.v;
        b.x += Math.sin((t * 0.002 + b.r) * 1.3) * 0.2;
        if (b.y < -10) {
          b.y = floor;
          b.x = rand(0, w);
        }
        ctx.beginPath();
        ctx.arc(b.x, b.y, b.r, 0, Math.PI * 2);
        ctx.strokeStyle = 'rgba(255,255,255,0.75)';
        ctx.lineWidth = 1;
        ctx.stroke();
        ctx.beginPath();
        ctx.arc(b.x - b.r * 0.35, b.y - b.r * 0.35, b.r * 0.3, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(255,255,255,0.9)';
        ctx.fill();
      }

      // food
      W.food = W.food.filter((p) => p.life > 0);
      for (const p of W.food) {
        if (p.y < floor - 2) {
          p.y += 0.55;
          p.x += Math.sin(t * 0.004 + p.seed) * 0.3;
        } else p.life -= 1;
        ctx.globalAlpha = Math.min(1, p.life / 60);
        ctx.beginPath();
        ctx.arc(p.x, p.y, 3, 0, Math.PI * 2);
        ctx.fillStyle = '#d9822b';
        ctx.fill();
        ctx.globalAlpha = 1;
      }

      // fish
      let hovered = null;
      for (const f of W.fish) {
        let target = null;
        let best = Infinity;
        for (const p of W.food) {
          const d = Math.hypot(p.x - f.x, p.y - f.y);
          if (d < best && d < 320) {
            best = d;
            target = p;
          }
        }
        let tx = f.tx;
        let ty = f.ty;
        let max = MAX_SPEED;
        if (target) {
          tx = target.x;
          ty = target.y;
          max = HUNT_SPEED;
          if (best < f.size * 0.8) {
            target.life = 0;
            f.size = Math.min(f.size + 1.2, 34);
            f.heart = 60;
            fedRef.current += 1;
            setFed(fedRef.current);
            save('aero:fed', fedRef.current);
            unlock('fedFish');
          }
        } else if (Math.hypot(tx - f.x, ty - f.y) < 30 || Math.random() < 0.002) {
          f.tx = rand(40, w - 40);
          f.ty = rand(40, floor - 40);
        }
        const dx = tx - f.x;
        const dy = ty - f.y;
        const d = Math.hypot(dx, dy) || 1;
        f.vx += (dx / d) * 0.06;
        f.vy += (dy / d) * 0.04;
        const sp = Math.hypot(f.vx, f.vy);
        if (sp > max) {
          f.vx = (f.vx / sp) * max;
          f.vy = (f.vy / sp) * max;
        }
        f.x = Math.max(f.size, Math.min(w - f.size, f.x + f.vx));
        f.y = Math.max(f.size, Math.min(floor - f.size * 0.6, f.y + f.vy));
        if (f.heart > 0) f.heart -= 1;
        drawFish(ctx, f, t);
        if (W.mouse && Math.hypot(W.mouse.x - f.x, W.mouse.y - f.y) < f.size * 1.4) hovered = f;
      }
      if (hovered) drawLabel(ctx, hovered);

      if (!reduced) raf = requestAnimationFrame(step);
    };

    if (inView || reduced) raf = requestAnimationFrame(step);
    return () => cancelAnimationFrame(raf);
  }, [inView, unlock]);

  const point = (e) => {
    const r = canvasRef.current.getBoundingClientRect();
    return { x: e.clientX - r.left, y: e.clientY - r.top };
  };

  const feed = (e) => {
    const { x, y } = point(e);
    for (let i = 0; i < 3; i++) {
      world.current.food.push({ x: x + rand(-12, 12), y: y + rand(-6, 6), life: 240, seed: rand(0, 6) });
    }
    sounds.plop();
  };

  return (
    <section id="aquarium" className="showcase">
      <Window title="aquarium.exe" className="showcase__window">
        <div className="tank" ref={wrapRef}>
          <canvas
            ref={canvasRef}
            className="tank__canvas"
            onPointerDown={feed}
            onPointerMove={(e) => (world.current.mouse = point(e))}
            onPointerLeave={() => (world.current.mouse = null)}
            role="img"
            aria-label={`An aquarium with ${FISH.length} glossy fish named ${FISH.join(', ')}. Click to feed them.`}
          />
          <div className="tank__shine" aria-hidden="true" />
          <div className="tank__hud">
            Pellets eaten: <strong>{fed}</strong>
          </div>
        </div>
      </Window>
      <p className="caption">Each fish is a language I write. Click the water to feed them; hover one to see its name.</p>
    </section>
  );
}
