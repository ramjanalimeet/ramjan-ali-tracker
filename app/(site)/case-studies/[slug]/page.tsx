import { CASE_OVERVIEWS, caseOverviewCover, caseOverviewPath, getCaseOverview } from "@/lib/case-overviews";
import type { Metadata } from "next";
import Link from "next/link";
import {
  CaseStudyArticle,
  CaseStudyHero,
  CaseStudyResults,
  CaseStudySections,
  CaseStudySite,
} from "@/components/CaseStudySections";
import { notFound } from "next/navigation";
import { AiVisibilityCharts, MapGridCompare, SearchConsoleCharts } from "@/components/charts/CaseCharts";
import { CtaBand } from "@/components/CtaBand";
import { JsonLd } from "@/components/JsonLd";
import { FEATURED_PROJECTS, overviewImage } from "@/lib/case-projects";
import { ALL_CASES, getCase, monthLabel } from "@/lib/case-studies";
import { INDEX_CASE_OVERVIEWS } from "@/lib/index-policy";
import { type Playbook, serviceOf } from "@/lib/playbooks";
import { SITE_URL, pageMeta } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return [...ALL_CASES, ...CASE_OVERVIEWS].map((c) => ({ slug: c.slug }));
}

type Props = { params: Promise<{ slug: string }> };

/** Fits a description inside the ~160 characters Google shows, cutting at a word boundary. */
function clipDescription(text: string, max = 158) {
  if (text.length <= max) return text;
  return `${text.slice(0, max - 1).replace(/\s+\S*$/, "").replace(/[,;:.\s]+$/, "")}…`;
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const slug = (await params).slug;
  const c = getCase(slug);
  if (!c) {
    const overview = getCaseOverview(slug);
    if (!overview) return {};
    return pageMeta({
      title: `${overview.name} Website Case Study | Ramjan Ali Akash`,
      description: clipDescription(
        `${overview.summary} See the website build, key pages and what it was designed to do, by Ramjan Ali Akash.`,
      ),
      path: caseOverviewPath(slug),
      noindex: !INDEX_CASE_OVERVIEWS,
      image: { url: caseOverviewCover(slug), width: 960, height: 540, alt: overview.alt },
    });
  }
  return pageMeta({
    title: `${c.title} | Local SEO Case Study`.length <= 60 ? `${c.title} | Local SEO Case Study` : c.title,
    description: clipDescription(c.summary),
    path: `/case-studies/${c.slug}`,
    type: "article",
    image: { url: c.image, width: 1280, height: 720, alt: c.imageAlt },
  });
}

