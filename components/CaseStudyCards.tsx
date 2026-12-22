import Link from "next/link";
import "./case-studies.css";
import { FEATURED_PROJECTS, OVERVIEW_PROJECTS, type Project } from "@/lib/case-projects";

/** One project: the whole card opens its page, the small link opens the client's site. */
function ProjectCard({ project }: { project: Project }) {
  return (
    <article className="cs-card rv">
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={project.cover} alt={project.alt} width={960} height={540} loading="lazy" decoding="async" />
      <div>
        <h3>
          <Link href={project.href}>{project.name}</Link>
        </h3>
        <p className="cs-kind">{project.category}</p>
        <p>{project.summary}</p>
        <a className="cs-site" href={project.website} target="_blank" rel="noopener">
          Visit website <span aria-hidden="true">↗</span>
        </a>
      </div>
    </article>
  );
}

export function CaseStudyCards() {
  return (
    <>
      <div className="cs-features">
        {FEATURED_PROJECTS.map((project, i) => {
          const [main, ...rest] = project.highlights;
          return (
            <article className="cs-feature rv" key={project.href}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={project.photo.src}
                alt={project.photo.alt}
                width={960}
                height={540}
                loading={i ? "lazy" : "eager"}
              />
              <div className="cs-feature-body">
                <h2>
                  <Link href={project.href}>{project.name}</Link>
                </h2>
                <p className="cs-kind">{project.category}</p>
                <p>{project.summary}</p>
                <dl>
                  {[main, ...rest].map((h) => (
                    <div key={h.label}>
                      <dt>{h.label}</dt>
                      <dd>{h.value}</dd>
                    </div>
                  ))}
                </dl>
                <div className="cs-actions">
                  <span className="btn btn-dark" aria-hidden="true">
                    Read the case study <span className="arr">→</span>
                  </span>
                  <a className="cs-site" href={project.website} target="_blank" rel="noopener">
                    Visit website <span aria-hidden="true">↗</span>
                  </a>
                </div>
              </div>
            </article>
          );
        })}
      </div>
      <div className="cs-more-head rv">
        <h2>More websites</h2>
        <p>Short overviews of how other businesses present their offer online.</p>
      </div>
      <div className="cs-cards">
        {OVERVIEW_PROJECTS.map((project) => (
          <ProjectCard project={project} key={project.href} />
        ))}
      </div>
    </>
  );
}

/** Three other projects at the end of a case study, full case studies first. */
export function MoreCaseStudies({ current }: { current: string }) {
  const others = [...FEATURED_PROJECTS, ...OVERVIEW_PROJECTS].filter((p) => p.href !== current).slice(0, 3);
  return (
    <section className="sec cs-white">
      <div className="wrap">
        <div className="cs-row-head rv">
          <h2>More case studies</h2>
          <Link className="btn btn-ghost" href="/case-studies">
            See all <span className="arr">→</span>
          </Link>
        </div>
        <div className="cs-cards three">
          {others.map((project) => (
            <ProjectCard project={project} key={project.href} />
          ))}
        </div>
      </div>
    </section>
  );
}
