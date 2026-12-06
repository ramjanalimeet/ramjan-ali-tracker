import { WEBSITE_DESIGN } from "@/lib/services";
import Link from "next/link";
import { Testimonials } from "@/components/Testimonials";
import { CtaBand } from "@/components/CtaBand";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { PricingSection } from "@/components/PricingPlans";
import { AI_PLAN, COMPARE, type CompareCell, PLANS, fromPrice, usd } from "@/lib/pricing";
import { type FaqItem, SITE_URL, faqSchema, pageMeta } from "@/lib/site";
import { MainCta } from "@/components/MainCta";
import styles from "./pricing.module.css";

const TITLE = "Pricing | Local SEO & AI Search Visibility | Ramjan Ali Akash";
const DESCRIPTION = `All-in-one monthly pricing for local businesses. Local SEO from ${usd(fromPrice())}/month, with GEO & AI Visibility included from ${usd(AI_PLAN.price)}/month.`;

export const metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: "/pricing" });

const FAQ: FaqItem[] = [
  {
    q: "Are there setup fees?",
    a: "No. You pay the monthly price and nothing else. The first month covers the audit, plan and foundation fixes.",
  },
  {
    q: "Is there a long-term contract?",
    a: "No. Every plan is month to month and can be paused or cancelled with a week of notice.",
  },
  {
    q: "Which plan is right for me?",
    a: "It depends on your market, competition and how many services and towns you want to rank for. The free audit shows where you stand, and I will recommend a plan in writing before anything starts.",
  },
  {
    q: "Why is GEO & AI Visibility part of the plans instead of sold separately?",
    a: "AI tools like ChatGPT, Gemini and Google's AI Overviews build their answers from the same profile, reviews, listings and pages that Local SEO works on. Doing both together is faster and cheaper, so Growth includes a medium level of GEO & AI work and Pro includes the full version.",
  },
  {
    q: "Can I change plans later?",
    a: "Yes. You can move up or down at the start of any month.",
  },
  {
    q: "Do you charge for ads or tools on top?",
    a: "No. Tracking and reporting tools are included. Ad spend is not part of these plans because I do not run ads.",
  },
];

const EVERY_PLAN = [
  { t: "Free audit first", d: "You see where you stand and which plan fits, in writing, before you pay anything." },
  { t: "No setup fees", d: "The first month covers the audit, the plan and the foundation fixes." },
  { t: "You own everything", d: "Your profile, website, Search Console and Analytics stay in your name." },
  { t: "Month to month", d: "Change plans at the start of any month, or pause or cancel with a week of notice." },
];

function Cell({ v }: { v: CompareCell }) {
  if (v === true) return <span className="cmp-yes" role="img" aria-label="Included" />;
  if (v === false) return <span className="cmp-no" role="img" aria-label="Not included" />;
  return <>{v}</>;
}

const SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${SITE_URL}/pricing#webpage`,
      url: `${SITE_URL}/pricing`,
      name: TITLE,
      description: DESCRIPTION,
      inLanguage: "en",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@id": `${SITE_URL}/#business` },
      mainEntity: { "@id": `${SITE_URL}/pricing#service` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Pricing", item: `${SITE_URL}/pricing` },
      ],
    },
    {
      "@type": "Service",
      "@id": `${SITE_URL}/pricing#service`,
      name: "Local SEO & GEO / AI Visibility",
      description: DESCRIPTION,
      url: `${SITE_URL}/pricing`,
      provider: { "@id": `${SITE_URL}/#business` },
      offers: PLANS.map((p) => ({
        "@type": "Offer",
        url: `${SITE_URL}/pricing`,
        name: p.name,
        price: p.price,
        priceCurrency: "USD",
        seller: { "@id": `${SITE_URL}/#business` },
        priceSpecification: {
          "@type": "UnitPriceSpecification",
          price: p.price,
          priceCurrency: "USD",
          unitText: "MONTH",
        },
      })),
    },
    faqSchema(FAQ),
  ],
};

