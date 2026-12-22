import Link from "next/link";
import { STEPS } from "@/components/HowItWorks";
import { Icon } from "@/components/Icon";
import { AiMock, MapMock } from "@/components/Mocks";
import { Stars } from "@/components/Rating";
import { ELITE_SEPTIC_PATH } from "@/lib/elite-septic";
import { GLOBAL_COUNTRIES } from "@/lib/global-locations";
import { isIndexedCountry } from "@/lib/index-policy";
import { TRADE_COUNT } from "@/lib/industries";
import { POSTS, formatDate, topicOf } from "@/lib/posts";
import { TESTIMONIALS } from "@/lib/testimonials";

/** Two published case studies. Keep the numbers and periods the same as on the case study pages. */
const RESULTS = [
  {
    href: "/case-studies/ecoverde-valeting-local-seo-ai-visibility",
    client: "Ecoverde Valeting",
    place: "Mobile car detailing, West London",
    image: "/assets/case-studies/ecoverde-card.webp",
    alt: "A vehicle being foam washed by Ecoverde",
    value: "520",
    label: "Google Search clicks in three months",
    more: [
      { value: "64.6K", label: "Google impressions" },
      { value: "2 AI tools", label: "ChatGPT and Gemini named them" },
    ],
  },
  {
    href: ELITE_SEPTIC_PATH,
    client: "Elite Septic Service",
    place: "Septic service, East Texas",
    image: "/assets/case-studies/elite-card.webp",
    alt: "Elite Septic Service technician working on a septic system",
    value: "100",
    label: "Calls from its Google profile, June to early November 2026",
    more: [
      { value: "232", label: "Profile interactions" },
      { value: "43%", label: "Of interactions were calls" },
    ],
  },
];

export function HomeResults() {
  const review = TESTIMONIALS[0];
  return (
    <section className="sec">
      <div className="wrap">
        <div className="hm-head rv">
          <h2>What the work looks like for real businesses.</h2>
          <Link className="btn btn-ghost" href="/case-studies">
            All case studies <span className="arr">→</span>
          </Link>
        </div>
        <div className="hm-results">
          {RESULTS.map((r) => (
            <Link className="hm-result rv" href={r.href} key={r.href}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={r.image} alt={r.alt} width={960} height={540} loading="lazy" decoding="async" />
              <div className="hm-result-body">
                <h3>{r.client}</h3>
                <p>{r.place}</p>
                <div className="hm-figure">
                  <b>{r.value}</b>
                  <span>{r.label}</span>
                </div>
                <ul>
                  {r.more.map((m) => (
                    <li key={m.label}>
                      <b>{m.value}</b>
                      <span>{m.label}</span>
                    </li>
                  ))}
                </ul>
                <span className="go">
                  Read the case study <span>→</span>
                </span>
              </div>
            </Link>
          ))}
        </div>
        {review && (
          <figure className="hm-quote rv">
            {review.rating && <Stars rating={review.rating} />}
            <blockquote>&ldquo;{review.quote}&rdquo;</blockquote>
            <figcaption>
              <b>{review.name}</b>, {review.business}
              {review.source && (
                <>
                  {" · "}
                  <a href={review.source} target="_blank" rel="noopener">
                    Read the original review&nbsp;↗
                  </a>
                </>
              )}
            </figcaption>
          </figure>
        )}
      </div>
    </section>
  );
}

const SIGNALS = [
  "Complete Google profile",
  "Consistent listings",
  "Steady reviews",
  "Clear service and area pages",
  "Real local mentions",
];

