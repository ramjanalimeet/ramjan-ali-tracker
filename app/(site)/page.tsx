import { Archivo } from "next/font/google";
import Link from "next/link";
import { preload } from "react-dom";
import { Faq } from "@/components/Faq";
import { Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { MainCta } from "@/components/MainCta";
import { Testimonials } from "@/components/Testimonials";
import { CASE_STUDIES } from "@/lib/case-studies";
import { ELITE_SEPTIC_METRICS, ELITE_SEPTIC_PATH } from "@/lib/elite-septic";
import { GLOBAL_COUNTRIES } from "@/lib/global-locations";
import { isIndexedCountry } from "@/lib/index-policy";
import { TRADE_COUNT } from "@/lib/industries";
import { POSTS, formatDate } from "@/lib/posts";
import { type FaqItem, PROFILE_IMAGE, SITE_URL, faqSchema, pageMeta } from "@/lib/site";
import "./home.css";

// Headline typeface. Home page only.
const display = Archivo({ subsets: ["latin"], axes: ["wdth"], variable: "--font-display" });

const PORTRAIT_SRCSET = "/assets/ramjan-ali-akash-portrait-600.webp 600w, /assets/ramjan-ali-akash-portrait.webp 800w";
const PORTRAIT_SIZES = "(max-width: 960px) 92vw, 440px";

export const metadata = pageMeta({
  title: "Local SEO for Home Service Businesses | Ramjan Ali Akash",
  description:
    "Local SEO and AI visibility for plumbers, HVAC, roofing, septic and other home service businesses: rank in the Google map pack and get recommended by AI.",
  path: "/",
  image: PROFILE_IMAGE,
});

const FAQ: FaqItem[] = [
  {
    q: "What is local SEO?",
    a: 'Local SEO is the work of getting a business to show up in Google Maps and local search results for searches near it, like "plumber near me" or "roof repair in Tampa". It covers your Google Business Profile, website, reviews, citations and local links.',
  },
  {
    q: "What is AI search visibility?",
    a: "It is how often, and how accurately, AI tools like ChatGPT, Gemini, Perplexity and Google's AI Overviews mention your business when someone asks them for a local service. Those answers are built from your Google Business Profile, reviews, directory listings and what your website and the wider web say about you.",
  },
  {
    q: "Do I need both?",
    a: "They are one job. The signals that put you in the map pack, a complete profile, consistent listings, real reviews and clear service pages, are the same ones AI tools rely on. I work on both together in one plan.",
  },
  {
    q: "How long does it take?",
    a: "Profile and technical fixes often show movement in 4 to 8 weeks. Competitive terms in large metros usually take 4 to 9 months of consistent work. AI answers tend to follow as your profile, reviews and listings get stronger.",
  },
  {
    q: "What does it cost?",
    a: "Every plan is quoted for your business after a free review of your market, because a small town and a large metro need very different amounts of work. You get the plan and monthly price in writing within 24 hours. Month to month, no setup fees.",
  },
  {
    q: "Can you guarantee #1 on Google or in ChatGPT?",
    a: "No honest SEO can. Google and the AI companies control their results. What I can promise is clear work, clear reporting, and a focus on calls and jobs.",
  },
  {
    q: "Is there a long-term contract?",
    a: "No. Plans are month to month and can be paused or cancelled with a week of notice.",
  },
];

const SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${SITE_URL}/#webpage`,
      url: `${SITE_URL}/`,
      name: "Local SEO for Home Service Businesses | Ramjan Ali Akash",
      description:
        "Local SEO and AI visibility for plumbers, HVAC, roofing, septic and other home service businesses: rank in the Google map pack and get recommended by AI.",
      isPartOf: {
        "@id": `${SITE_URL}/#website`,
      },
      mainEntity: { "@id": `${SITE_URL}/#person` },
      primaryImageOfPage: { "@id": `${SITE_URL}/#portrait` },
      thumbnailUrl: `${SITE_URL}${PROFILE_IMAGE.url}`,
      about: {
        "@id": `${SITE_URL}/#business`,
      },
    },
    faqSchema(FAQ),
  ],
};

const CHECKS = [
  "Free first call, no pitch",
  "Written plan and price in 24 hours",
  "Month to month, cancel anytime",
  "Monthly report in plain English",
];

const TRADES = [
  { href: "/industries/roofing-seo", name: "Roofing", text: "Repair, replacement and storm damage", query: "roof repair near me" },
  { href: "/industries/plumbing-seo", name: "Plumbing", text: "Emergencies, water heaters, repipes and sewer lines", query: "emergency plumber" },
  { href: "/industries/hvac-seo", name: "HVAC", text: "AC repair, heating and system replacements", query: "ac repair near me" },
  { href: "/industries/septic-seo", name: "Septic", text: "Pumping, inspections and installs", query: "septic tank pumping" },
];

