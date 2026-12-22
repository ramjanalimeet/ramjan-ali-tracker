import Image from "next/image";
import Link from "next/link";
import { CtaBand } from "@/components/CtaBand";
import { Testimonials } from "@/components/Testimonials";
import { JsonLd } from "@/components/JsonLd";
import { SocialIcon } from "@/components/SocialIcon";
import { PROFILE_IMAGE, SITE_URL, SOCIAL, pageMeta } from "@/lib/site";
import { PERSON_SCHEMA } from "@/lib/schema";
import { CASE_STUDIES } from "@/lib/case-studies";
import { POSTS } from "@/lib/posts";
import { MainCta } from "@/components/MainCta";

const TITLE = "About Ramjan Ali Akash | Local SEO & AI Search Specialist";
const DESCRIPTION =
  "Meet Ramjan Ali Akash, a Local SEO and AI visibility specialist for local businesses. I help them get found on Google, Google Maps and in AI search.";

export const metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: "/about", image: PROFILE_IMAGE });

const PRINCIPLES = [
  {
    t: "One specialist, no handoffs",
    d: "The person on your call is the person doing the work. No account managers, no junior team you never meet.",
  },
  {
    t: "You own everything",
    d: "Your Google Business Profile, website, Search Console and Analytics stay in your name. Walk away anytime with everything intact.",
  },
  {
    t: "Plain-English reporting",
    d: "Every month you see what I changed, why, and what it did to rankings, AI mentions, calls and leads.",
  },
  {
    t: "No shortcuts",
    d: "No fake reviews, fake listings or virtual offices. They break Google's rules and put your business at risk.",
  },
  {
    t: "Month to month",
    d: "No long contracts. Pause or cancel with a week of notice. I keep clients by getting results.",
  },
  {
    t: "Replies within 24 hours",
    d: "Questions get answered quickly, and calls are booked in your own time zone, wherever you are.",
  },
];

/** A cross-section of local businesses, linked from "Who I work with". */
const CORE_TRADES = [
  { href: "/industries/plumbing-seo", name: "Plumbing" },
  { href: "/industries/hvac-seo", name: "HVAC" },
  { href: "/industries/roofing-seo", name: "Roofing" },
  { href: "/industries/septic-seo", name: "Septic" },
  { href: "/industries/dentist-seo", name: "Dentist" },
  { href: "/industries/personal-injury-lawyer-seo", name: "Law Firm" },
  { href: "/industries/restaurant-seo", name: "Restaurant" },
  { href: "/industries/auto-repair-seo", name: "Auto Repair" },
];

/** Newest guides first, by last update. */
const LATEST_POSTS = [...POSTS].sort((a, b) => (b.updated ?? b.date).localeCompare(a.updated ?? a.date)).slice(0, 4);

const SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfilePage",
      "@id": `${SITE_URL}/about#webpage`,
      url: `${SITE_URL}/about`,
      name: TITLE,
      description: DESCRIPTION,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      mainEntity: PERSON_SCHEMA,
      primaryImageOfPage: { "@id": PERSON_SCHEMA.image["@id"] },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "About", item: `${SITE_URL}/about` },
      ],
    },
  ],
};

