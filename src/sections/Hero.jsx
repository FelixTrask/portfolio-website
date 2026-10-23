import { useState } from 'react';
import Draggable from '../components/Draggable';
import Sky from '../components/Sky';
import { PROJECTS } from '../data';
import { asset, scrollToId } from '../lib/util';

// The pile of real captures on the right. Positions are percentages of the pile box.
const PILE = [
  { id: 'clearchat', caption: 'clearchat', style: { left: '0%', top: '6%', width: '62%' }, rotate: -5 },
  { id: 'multiplier', caption: 'multiplier, on silicon', style: { right: '2%', top: '0%', width: '40%' }, rotate: 6 },
  { id: 'future-coders', caption: 'future coders camp', style: { left: '22%', top: '46%', width: '54%' }, rotate: 3 },
  { id: 'diminished', caption: 'diminished', style: { right: '0%', top: '52%', width: '38%' }, rotate: -7 },
  {
    id: 'about',
    caption: 'me, sort of',
    style: { left: '2%', top: '58%', width: '24%' },
    rotate: 8,
    image: { src: 'img/avatar-dinghy.png', alt: 'Line drawing of a sailing dinghy, my GitHub avatar' },
  },
];

export default function Hero({ booted }) {
  // Whatever you touch last goes on top of the pile.
  const [order, setOrder] = useState(PILE.map((p) => p.id));
  const lift = (id) => setOrder((o) => [...o.filter((x) => x !== id), id]);

  return (
    <section id="home" className={`hero ${booted ? 'is-in' : ''}`}>
      <Sky />

      <div className="hero__inner">
        <div className="hero__copy">
          <h1 className="wordmark">
            <span>felix</span>
            <span>trask</span>
          </h1>
          <p className="hero__lede">
            I like to <mark>make</mark> cool things.
          </p>
          <p className="hero__sub">
            <span>
              High school student in Northern Virginia, building AR prototypes, AI apps, evolutionary algorithms and
              tiny chips. Drag the pile, pop a bubble.
            </span>
          </p>
          <div className="hero__ctas">
            <button type="button" className="btn btn--lime" onClick={() => scrollToId('projects')}>
              See my work
            </button>
            <button type="button" className="btn btn--chrome" onClick={() => scrollToId('contact')}>
              Get in touch
            </button>
          </div>
        </div>

        <div className="pile" aria-label="Pile of project screenshots">
          {PILE.map((p) => {
            const project = PROJECTS.find((x) => x.id === p.id);
            const image = p.image ?? project.image;
            const target = project ? `project-${p.id}` : p.id;
            return (
              <Draggable
                key={p.id}
                className="pile__item"
                style={{ ...p.style, zIndex: order.indexOf(p.id) + 1 }}
                rotate={p.rotate}
                label={`${p.caption} — open`}
                onLift={() => lift(p.id)}
                onOpen={() => scrollToId(target)}
              >
                <img
                  src={asset(image.src)}
                  alt={image.alt}
                  className={image.pixel ? 'is-pixel' : ''}
                  draggable="false"
                />
                <span className="pile__caption">{p.caption}</span>
              </Draggable>
            );
          })}
        </div>
      </div>

      <svg className="hills" viewBox="0 0 1440 260" preserveAspectRatio="none" aria-hidden="true">
        <defs>
          <linearGradient id="hill-back" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: 'var(--hill-back-1)' }} />
            <stop offset="1" style={{ stopColor: 'var(--hill-back-2)' }} />
          </linearGradient>
          <linearGradient id="hill-front" x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" style={{ stopColor: 'var(--hill-front-1)' }} />
            <stop offset="1" style={{ stopColor: 'var(--hill-front-2)' }} />
          </linearGradient>
        </defs>
        <path d="M0 150 C 240 60, 420 70, 640 130 S 1080 40, 1440 110 V260 H0Z" fill="url(#hill-back)" />
        <path d="M0 200 C 300 120, 560 140, 820 190 S 1240 120, 1440 170 V260 H0Z" fill="url(#hill-front)" />
      </svg>
    </section>
  );
}