export default function PricingPage() {
  return (
    <>
      <JsonLd data={SCHEMA} />
      <section className="phero">
        <div className="wrap">
          <nav aria-label="Breadcrumb">
            <ol className="crumbs">
              <li>
                <Link href="/">Home</Link>
              </li>
              <li aria-current="page">Pricing</li>
            </ol>
          </nav>
          <div className="phero-grid">
            <div>
              <span className="eyebrow">Pricing</span>
              <h1>
                Simple, <span className="hl">monthly</span> pricing.
              </h1>
              <p className="lead">
                One all-in-one plan with Local SEO and GEO &amp; AI Visibility together. Fixed monthly prices, no setup
                fees and no long-term contracts. Every plan starts with a free audit, so you know exactly what you are
                paying for.
              </p>
              <div className="cta-row">
                <MainCta />
              </div>
              <ul className="price-trust" aria-label="Every plan includes">
                <li>No setup fees</li>
                <li>Month to month</li>
                <li>Free audit first</li>
              </ul>
            </div>
            <aside className="facts">
              <h2>At a glance</h2>
              <ul>
                <li>
                  <b>Starter</b>
                  <span>{usd(PLANS[0].price)}/month · Local SEO</span>
                </li>
                <li>
                  <b>Growth</b>
                  <span>{usd(PLANS[1].price)}/month · Local SEO + GEO &amp; AI (medium)</span>
                </li>
                <li>
                  <b>Pro</b>
                  <span>{usd(PLANS[2].price)}/month · Local SEO + GEO &amp; AI (full)</span>
                </li>
                <li>
                  <b>Contract</b>
                  <span>Month to month. Pause or cancel with a week of notice.</span>
                </li>
              </ul>
            </aside>
          </div>
        </div>
      </section>
      <PricingSection id="plans">
        <section className={styles.offer} aria-labelledby="website-design-price">
          <div className={styles.features}>
            <span className="eyebrow">Additional service</span>
            <h2 id="website-design-price">Website Design</h2>
            <p>A mobile-friendly website built around how customers find and contact your business.</p>
            <ul className="ticks">
              <li>Custom-coded, WordPress or Shopify builds</li>
              <li>SEO-friendly service pages and blog setup</li>
              <li>Clear paths to request a quote, book or buy</li>
              <li>Custom dashboards available by scope</li>
            </ul>
            <Link className={styles.details} href={WEBSITE_DESIGN.href}>
              Explore Website Design <span aria-hidden="true">→</span>
            </Link>
          </div>
          <div className={styles.package}>
            <p className={styles.price}><strong>{usd(WEBSITE_DESIGN.price)}</strong><span>USD · one-time</span></p>
            <div className={styles.delivery}>
              <strong>Ready in 7–15 days</strong>
              <p>From scope approval and content handoff.</p>
            </div>
            <a className="btn btn-accent" href={`?hire=${WEBSITE_DESIGN.id}`} data-hire={WEBSITE_DESIGN.id}>
              Request website design <span className="arr" aria-hidden="true">→</span>
            </a>
          </div>
        </section>
      </PricingSection>
      <section className="sec tight" aria-labelledby="every-plan">
        <div className="wrap">
          <div className="every-plan rv">
            <h2 id="every-plan">Included in every plan</h2>
            <ul>
              {EVERY_PLAN.map((x) => (
                <li key={x.t}>
                  <b>{x.t}</b>
                  <span>{x.d}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>
      <section className="sec alt" id="compare" aria-labelledby="compare-title">
        <div className="wrap">
          <div className="sec-head rv">
            <div>
              <span className="eyebrow">Compare plans</span>
              <h2 id="compare-title">What each plan includes.</h2>
            </div>
            <p>
              Every plan includes Local SEO. GEO &amp; AI Visibility starts at Growth, and Pro adds more pages, links, AI
              questions and a second call each month.
            </p>
          </div>
          <p className="cmp-hint" aria-hidden="true">
            Swipe the table sideways to see every plan →
          </p>
          <div className="cmp-scroll rv">
            <table className="cmp">
              <caption className="sr-only">Starter, Growth and Pro plans compared feature by feature</caption>
              <thead>
                <tr>
                  <th scope="col">Feature</th>
                  {PLANS.map((p) => (
                    <th scope="col" key={p.name} className={p.popular ? "pop" : undefined}>
                      {p.name}
                      <small>{usd(p.price)}/month</small>
                    </th>
                  ))}
                </tr>
              </thead>
              {COMPARE.map((g) => (
                <tbody key={g.group}>
                  <tr className="cmp-group">
                    <th scope="colgroup" colSpan={4}>
                      {g.group}
                    </th>
                  </tr>
                  {g.rows.map(([label, ...cells]) => (
                    <tr key={label}>
                      <th scope="row">{label}</th>
                      {cells.map((c, i) => (
                        <td key={PLANS[i].name} className={PLANS[i].popular ? "pop" : undefined}>
                          <Cell v={c} />
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              ))}
            </table>
          </div>
        </div>
      </section>
      <Testimonials title="Why clients stay." />
      <section className="sec tight">
        <div className="wrap rv">
          <span className="eyebrow">Free guides</span>
          <div className="chips" style={{ marginTop: 6 }}>
            <Link className="chip" href="/blog/how-much-does-local-seo-cost">
              How much does local SEO cost? →
            </Link>
            <Link className="chip" href="/blog/local-services-ads-vs-seo-for-contractors">
              Local Services Ads vs SEO →
            </Link>
          </div>
        </div>
      </section>
      <Faq items={FAQ} title="Pricing questions." />
      <CtaBand title="Not sure which plan fits?" />
    </>
  );
}