export function HomeServices() {
  return (
    <section className="sec hm-white">
      <div className="wrap">
        <div className="sec-head rv">
          <h2>The map pack gets the calls. AI answers decide who makes the list.</h2>
          <p>
            People compare the businesses in the map pack, check the reviews and choose one. More of them now ask
            ChatGPT, Gemini or Perplexity first, and get a short list of names. I work on both lists.
          </p>
        </div>
        <div className="hm-services">
          <article className="hm-service rv">
            <div className="hm-service-text">
              <h3>Local SEO</h3>
              <p>
                Google Business Profile, map pack rankings, service and area pages, reviews, citations and local links,
                so you show up for the jobs you want in the towns you serve.
              </p>
              <Link className="btn btn-dark" href="/seo-services/local-seo">
                See Local SEO <span className="arr">→</span>
              </Link>
            </div>
            <MapMock query="emergency plumber near me" name="Your Business" />
          </article>
          <article className="hm-service dark rv">
            <div className="hm-service-text">
              <h3>AI search visibility</h3>
              <p>
                Get named in ChatGPT, Gemini, Perplexity and Google&apos;s AI Overviews when local customers ask who to
                choose, with the right services, locations and reviews attached.
              </p>
              <Link className="btn btn-accent" href="/seo-services/ai-visibility">
                See AI visibility <span className="arr">→</span>
              </Link>
            </div>
            <AiMock prompt="Who is the best plumber near me?" name="Your Business" />
          </article>
        </div>
        <div className="hm-signals rv">
          <p>Both lists are built from the same signals</p>
          <ul>
            {SIGNALS.map((s) => (
              <li key={s}>
                <Icon name="check" />
                {s}
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

const NICHES = [
  {
    href: "/industries/roofing-seo",
    name: "Roofers",
    text: "Roof repair, replacement and storm damage searches, before the next storm season.",
  },
  {
    href: "/industries/plumbing-seo",
    name: "Plumbers",
    text: "Emergency calls and high-value jobs: water heaters, repipes and sewer lines.",
  },
  {
    href: "/industries/dentist-seo",
    name: "Dentists",
    text: "General, emergency, cosmetic and implant searches, with strong trust signals.",
  },
  {
    href: "/industries/personal-injury-lawyer-seo",
    name: "Law firms",
    text: "High-intent legal searches, with clear practice-area pages and compliant proof.",
  },
  {
    href: "/industries/restaurant-seo",
    name: "Restaurants",
    text: "Menus, hours, photos and reviews kept accurate across Maps, search and AI.",
  },
];

export function HomeNiches() {
  return (
    <section className="sec">
      <div className="wrap hm-niches">
        <div className="hm-side rv">
          <h2>Built for businesses that depend on local customers.</h2>
          <p>
            Every niche is chosen differently. Roofers chase storms, dentists build patient trust and restaurants win on
            menus, reviews and convenience.
          </p>
          <Link className="btn btn-ghost" href="/industries">
            See all {TRADE_COUNT} niches <span className="arr">→</span>
          </Link>
        </div>
        <ul className="hm-list rv">
          {NICHES.map((n) => (
            <li key={n.href}>
              <Link href={n.href}>
                <h3>{n.name}</h3>
                <p>{n.text}</p>
                <span className="hm-arrow" aria-hidden="true">
                  →
                </span>
              </Link>
            </li>
          ))}
        </ul>
      </div>
    </section>
  );
}

export function HomeSteps() {
  return (
    <section className="sec alt">
      <div className="wrap">
        <div className="sec-head rv">
          <h2>How an engagement runs.</h2>
          <p>You always know what is being worked on this month, what lands next, and what I need from you.</p>
        </div>
        <ol className="hm-steps">
          {STEPS.map((s) => (
            <li className="rv" key={s.title}>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

const PROMISES = [
  {
    icon: "shield",
    title: "You own everything",
    text: "Your Google Business Profile, website, Search Console and Analytics stay in your name. Walk away anytime with everything intact.",
  },
  {
    icon: "mail",
    title: "No black boxes",
    text: "Every month you see what I changed, why, and what it did to rankings, calls and leads, in plain English.",
  },
  {
    icon: "clock",
    title: "No lock-in",
    text: "Month-to-month plans with a week of notice to pause or cancel. I keep clients by getting results, not by contracts.",
  },
] as const;

export function HomePromises() {
  return (
    <section className="sec">
      <div className="wrap hm-trust">
        <div className="hm-promises rv">
          <h2>What I promise every client.</h2>
          <ul>
            {PROMISES.map((p) => (
              <li key={p.title}>
                <span className="hm-icon">
                  <Icon name={p.icon} />
                </span>
                <div>
                  <h3>{p.title}</h3>
                  <p>{p.text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
        <div className="hm-fit rv">
          <h2>Are we the right fit?</h2>
          <h3>Good fit</h3>
          <ul className="ticks">
            <li>You run a real local business and want more calls, bookings and customers from Google</li>
            <li>You can follow up on new leads quickly</li>
            <li>You will ask happy customers for reviews</li>
            <li>You care about calls and jobs, not vanity rankings</li>
          </ul>
          <h3>Not a fit</h3>
          <ul className="crosses">
            <li>You want guaranteed #1 rankings by next week</li>
            <li>You want fake listings, virtual offices or fake reviews</li>
            <li>You are not able to answer or return the calls that come in</li>
            <li>You want the cheapest option rather than one that pays for itself</li>
          </ul>
        </div>
      </div>
      <div className="wrap">
        <div className="hm-places rv">
          <div>
            <h2>Working in your market.</h2>
            <p>
              Every plan is built around the towns and suburbs you actually serve, with map rankings tracked town by
              town.
            </p>
          </div>
          <div className="chips">
            {GLOBAL_COUNTRIES.filter((c) => isIndexedCountry(c.slug)).map((c) => (
              <Link className="chip" href={`/locations/countries/${c.slug}`} key={c.slug}>
                {c.name}
              </Link>
            ))}
            <Link className="chip" href="/locations">
              All {GLOBAL_COUNTRIES.length} countries →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}

export function HomePosts() {
  return (
    <section className="sec hm-white">
      <div className="wrap">
        <div className="hm-head rv">
          <h2>Local SEO, explained plainly.</h2>
          <Link className="btn btn-ghost" href="/blog">
            All articles <span className="arr">→</span>
          </Link>
        </div>
        <div className="hm-posts">
          {POSTS.slice(0, 3).map((post) => (
            <Link className="hm-post rv" href={`/blog/${post.slug}`} key={post.slug}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={post.cover.thumbnail} alt="" width={640} height={360} loading="lazy" decoding="async" />
              <div>
                <h3>{post.title}</h3>
                <p>{post.excerpt}</p>
                <small>
                  {topicOf(post.topic).name} · {post.minutes} min read ·{" "}
                  <time dateTime={post.date}>{formatDate(post.date)}</time>
                </small>
              </div>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