const STEPS = [
  {
    title: "Audit",
    text: "I check your Google Business Profile, website, listings and reviews, the three competitors beating you in the map pack, and what ChatGPT and AI Overviews say about businesses like yours. You keep the findings either way.",
  },
  { title: "Plan", text: "Services, towns and keywords, written down as one 90-day roadmap. You approve it before any work starts." },
  { title: "Fix and build", text: "Profile cleanup, technical fixes, service and area pages, citations and a review system. Foundations first." },
  { title: "Grow and report", text: "New content, links and profile activity every month, with a plain-English report on rankings, AI mentions, calls and leads." },
];

const PROMISES = [
  { title: "You own everything", text: "Your Business Profile, website, Search Console and Analytics stay in your name." },
  { title: "No black boxes", text: "Every month you see what I changed, why, and what it did to calls and leads." },
  { title: "No lock-in", text: "Month to month. Pause or cancel with a week of notice." },
];

const FIT = [
  "You run a real local service business and want more booked jobs",
  "You can follow up on new leads quickly",
  "You will ask happy customers for reviews",
  "You care about calls and jobs, not vanity rankings",
];
const NO_FIT = [
  "You want guaranteed #1 rankings by next week",
  "You want fake listings, virtual offices or fake reviews",
  "You can't answer or return the calls that come in",
  "You want the cheapest option, not one that pays for itself",
];

const ECOVERDE = CASE_STUDIES[0];
const COUNTRIES = GLOBAL_COUNTRIES.filter((c) => isIndexedCountry(c.slug));

