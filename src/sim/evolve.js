// src/sim/evolve.js
// The engine behind the hero: a population of dots that evolves, generation by
// generation, until every dot lands on its own pixel of a piece of text.
//
// Each target pixel is a "slot" with its own lineage (a 1+λ evolution strategy).
// A genome is LIFE acceleration vectors. Every generation each slot breeds λ
// children by mutating its best genome (or crossing it with a fitter neighbour's),
// keeps the best child if it beats the parent, and shrinks its mutation size as it
// closes in. Neighbouring slots have neighbouring targets, so good routes spread
// through a letter quickly.
//
// Plain JS + typed arrays, no React, so it can run thousands of dots per frame.

export const LIFE = 90; // steps each dot lives
const LAMBDA = 6; // children per slot per generation
const MAX_V = 48; // px per step
const MAX_V2 = MAX_V * MAX_V;
const WALL_PENALTY = 300;
const G = LIFE * 2; // floats per genome

// Distance an acceleration added from step t0 to the end moves the endpoint, per unit.
// p_T = sum_t (T - t) * a_t, so a constant push over [t0, T) moves it by n(n+1)/2.
const reach = (t0) => {
  const n = LIFE - t0;
  return (n * (n + 1)) / 2;
};

function gauss() {
  let u = 0;
  while (u === 0) u = Math.random();
  return Math.sqrt(-2 * Math.log(u)) * Math.cos(2 * Math.PI * Math.random());
}

/**
 * Rasterise text onto an offscreen canvas and sample filled pixels on a grid.
 * words: [{ text, font, x, y, stretch?, sx? }] with y the alphabetic baseline,
 * all in CSS px. stretch is a canvas fontStretch keyword; sx squeezes the glyph
 * horizontally. The grid step grows until there are at most maxN points.
 */
export function sampleTargets(words, w, h, maxN) {
  const W = Math.max(1, Math.ceil(w));
  const H = Math.max(1, Math.ceil(h));
  const c = document.createElement('canvas');
  c.width = W;
  c.height = H;
  const ctx = c.getContext('2d', { willReadFrequently: true });
  ctx.fillStyle = '#000';
  ctx.textBaseline = 'alphabetic';
  for (const wd of words) {
    ctx.save();
    ctx.font = wd.font; // resets fontStretch, so set it after
    if (wd.stretch && 'fontStretch' in ctx) ctx.fontStretch = wd.stretch;
    ctx.translate(wd.x, wd.y);
    if (wd.sx) ctx.scale(wd.sx, 1);
    ctx.fillText(wd.text, 0, 0);
    ctx.restore();
  }
  const data = ctx.getImageData(0, 0, W, H).data;

  let step = 3;
  let pts;
  do {
    step += 1;
    pts = [];
    const off = step >> 1;
    // Column-major order: consecutive slots are vertical neighbours.
    for (let x = off; x < W; x += step) {
      for (let y = off; y < H; y += step) {
        if (data[(y * W + x) * 4 + 3] > 140) pts.push(x, y);
      }
    }
  } while (pts.length / 2 > maxN && step < 48);

  return { points: Float32Array.from(pts), step };
}

/* ---------- Walls the visitor draws, bucketed into a grid for fast hit tests ---------- */
class Walls {
  constructor(w, h) {
    this.cell = 50;
    this.cols = Math.ceil(w / this.cell) + 2;
    this.rows = Math.ceil(h / this.cell) + 2;
    this.clear();
  }

  clear() {
    this.segs = [];
    this.grid = new Map();
  }

  get count() {
    return this.segs.length / 4;
  }

  key(cx, cy) {
    return cy * this.cols + cx;
  }

  add(x1, y1, x2, y2) {
    const idx = this.segs.length;
    this.segs.push(x1, y1, x2, y2);
    const c = this.cell;
    const cx0 = Math.floor(Math.min(x1, x2) / c) - 1;
    const cx1 = Math.floor(Math.max(x1, x2) / c) + 1;
    const cy0 = Math.floor(Math.min(y1, y2) / c) - 1;
    const cy1 = Math.floor(Math.max(y1, y2) / c) + 1;
    for (let cy = cy0; cy <= cy1; cy++) {
      for (let cx = cx0; cx <= cx1; cx++) {
        const k = this.key(cx, cy);
        let list = this.grid.get(k);
        if (!list) this.grid.set(k, (list = []));
        list.push(idx);
      }
    }
  }