export default function AboutPage() {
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
              <li aria-current="page">About</li>
            </ol>
          </nav>
          <div className="phero-grid about-grid">
            <div>
              <span className="eyebrow">About</span>
              <h1>
                Hi, I&apos;m <span className="hl">Ramjan Ali Akash</span>.
              </h1>
              <p className="lead">
                I&apos;m a Local SEO and AI visibility specialist for local businesses. I help you get found on
                Google, Google Maps and in AI search, and turn that visibility into qualified enquiries.
              </p>
              <div className="cta-row">
                <MainCta />
              </div>
            </div>
            <div className="about-photo">
              <Image
                src={PROFILE_IMAGE.url}
                alt={PROFILE_IMAGE.alt}
                width={400}
                height={432}
                priority
                unoptimized
              />
              <div className="about-social">
                <span>Follow me</span>
                <ul className="social">
                  {SOCIAL.map((s) => (
                    <li key={s.label}>
                      <a href={s.href} aria-label={`Ramjan Ali Akash on ${s.label}`} rel="me noopener" target="_blank">
                        <SocialIcon name={s.label} />
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap split">
          <div className="body rv">
            <span className="eyebrow">Who I work with</span>
            <h2>Local businesses, one growth problem.</h2>
            <p>
              I work with local businesses: the ones people search for nearby, compare on the map and then call, book
              or visit. That covers home services such as plumbers, HVAC companies, roofers and septic services, as well
              as auto care, clinics, law firms, restaurants and other businesses whose customers choose locally.
            </p>
            <div className="chips">
              {CORE_TRADES.map((t) => (
                <Link className="chip" href={t.href} key={t.href}>
                  {t.name} SEO
                </Link>
              ))}
              <Link className="chip" href="/industries">
                All industries →
              </Link>
            </div>
            <p>
              The common problem is the same: earn a place in the map pack, build trust before the click and make your
              services understandable to both people and AI systems. The execution is then tailored to your niche.
            </p>
            <p>
              And because the work is local, every plan is built around the towns and suburbs you actually serve, not
              rankings that look good in a report but never ring the phone.
            </p>
          </div>
          <div className="panel rv">
            <h3>What I do</h3>
            <ul className="ticks">
              <li>Local SEO and Google Business Profile management</li>
              <li>GEO &amp; AI visibility for ChatGPT, Gemini and AI Overviews</li>
              <li>Technical and on-page SEO for service websites</li>
              <li>Local link building and citations</li>
              <li>SEO audits with a prioritized fix list</li>
            </ul>
            <div className="cta-row">
              <Link className="btn btn-ghost btn-sm" href="/seo-services">
                All services <span className="arr">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <section className="sec alt">
        <div className="wrap">
          <div className="sec-head rv">
            <div>
              <span className="eyebrow">How I work</span>
              <h2>Simple rules, visible results.</h2>
            </div>
            <p>The same promises for every client, whatever the size of the plan.</p>
          </div>
          <div className="grid g3">
            {PRINCIPLES.map((p, i) => (
              <div className="card rv" key={p.t}>
                <span className="ic" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3>{p.t}</h3>
                <p>{p.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {CASE_STUDIES.length > 0 && (
        <section className="sec">
          <div className="wrap">
            <div className="sec-head rv">
              <div>
                <span className="eyebrow">Recent work</span>
                <h2>Results from real client work.</h2>
              </div>
              <p>
                Every case study uses numbers taken straight from the client&apos;s own tracking tools, published with
                their permission.
              </p>
            </div>
            <div className="grid g3">
              {CASE_STUDIES.map((c) => (
                <Link className="card rv" href={`/case-studies/${c.slug}`} key={c.slug}>
                  <span className="eyebrow">
                    {c.trade} · {c.location}
                  </span>
                  <h3>{c.title}</h3>
                  <p>{c.summary}</p>
                </Link>
              ))}
            </div>
            <div className="cta-row">
              <Link className="btn btn-ghost btn-sm" href="/case-studies">
                All case studies <span className="arr">→</span>
              </Link>
            </div>
          </div>
        </section>
      )}

      <section className="sec alt">
        <div className="wrap split">
          <div className="body rv">
            <span className="eyebrow">What I write</span>
            <h2>Practical guides from the work itself.</h2>
            <p>
              The guides on this site come from questions business owners ask on calls and from hands-on work on real
              profiles and websites: Google Business Profile changes, review systems, service-area pages and how AI
              tools pick which businesses to recommend. Each article shows when it was published and last updated, and
              the <Link href="/editorial-policy">editorial policy</Link> explains how they are researched, checked and
              corrected.
            </p>
            <div className="cta-row">
              <Link className="btn btn-ghost btn-sm" href="/blog">
                Read the blog <span className="arr">→</span>
              </Link>
            </div>
          </div>
          <div className="panel rv">
            <h3>Latest guides</h3>
            <ul className="ticks">
              {LATEST_POSTS.map((p) => (
                <li key={p.slug}>
                  <Link href={`/blog/${p.slug}`}>{p.title}</Link>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </section>

      <section className="sec">
        <div className="wrap split">
          <div className="body rv">
            <span className="eyebrow">Where I work</span>
            <h2>Based in Dhaka, working in your time zone.</h2>
            <p>
              I work from Dhaka, Bangladesh (GMT+6) with local businesses in different markets. Most of the work happens
              in the background, I reply within 24 hours, and calls are booked in your time zone.
            </p>
            <div className="cta-row">
              <Link className="btn btn-ghost" href="/locations">
                Where I work <span className="arr">→</span>
              </Link>
            </div>
          </div>
          <div className="panel rv">
            <h3>Follow along</h3>
            <p className="muted">Tips on local SEO and AI search for location-based businesses.</p>
            <div className="chips" style={{ marginTop: 14 }}>
              {SOCIAL.map((s) => (
                <a className="chip" href={s.href} target="_blank" rel="me noopener" key={s.label}>
                  {s.label} ↗
                </a>
              ))}
            </div>
          </div>
        </div>
      </section>

      <Testimonials />
      <CtaBand title="Let's get your business found." />
    </>
  );
}
