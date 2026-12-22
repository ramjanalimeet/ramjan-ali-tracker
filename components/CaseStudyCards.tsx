import Link from "next/link";
import "./case-studies.css";
import { PROJECTS, type Project } from "@/lib/case-projects";

export function ProjectCard({ project, heading: Heading }: { project: Project; heading: "h2" | "h3" }) {
  return (
    <article className="case-result-card rv">
      <Link className="case-result-image" href={project.href} aria-label={`${project.detailLabel}: ${project.name}`}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={project.cover} alt={project.alt} width={960} height={540} />
        <span className="case-result-category">{project.category}</span>
        <span className="case-result-arrow" aria-hidden="true">↗</span>
      </Link>
      <div className="case-result-body">
        <Heading>{project.name}</Heading>
        <p>{project.summary}</p>
        {project.highlights.length > 0 && (
          <ul className="case-result-metrics">
            {project.highlights.map(({ label, value }) => (
              <li key={label}><b>{value}</b><span>{label}</span></li>
            ))}
          </ul>
        )}
        <div className="case-result-actions">
          <Link className="btn btn-ghost btn-sm" href={project.website} target="_blank" rel="noopener">View website</Link>
          <Link className="btn btn-dark btn-sm" href={project.href}>{project.detailLabel} <span aria-hidden="true">→</span></Link>
        </div>
      </div>
    </article>
  );
}

export function CaseStudyCards() {
  return (
    <div className="case-results-grid">
      {PROJECTS.map((project) => (
        <ProjectCard project={project} heading="h2" key={project.href} />
      ))}
    </div>
  );
}

/** Three other projects at the end of a case study, full case studies first. */
export function MoreCaseStudies({ current }: { current: string }) {
  const others = PROJECTS.filter((p) => p.href !== current).slice(0, 3);
  return (
    <section className="sec alt">
      <div className="wrap">
        <div className="cs-row-head rv">
          <h2>More case studies</h2>
          <Link className="btn btn-ghost" href="/case-studies">
            See all <span className="arr">→</span>
          </Link>
        </div>
        <div className="case-results-grid">
          {others.map((project) => (
            <ProjectCard project={project} heading="h3" key={project.href} />
          ))}
        </div>
      </div>
    </section>
  );
}
