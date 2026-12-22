import Link from "next/link";
import type { ReactNode } from "react";
import "./case-studies.css";
import { MoreCaseStudies } from "./CaseStudyCards";
import { JsonLd } from "./JsonLd";
import { SITE_URL } from "@/lib/site";

type Image = { src: string; alt: string };

type HeroProps = {
  name: string;
  title: string;
  summary: string;
  website: string;
  image: Image;
  /** Short facts under the hero: location, work done, period. */
  facts: { label: string; value: string }[];
  /** Page path. When set, BreadcrumbList structured data matching the visible breadcrumb is added. */
  path?: string;
};

export function CaseStudyHero({ name, title, summary, website, image, facts, path }: HeroProps) {
  return (
    <header className="cs-hero">
      {path && (
        <JsonLd
          data={{
            "@context": "https://schema.org",
            "@type": "BreadcrumbList",
            itemListElement: [
              { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
              { "@type": "ListItem", position: 2, name: "Case Studies", item: `${SITE_URL}/case-studies` },
              { "@type": "ListItem", position: 3, name, item: `${SITE_URL}${path}` },
            ],
          }}
        />
      )}
      <div className="wrap">
        <nav aria-label="Breadcrumb">
          <ol className="crumbs">
            <li><Link href="/">Home</Link></li>
            <li><Link href="/case-studies">Case Studies</Link></li>
            <li aria-current="page">{name}</li>
          </ol>
        </nav>
        <div className="cs-hero-grid">
          <div>
            <h1>{title}</h1>
            <p className="lead">{summary}</p>
            <a className="btn btn-dark" href={website} target="_blank" rel="noopener">
              Visit website <span aria-hidden="true">↗</span>
            </a>
          </div>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={image.src} alt={image.alt} width={960} height={540} fetchPriority="high" />
        </div>
        <dl className="cs-facts">
          {facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </header>
  );
}

/** Measured results. The first number is shown largest. */
export function CaseStudyResults({ source, highlights }: {
  source: string;
  highlights: readonly { label: string; value: string; note?: string }[];
}) {
  return (
    <section className="cs-results" aria-labelledby="case-results">
      <div className="wrap">
        <div className="cs-results-panel rv">
          <h2 id="case-results">Results at a glance</h2>
          <dl>
            {highlights.map(({ label, value, note }) => (
              <div key={label}>
                <dt>{label}</dt>
                <dd>
                  <strong>{value}</strong>
                  {note && <small>{note}</small>}
                </dd>
              </div>
            ))}
          </dl>
          <p>Source: {source}</p>
        </div>
      </div>
    </section>
  );
}

/** The client's homepage in a plain browser frame. */
export function CaseStudySite({ website, image }: { website: string; image: Image }) {
  const host = new URL(website).hostname.replace(/^www\./, "");
  return (
    <figure className="cs-browser">
      <figcaption>
        <a href={website} target="_blank" rel="noopener">
          {host} <span aria-hidden="true">↗</span>
        </a>
      </figcaption>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img src={image.src} alt={image.alt} width={960} height={540} loading="lazy" decoding="async" />
    </figure>
  );
}

/** Article text beside something that stays in view, such as the client's website. */
export function CaseStudyArticle({ aside, children }: { aside: ReactNode; children: ReactNode }) {
  return (
    <section className="sec cs-white">
      <div className="wrap cs-article">
        <aside>{aside}</aside>
        <article className="prose">{children}</article>
      </div>
    </section>
  );
}

export function CaseStudySections({ current, quote }: {
  /** Path of this page, left out of the list of other case studies. */
  current: string;
  quote?: { text: string; name: string; role: string };
}) {
  return (
    <>
      {quote && (
        <section className="sec tight">
          <div className="wrap">
            <blockquote className="quote">
              <p>{quote.text}</p>
              <cite>{quote.name}, {quote.role}</cite>
            </blockquote>
          </div>
        </section>
      )}
      <MoreCaseStudies current={current} />
      <section className="sec tight" aria-labelledby="case-audit">
        <div className="wrap">
          <div className="band">
            <h2 id="case-audit">Get a Free SEO Audit</h2>
            <p>Find out which changes could help more customers find your business in search.</p>
            <div className="cta-row">
              <Link className="btn btn-hire" href="/?book">Get a Free SEO Audit <span aria-hidden="true">→</span></Link>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