export default function HomePage() {
  // Start the hero portrait download early, picking the same size the img will use.
  preload(PROFILE_IMAGE.url, { as: "image", imageSrcSet: PORTRAIT_SRCSET, imageSizes: PORTRAIT_SIZES, fetchPriority: "high" });
  const [clicks, impressions] = ECOVERDE.highlights;
  return (
    <div className={`home ${display.variable}`}>
      <JsonLd data={SCHEMA} />

      <section className="h-hero">
        {/* Decorative street lines behind the text. */}
        <svg className="h-streets" viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" aria-hidden="true">
          <path d="M-20 170 380 90 760 210 1220 60M-20 420 300 350 700 470 1220 330M-20 640 420 560 820 690M180-20 260 350 210 720M520-20 470 320 610 720M860-20 800 300 930 720M1100-20 1060 380 1130 720" />
        </svg>
        <div className="wrap h-hero-in">
          <div className="h-hero-text">
            <p className="h-badge">
              <Icon name="shield" />
              No contracts, you own everything
            </p>
            <h1>Get found first on Google Maps and in AI search.</h1>
            <p className="h-lead">
              I&apos;m Ramjan Ali Akash. I do local SEO and AI visibility for plumbers, roofers, HVAC, septic and other
              home service businesses, so the people searching near you call you first.
            </p>
            <ul className="h-checks">
              {CHECKS.map((c) => (
                <li key={c}>
                  <i>
                    <Icon name="check" />
                  </i>
                  {c}
                </li>
              ))}
            </ul>
            <div className="cta-row">
              <a className="btn btn-accent" href="/?book">
                Book a Free Call <span className="arr">→</span>
              </a>
              <a className="btn h-outline" href="?hire" data-hire>
                Hire Ramjan Ali
              </a>
            </div>
            <Link className="h-trust" href={`/case-studies/${ECOVERDE.slug}`}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src="/assets/case-studies/ecoverde-site-thumbnail.webp" alt="" width={96} height={54} />
              <span>
                <b>{clicks.after} Google clicks in three months</b>
                For Ecoverde, a car valeting business in West London
              </span>
            </Link>
          </div>
          <figure className="h-figure">
            {/* A plain img with srcSet: phones download the small file. */}
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={PROFILE_IMAGE.url}
              srcSet={PORTRAIT_SRCSET}
              sizes={PORTRAIT_SIZES}
              alt={PROFILE_IMAGE.alt}
              width={800}
              height={864}
              fetchPriority="high"
            />
            <figcaption>
              <b>Ramjan Ali Akash</b>
              You work with me directly, from audit to report.
            </figcaption>
          </figure>
        </div>
      </section>

      <section className="h-proof">
        <div className="wrap">
          <div className="h-case">
            <Link className="h-shot" href={`/case-studies/${ECOVERDE.slug}`} tabIndex={-1} aria-hidden="true">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={ECOVERDE.image} alt="" width={1280} height={720} loading="lazy" decoding="async" />
            </Link>
            <div className="h-case-text">
              <h2>{clicks.after} Google clicks in three months.</h2>
              <p>
                Ecoverde valets cars across West London. I rebuilt how the site explains its services and areas. Search
                Console then recorded {clicks.after} clicks and {impressions.after} impressions in three months, and
                ChatGPT and Gemini both named the business in our checks.
              </p>
              <Link className="h-link" href={`/case-studies/${ECOVERDE.slug}`}>
                Read the Ecoverde case study
              </Link>
            </div>
          </div>
          <div className="h-example">
            <p>
              <b>Industry example: Elite Septic Service, Texas.</b> Its public Google Business Profile report shows{" "}
              {ELITE_SEPTIC_METRICS[0].value} calls from {ELITE_SEPTIC_METRICS[1].value} profile interactions, June to
              early November 2026.
            </p>
            <Link className="h-link" href={ELITE_SEPTIC_PATH}>
              See what drives those calls
            </Link>
            <Link className="h-link" href="/case-studies">
              All case studies
            </Link>
          </div>
        </div>
      </section>

      <section className="h-two">
        <div className="wrap">
          <h2>Customers now check two lists. You need to be on both.</h2>
          <div className="h-lists">
            <article>
              <div className="h-screen" aria-hidden="true">
                <p className="h-query">emergency plumber near me</p>
                <ol>
                  <li className="me">Your business</li>
                  <li>Competitor</li>
                  <li>Competitor</li>
                </ol>
              </div>
              <h3>
                <Link href="/seo-services/local-seo">Local SEO</Link>
              </h3>
              <p>
                The Google map pack gets the calls. I work on your Business Profile, service and area pages, reviews,
                citations and local links, so you show up in the towns you want jobs from.
              </p>
            </article>
            <article>
              <div className="h-screen h-chat" aria-hidden="true">
                <p className="h-ask">Who should I call for a burst pipe tonight?</p>
                <p className="h-answer">
                  <mark>Your business</mark> is a good first call. It covers your area, answers at night and has strong
                  recent reviews.
                </p>
              </div>
              <h3>
                <Link href="/seo-services/ai-visibility">AI search visibility</Link>
              </h3>
              <p>
                ChatGPT, Gemini, Perplexity and AI Overviews name only a few businesses. I make sure they can find and
                trust the right facts about yours: services, areas and reviews.
              </p>
            </article>
          </div>
          <p className="h-note">
            Both lists are built from the same signals, so it is one plan, not two. <a href="/contact" data-hire="">Get a free quote</a>
          </p>
        </div>
      </section>

      <section className="h-trades">
        <div className="wrap">
          <h2>I know what your customers type.</h2>
          <ul>
            {TRADES.map((t) => (
              <li key={t.href}>
                <Link href={t.href}>
                  <b>{t.name}</b>
                  <span>{t.text}</span>
                  <q>{t.query}</q>
                </Link>
              </li>
            ))}
          </ul>
          <p className="h-after">
            Different trade? <Link href="/industries">See all {TRADE_COUNT} local business types</Link>
          </p>
          <p className="h-after">
            Countries I work in:{" "}
            {COUNTRIES.map((c, i) => (
              <span key={c.slug}>
                {i > 0 && (i === COUNTRIES.length - 1 ? " and " : ", ")}
                <Link href={`/locations/countries/${c.slug}`}>{c.name}</Link>
              </span>
            ))}
            . <Link href="/locations">All locations</Link>
          </p>
        </div>
      </section>

      <section className="h-steps">
        <div className="wrap">
          <h2>How we work, month by month.</h2>
          <ol>
            {STEPS.map((s) => (
              <li key={s.title}>
                <h3>{s.title}</h3>
                <p>{s.text}</p>
              </li>
            ))}
          </ol>
          <dl className="h-promises">
            {PROMISES.map((p) => (
              <div key={p.title}>
                <dt>{p.title}</dt>
                <dd>{p.text}</dd>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="h-fit" aria-label="Are we the right fit?">
        <div className="h-yes">
          <h2>We will get along if</h2>
          <ul>
            {FIT.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
        <div className="h-no">
          <h2>I will say no if</h2>
          <ul>
            {NO_FIT.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </section>

      <Testimonials />

      <section className="h-blog">
        <div className="wrap">
          <div className="h-blog-head">
            <h2>Local SEO, explained plainly.</h2>
            <Link className="h-link" href="/blog">
              All articles
            </Link>
          </div>
          <ul>
            {POSTS.slice(0, 4).map((p) => (
              <li key={p.slug}>
                <Link href={`/blog/${p.slug}`}>
                  <b>{p.title}</b>
                  <span>
                    <time dateTime={p.date}>{formatDate(p.date)}</time>, {p.minutes} min read
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </section>

      <Faq items={FAQ} />

      <section className="h-close">
        <div className="wrap">
          <h2>Find out what is keeping you off the map.</h2>
          <div>
            <p>
              Book a free call. I will look at your Business Profile, website, AI search presence and top competitors,
              then show you what I would fix first, whether you hire me or not.
            </p>
            <div className="cta-row">
              <MainCta />
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