  // Returns the fraction along p->q where it first crosses a wall, or -1.
  hit(px, py, qx, qy) {
    const list = this.grid.get(this.key(Math.floor(qx / this.cell), Math.floor(qy / this.cell)));
    if (!list) return -1;
    const s = this.segs;
    const rx = qx - px;
    const ry = qy - py;
    let best = -1;
    for (let n = 0; n < list.length; n++) {
      const i = list[n];
      const ax = s[i];
      const ay = s[i + 1];
      const sx = s[i + 2] - ax;
      const sy = s[i + 3] - ay;
      const den = rx * sy - ry * sx;
      if (den === 0) continue;
      const t = ((ax - px) * sy - (ay - py) * sx) / den;
      const u = ((ax - px) * ry - (ay - py) * rx) / den;
      if (t >= 0 && t <= 1 && u >= 0 && u <= 1 && (best < 0 || t < best)) best = t;
    }
    return best;
  }
}

export class Evolution {
  constructor({ points, step, nest, w, h }) {
    this.tx = new Float32Array(points.length / 2);
    this.ty = new Float32Array(points.length / 2);
    for (let i = 0; i < this.tx.length; i++) {
      this.tx[i] = points[i * 2];
      this.ty[i] = points[i * 2 + 1];
    }
    this.N = this.tx.length;
    this.step = step;
    this.tol = Math.max(1.5, step * 0.4); // "home" radius
    this.nest = nest;
    this.w = w;
    this.h = h;
    this.walls = new Walls(w, h);

    const N = this.N;
    this.best = new Float32Array(N * G);
    this.show = new Float32Array(N * G); // genome on screen this generation
    this.bestFit = new Float32Array(N);
    this.showDist = new Float32Array(N);
    this.sigma = new Float32Array(N);
    this.traj = new Float32Array(N * (LIFE + 1) * 2);
    this.deadAt = new Int16Array(N);
    this.child = new Float32Array(G);
    this.reset();
  }

  // Fresh random population: each dot aims at a random point on screen, with jitter.
  reset() {
    const { N, best, nest, w, h } = this;
    const r0 = reach(0);
    for (let i = 0; i < N; i++) {
      const ex = Math.random() * w;
      const ey = Math.random() * h * 0.92;
      const ax = (ex - nest.x) / r0;
      const ay = (ey - nest.y) / r0;
      const o = i * G;
      for (let t = 0; t < LIFE; t++) {
        best[o + t * 2] = ax + gauss() * 0.045;
        best[o + t * 2 + 1] = ay + gauss() * 0.045;
      }
      this.bestFit[i] = this.simulate(best, o, i, false);
      this.sigma[i] = 260;
    }
    this.show.set(best);
    this.record();
    this.gen = 1;
    this.genAtReset = 1;
    this.countReached();
  }

  // Run one genome. Returns distance to slot i's target (+ penalty if it hit a wall).
  // With rec=true the path is written into this.traj for drawing.
  simulate(g, o, i, rec) {
    let x = this.nest.x;
    let y = this.nest.y;
    let vx = 0;
    let vy = 0;
    const walls = this.walls.count > 0 ? this.walls : null;
    const tr = this.traj;
    const ro = i * (LIFE + 1) * 2;
    let dead = LIFE;
    if (rec) {
      tr[ro] = x;
      tr[ro + 1] = y;
    }
    for (let t = 0; t < LIFE; t++) {
      vx += g[o + t * 2];
      vy += g[o + t * 2 + 1];
      const sp = vx * vx + vy * vy;
      if (sp > MAX_V2) {
        const k = MAX_V / Math.sqrt(sp);
        vx *= k;
        vy *= k;
      }
      let nx = x + vx;
      let ny = y + vy;
      if (walls) {
        const u = walls.hit(x, y, nx, ny);
        if (u >= 0) {
          x += vx * u * 0.85;
          y += vy * u * 0.85;
          dead = t;
          if (rec) {
            for (let s = t + 1; s <= LIFE; s++) {
              tr[ro + s * 2] = x;
              tr[ro + s * 2 + 1] = y;
            }
          }
          break;
        }
      }
      x = nx;
      y = ny;
      if (rec) {
        tr[ro + (t + 1) * 2] = x;
        tr[ro + (t + 1) * 2 + 1] = y;
      }
    }
    const dist = Math.hypot(x - this.tx[i], y - this.ty[i]);
    if (rec) {
      this.deadAt[i] = dead;
      this.showDist[i] = dist;
    }
    return dist + (dead < LIFE ? WALL_PENALTY : 0);
  }