function PlaybookCaseStudyPage({ p }: { p: Playbook }) {
  const service = serviceOf(p.service);
  const url = `${SITE_URL}/case-studies/${p.id}`;
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: `${p.trade} SEO Case Study: 90-Day Plan`,
        description: p.summary,
        inLanguage: "en",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        primaryImageOfPage: { "@id": `${url}#primaryimage` },
        mainEntity: { "@id": `${url}#article` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Case Studies", item: `${SITE_URL}/case-studies` },
          { "@type": "ListItem", position: 3, name: `${p.trade} SEO case study`, item: url },
        ],
      },
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: `${p.trade} SEO Case Study: 90-Day Plan`,
        description: p.summary,
        inLanguage: "en",
        mainEntityOfPage: { "@id": `${url}#webpage` },
        image: {
          "@type": "ImageObject",
          "@id": `${url}#primaryimage`,
          url: `${SITE_URL}${p.image}`,
          contentUrl: `${SITE_URL}${p.image}`,
          width: 640,
          height: 360,
          caption: p.imageAlt,
        },
        url,
        datePublished: "2026-11-21",
        dateModified: "2026-11-21",
        author: { "@id": `${SITE_URL}/#person` },
        creator: { "@id": `${SITE_URL}/#person` },
        publisher: { "@id": `${SITE_URL}/#business` },
        about: [p.trade, service.name, "Home service SEO"],
      },
    ],
  };

  return (
    <>
      <JsonLd data={schema} />
      <section className="case-detail-hero">
        <div className="wrap">
          <nav aria-label="Breadcrumb">
            <ol className="crumbs">
              <li><Link href="/">Home</Link></li>
              <li><Link href="/case-studies">Case Studies</Link></li>
              <li aria-current="page">{p.trade}</li>
            </ol>
          </nav>
          <div className="case-detail-grid">
            <div>
              <span className="eyebrow">90-day {p.trade} SEO case study · {service.name}</span>
              <h1>{p.title}</h1>
              <p className="lead">{p.summary}</p>
              <div className="case-detail-actions">
                <Link className="btn btn-dark" href={p.website ?? `/industries/${p.tradeSlug}`} target={p.website ? "_blank" : undefined} rel={p.website ? "noopener" : undefined}>
                  {p.website ? "Visit client website" : `Explore ${p.trade} SEO`} <span className="arr">→</span>
                </Link>
                <Link className="btn btn-accent" href="/contact">Get a free quote <span className="arr">→</span></Link>
              </div>
            </div>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="case-detail-cover" src={p.image} alt={p.imageAlt} width={640} height={360} />
          </div>
        </div>
      </section>

      <section className="sec tight">
        <div className="wrap">
          <p className="case-context"><b>About this case study.</b> This is a practical 90-day playbook based on a common {p.trade.toLowerCase()} business starting point. It shows the strategy and measurement framework without claiming results for a named client.</p>
          <div className="case-plan-grid">
            <article className="case-plan-card">
              <span className="ic" aria-hidden="true">01</span>
              <h2>The starting point</h2>
              <ul className="ticks">{p.start.map((item) => <li key={item}>{item}</li>)}</ul>
            </article>
            <article className="case-plan-card featured">
              <span className="ic" aria-hidden="true">02</span>
              <h2>The first 90 days</h2>
              <ul className="ticks">{p.first90.map((item) => <li key={item}>{item}</li>)}</ul>
            </article>
            <article className="case-plan-card">
              <span className="ic" aria-hidden="true">03</span>
              <h2>What gets measured</h2>
              <ul className="ticks">{p.measured.map((item) => <li key={item}>{item}</li>)}</ul>
            </article>
          </div>
        </div>
      </section>

      <section className="sec alt">
        <div className="wrap split">
          <div className="body rv">
            <span className="eyebrow">Why this plan</span>
            <h2>A focused roadmap for a {p.trade.toLowerCase()} business.</h2>
            <p>The sequence starts with the issues most likely to block visibility, then builds the pages, profile signals and proof customers need before they contact the business.</p>
            <p>Progress is reviewed using the same measures throughout the 90 days, so rankings can be connected to calls, forms and the services the business wants to sell.</p>
          </div>
          <aside className="panel rv">
            <h3>Explore the related pages</h3>
            <div className="case-related-links">
              <Link href={`/industries/${p.tradeSlug}`}>{p.trade} SEO services →</Link>
              <Link href={service.href}>{service.name} →</Link>
              <Link href="/contact">Get a free quote →</Link>
              <Link href="/case-studies">All case studies →</Link>
            </div>
          </aside>
        </div>
      </section>

      <CtaBand title={`Want this ${p.trade.toLowerCase()} SEO playbook for your business?`} />
    </>
  );
}

