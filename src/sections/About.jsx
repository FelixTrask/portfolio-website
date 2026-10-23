import { BIO, HOBBIES, TOOLBOX } from '../data';
import { asset } from '../lib/util';

export default function About() {
  return (
    <section id="about" className="section">
      <div className="about">
        <div className="about__text">
          <h2 className="section__title">Meet a maker who can’t stop tinkering</h2>
          {BIO.map((p) => (
            <p key={p.slice(0, 20)} className="about__bio">
              {p}
            </p>
          ))}

          <h3 className="about__sub">Off the keyboard</h3>
          <ul className="hobbies">
            {HOBBIES.map((h) => (
              <li key={h.title}>
                <strong>{h.title}</strong>
                <span>{h.note}</span>
              </li>
            ))}
          </ul>
        </div>

        {/* TODO(felix): swap in a real photo of you. The dinghy from your GitHub avatar stands in for now. */}
        <figure className="about__photo">
          <img src={asset('img/avatar-dinghy.png')} alt="Line drawing of a sailing dinghy" width="460" height="460" />
        </figure>
      </div>

      <h3 className="about__sub about__sub--wide">Tools I reach for</h3>
      <dl className="toolbox">
        {TOOLBOX.map((g) => (
          <div key={g.group}>
            <dt>{g.group}</dt>
            <dd>{g.items.join(', ')}</dd>
          </div>
        ))}
      </dl>
    </section>
  );
}