  // Breed one generation.
  stepGeneration() {
    const { N, best, show, bestFit, sigma, child: c } = this;
    const lock = this.tol * 0.5;

    for (let i = 0; i < N; i++) {
      const bo = i * G;
      if (bestFit[i] < lock) {
        // Already home: keep flying the winning route.
        show.set(best.subarray(bo, bo + G), bo);
        continue;
      }
      let bestChild = Infinity;
      for (let k = 0; k < LAMBDA; k++) {
        // Crossover: sometimes borrow the start of a fitter neighbour's route.
        const reachOut = 1 + ((Math.random() * Math.random() * 12) | 0);
        const j = Math.random() < 0.5 ? i - reachOut : i + reachOut;
        if (j >= 0 && j < N && bestFit[j] < bestFit[i] && Math.random() < 0.35) {
          const cut = ((LIFE * (0.5 + Math.random() * 0.5)) | 0) * 2;
          c.set(best.subarray(j * G, j * G + cut), 0);
          c.set(best.subarray(bo + cut, bo + G), cut);
        } else {
          c.set(best.subarray(bo, bo + G));
        }

        // Mutation 1: a steady push from a random step onward (bends the path).
        const t0 = (Math.random() * Math.random() * LIFE * 0.8) | 0;
        const s = (sigma[i] * Math.exp(gauss() * 0.5)) / reach(t0);
        const dx = gauss() * s;
        const dy = gauss() * s;
        for (let t = t0; t < LIFE; t++) {
          c[t * 2] += dx;
          c[t * 2 + 1] += dy;
        }
        // Mutation 2: a detour. Push sideways, then push back, so the middle of
        // the route moves while the end stays roughly put. Finds ways round walls.
        if (bestFit[i] > WALL_PENALTY * 0.5 && Math.random() < 0.6) {
          const a = (Math.random() * LIFE * 0.5) | 0;
          const len = 6 + ((Math.random() * (LIFE - a) * 0.5) | 0);
          const m = (gauss() * sigma[i] * 0.6) / (len * len);
          const ang = Math.random() * Math.PI * 2;
          const bx = Math.cos(ang) * m;
          const by = Math.sin(ang) * m;
          for (let t = a; t < Math.min(LIFE, a + len * 2); t++) {
            const sgn = t < a + len ? 1 : -1;
            c[t * 2] += bx * sgn;
            c[t * 2 + 1] += by * sgn;
          }
        }
        // Mutation 3: a little local wobble.
        if (Math.random() < 0.5) {
          const a = (Math.random() * (LIFE - 8)) | 0;
          const amp = (sigma[i] / reach(a)) * 0.6;
          for (let t = a; t < a + 8; t++) {
            c[t * 2] += gauss() * amp;
            c[t * 2 + 1] += gauss() * amp;
          }
        }

        const f = this.simulate(c, 0, i, false);
        if (f < bestChild) {
          bestChild = f;
          show.set(c, bo);
        }
      }

      if (bestChild < bestFit[i]) {
        best.set(show.subarray(bo, bo + G), bo);
        bestFit[i] = bestChild;
      }
      // Mutation size shrinks as the lineage closes in on its target.
      sigma[i] = Math.max(0.3, Math.min(500, bestFit[i] * 0.55));
    }

    this.record();
    this.gen += 1;
    this.countReached();
  }

  record() {
    for (let i = 0; i < this.N; i++) this.simulate(this.show, i * G, i, true);
  }

  countReached() {
    let n = 0;
    for (let i = 0; i < this.N; i++) if (this.bestFit[i] < this.tol) n++;
    this.reached = n;
    return n;
  }

  get converged() {
    return this.reached >= this.N * 0.97 || this.gen - this.genAtReset > 160;
  }

  addWall(x1, y1, x2, y2) {
    this.walls.add(x1, y1, x2, y2);
  }

  clearWalls() {
    this.walls.clear();
    this.reevaluate();
  }

  // Walls changed: re-score every lineage's best route against the new world.
  reevaluate() {
    for (let i = 0; i < this.N; i++) {
      this.bestFit[i] = this.simulate(this.best, i * G, i, false);
      this.sigma[i] = Math.max(0.3, Math.min(500, this.bestFit[i] * 0.55));
    }
    this.genAtReset = this.gen;
    this.countReached();
  }

  // Where slot i's on-screen dot ends up.
  endX(i) {
    return this.traj[i * (LIFE + 1) * 2 + LIFE * 2];
  }
  endY(i) {
    return this.traj[i * (LIFE + 1) * 2 + LIFE * 2 + 1];
  }
}