export default async function CaseStudyPage({ params }: Props) {
  const slug = (await params).slug;
  const c = getCase(slug);
  if (!c) {
    const overview = getCaseOverview(slug);
    if (!overview) notFound();

    return (
      <>
        <CaseStudyHero
          name={overview.name}
          path={caseOverviewPath(slug)}
          title={overview.name}
          summary={overview.summary}
          website={overview.website}
          image={overviewImage(slug, overview.alt)}
          facts={[
            { label: "Type of business", value: overview.category },
            { label: "About this page", value: "Public website review" },
          ]}
        />
        <section className="sec cs-white">
          <div className="wrap cs-impact">
            <h2>What the website does well, and what to add</h2>
            <div className="cs-impact-grid">
              {overview.sections.map(({ title, text }) => (
                <div key={title}>
                  <h3>{title}</h3>
                  <p>{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
        <CaseStudySections current={caseOverviewPath(slug)} />
      </>
    );
  }
  const url = `${SITE_URL}/case-studies/${c.slug}`;
  const site = FEATURED_PROJECTS.find((p) => p.href === `/case-studies/${c.slug}`);
  const period = `${monthLabel(c.period.start, true)} to ${monthLabel(c.period.end, true)}`;

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: c.title,
        description: c.summary,
        inLanguage: "en",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        primaryImageOfPage: { "@id": `${url}#primaryimage` },
        mainEntity: { "@id": `${url}#article` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Case Studies", item: `${SITE_URL}/case-studies` },
          { "@type": "ListItem", position: 3, name: c.title, item: url },
        ],
      },
      {
        "@type": "Article",
        "@id": `${url}#article`,
        headline: c.title,
        description: c.summary,
        url,
        inLanguage: "en",
        mainEntityOfPage: { "@id": `${url}#webpage` },
        datePublished: c.published,
        dateModified: c.published,
        author: { "@id": `${SITE_URL}/#person` },
        creator: { "@id": `${SITE_URL}/#person` },
        publisher: { "@id": `${SITE_URL}/#business` },
        image: {
          "@type": "ImageObject",
          "@id": `${url}#primaryimage`,
          url: `${SITE_URL}${c.image}`,
          contentUrl: `${SITE_URL}${c.image}`,
          width: 1280,
          height: 720,
          caption: c.imageAlt,
        },
        about: [c.trade, ...c.services.map((service) => serviceOf(service).name), c.location],
      },
    ],
  };

  return (
    <>
      <JsonLd data={schema} />
      <CaseStudyHero
        name={c.client}
        title={c.title}
        summary={c.summary}
        website={c.website}
        image={site?.photo ?? { src: c.image, alt: c.imageAlt }}
        facts={[
          { label: "Client", value: c.client },
          { label: "Location", value: c.location },
          { label: "Work", value: c.services.map((service) => serviceOf(service).name).join(", ") },
          { label: "Period", value: period },
        ]}
      />
      <CaseStudyResults
        source={`Google Search Console and supplied AI visibility checks · ${period}`}
        highlights={c.highlights.map(({ label, after, note }) => ({ label, value: after, note }))}
      />
      <section className="sec cs-white">
        <div className="wrap">
          <div className="cs-split rv">
            <h2>The challenge</h2>
            <ul className="cs-lines">{c.challenge.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
          <div className="cs-split rv">
            <div>
              <h2>What changed</h2>
              <CaseStudySite
                website={c.website}
                image={site ? { src: site.cover, alt: site.alt } : { src: c.image, alt: c.imageAlt }}
              />
            </div>
            <ul className="cs-lines done">{c.work.map((item) => <li key={item}>{item}</li>)}</ul>
          </div>
        </div>
      </section>
      <section className="sec">
        <div className="wrap cs-impact rv">
          <h2>What the results tell us</h2>
          <div className="cs-impact-grid">
            {c.businessImpact.map(({ title, text }) => (
              <div key={title}>
                <h3>{title}</h3>
                <p>{text}</p>
              </div>
            ))}
          </div>
          {c.locationPage && (
            <p className="cs-market">
              Run a business in the same market? See <Link href={c.locationPage.href}>{c.locationPage.label}</Link>.
            </p>
          )}
        </div>
      </section>

      {c.searchConsole && (
        <section className="sec">
          <div className="wrap">
            <div className="sec-head rv">
              <div>
                <span className="eyebrow">Google Search Console</span>
                <h2>Clicks and impressions from Google.</h2>
              </div>
              <p>Monthly totals exported from the client&apos;s Search Console property.</p>
            </div>
            <SearchConsoleCharts data={c.searchConsole} />
          </div>
        </section>
      )}

      {c.mapGrid && (
        <section className="sec alt">
          <div className="wrap">
            <div className="sec-head rv">
              <div>
                <span className="eyebrow">Map rankings</span>
                <h2>&quot;{c.mapGrid.keyword}&quot; across the service area.</h2>
              </div>
              <p>The same grid of points and the same keyword, scanned before and after. Each number is the rank.</p>
            </div>
            <MapGridCompare data={c.mapGrid} />
          </div>
        </section>
      )}

      {c.ai && (
        <section className="sec">
          <div className="wrap">
            <div className="sec-head rv">
              <div>
                <span className="eyebrow">AI visibility</span>
                <h2>Named in AI answers.</h2>
              </div>
              <p>
                The same {c.ai.questions} customer questions asked every month in Google AI Overviews, ChatGPT, Gemini
                and Perplexity.
              </p>
            </div>
            <AiVisibilityCharts data={c.ai} />
          </div>
        </section>
      )}

      <CaseStudySections current={`/case-studies/${c.slug}`} quote={c.quote} />
    </>
  );
}
