import { PROJECTS } from '../data';
import { asset, timeAgo } from '../lib/util';

function Meta({ project, live }) {
  const parts = [project.tags.join(' · ')];
  if (live) {
    parts.push(`updated ${timeAgo(live.pushedAt)}`);
    if (live.stars > 0) parts.push(`${live.stars} ${live.stars === 1 ? 'star' : 'stars'}`);
  }
  return <p className="project__meta">{parts.join(' — ')}</p>;
}

function Links({ project }) {
  return (
    <p className="project__links">
      <a href={`https://github.com/${project.repo}`} target="_blank" rel="noreferrer">
        Read the code →
      </a>
      {project.live && (
        <a href={project.live.href} target="_blank" rel="noreferrer">
          {project.live.label} →
        </a>
      )}
    </p>
  );
}

export default function Projects({ github }) {
  const { data } = github;
  const byName = Object.fromEntries((data?.repos ?? []).map((r) => [r.fullName.toLowerCase(), r]));
  const live = (p) => (p.repo ? byName[p.repo.toLowerCase()] : null);
  const featured = PROJECTS.filter((p) => p.image);
  const more = PROJECTS.filter((p) => !p.image);

  return (
    <section id="projects" className="section">
      <header className="section__head">
        <h2 className="section__title">Open {PROJECTS.length} projects, from museum tech to real silicon</h2>
      </header>

      <div className="projects">
        {featured.map((p, i) => (
          <article key={p.id} id={`project-${p.id}`} className={`project ${i % 2 ? 'project--flip' : ''}`}>
            <a
              className="project__shot"
              href={p.live?.href ?? `https://github.com/${p.repo}`}
              target="_blank"
              rel="noreferrer"
              tabIndex={-1}
            >
              <img
                src={asset(p.image.src)}
                alt={p.image.alt}
                loading="lazy"
                className={p.image.pixel ? 'is-pixel' : ''}
              />
            </a>
            <div className="project__body">
              <h3>{p.title}</h3>
              <p>{p.desc}</p>
              <Meta project={p} live={live(p)} />
              <Links project={p} />
            </div>
          </article>
        ))}
      </div>

      <h3 className="more__title">More projects</h3>
      <ul className="more__list">
        {more.map((p) => (
          <li key={p.id} id={`project-${p.id}`}>
            <h4>
              {p.repo ? (
                <a href={`https://github.com/${p.repo}`} target="_blank" rel="noreferrer">
                  {p.title}
                </a>
              ) : (
                p.title
              )}
            </h4>
            <p>{p.desc}</p>
            <Meta project={p} live={live(p)} />
          </li>
        ))}
      </ul>
    </section>
  );
}
