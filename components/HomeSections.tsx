import Link from "next/link";
import type { ReactNode } from "react";
import { ProjectCard } from "@/components/CaseStudyCards";
import { Icon } from "@/components/Icon";
import { AiMock, MapMock } from "@/components/Mocks";
import { Stars } from "@/components/Rating";
import { PROJECTS } from "@/lib/case-projects";
import { GLOBAL_COUNTRIES } from "@/lib/global-locations";
import { isIndexedCountry } from "@/lib/index-policy";
import { TRADE_COUNT } from "@/lib/industries";
import { POSTS, formatDate, topicOf } from "@/lib/posts";
import { TESTIMONIALS } from "@/lib/testimonials";

/** The same heading for every section: a small label like the one in the hero, a title, a line of text and a link. */
function Head({ label, title, children, link }: {
  label: string;
  title: string;
  children?: ReactNode;
  link?: { href: string; text: string };
}) {
  return (
    <div className="hm-head rv">
      <div>
        <span className="pill">
          <span className="dot"></span>
          {label}
        </span>
        <h2>{title}</h2>
        {children && <p>{children}</p>}
      </div>
      {link && (
        <Link className="btn btn-ghost btn-sm" href={link.href}>
          {link.text} <span className="arr">→</span>
        </Link>
      )}
    </div>
  );
}

/** Two measured case studies and a real client review. */
export function HomeResults() {
  const review = TESTIMONIALS[0];
  return (
    <section className="sec">
      <div className="wrap">
        <Head
          label="Client results"
          title="Real results for real local businesses."
          link={{ href: "/case-studies", text: "All case studies" }}
        >
          Numbers from Google Search Console and Google Business Profile, with a full write-up for each client.
        </Head>
        <div className="hm-three">
          {PROJECTS.slice(0, 2).map((project) => (
            <ProjectCard project={project} heading="h3" key={project.href} />
          ))}
          {review && (
            <figure className="hm-review rv">
              {review.rating && <Stars rating={review.rating} />}
              <blockquote>&ldquo;{review.quote}&rdquo;</blockquote>
              <figcaption>
                <b>{review.name}</b>
                <span>{review.business}</span>
                {review.source && (
                  <a href={review.source} target="_blank" rel="noopener">
                    Read the original review&nbsp;↗
                  </a>
                )}
              </figcaption>
            </figure>
          )}
        </div>
      </div>
    </section>
  );
}

/** How a search turns into a call, and what I work on at each point. */
const JOURNEY = [
  {
    icon: "search",
    title: "They search",
    text: "Someone near you types “plumber near me” into Google, or asks ChatGPT who to call.",
    work: "Find the searches your best customers use.",
  },
  {
    icon: "pin",
    title: "They see a short list",
    text: "Google Maps and AI answers show a handful of businesses. The rest are easy to miss.",
    work: "Fix your Google profile, listings and pages so you can be on that list.",
  },
  {
    icon: "star",
    title: "They compare",
    text: "They look at reviews, photos and websites before they choose.",
    work: "Set up a steady flow of real reviews and clear service pages.",
  },
  {
    icon: "call",
    title: "They contact you",
    text: "They call, book or send a message to the business they trust most.",
    work: "Track calls and forms, so you can see what the work brings in.",
  },
] as const;

export function HomeSystem() {
  return (
    <section className="sec hm-white">
      <div className="wrap">
        <Head label="The system" title="How a local search turns into a call.">
          Your customers take four small steps before they contact you. I work on every one of them.
        </Head>
        <ol className="hm-flow">
          {JOURNEY.map((j) => (
            <li className="rv" key={j.title}>
              <span className="hm-icon">
                <Icon name={j.icon} />
              </span>
              <h3>{j.title}</h3>
              <p>{j.text}</p>
              <div>
                <b>What I do</b>
                {j.work}
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

export function HomeServices() {
  return (
    <section className="sec">
      <div className="wrap">
        <Head label="What I do" title="The map pack gets the calls. AI answers decide who makes the list.">
          The map pack is the short list of businesses Google shows beside the map. AI tools like ChatGPT and Gemini now
          give people a short list too. I work on both.
        </Head>
        <div className="hm-two">
          <article className="hm-service rv">
            <MapMock query="emergency plumber near me" name="Your Business" />
            <h3>Local SEO</h3>
            <p>
              Google Business Profile, map pack rankings, service and area pages, reviews, citations and local links, so
              you show up for the jobs you want in the towns you serve.
            </p>
            <Link className="btn btn-dark btn-sm" href="/seo-services/local-seo">
              See Local SEO <span className="arr">→</span>
            </Link>
          </article>
          <article className="hm-service rv">
            <AiMock prompt="Who is the best plumber near me?" name="Your Business" />
            <h3>AI search visibility</h3>
            <p>
              Get named in ChatGPT, Gemini, Perplexity and Google&apos;s AI Overviews when local customers ask who to
              choose, with the right services, locations and reviews attached.
            </p>
            <Link className="btn btn-dark btn-sm" href="/seo-services/ai-visibility">
              See AI visibility <span className="arr">→</span>
            </Link>
          </article>
        </div>
      </div>
    </section>
  );
}

const NICHES = [
  {
    href: "/industries/roofing-seo",
    name: "Roofing SEO",
    text: "Roof repair, replacement and storm damage searches, before the next storm season.",
  },
  {
    href: "/industries/plumbing-seo",
    name: "Plumbing SEO",
    text: "Emergency calls and high-value jobs: water heaters, repipes and sewer lines.",
  },
  {
    href: "/industries/dentist-seo",
    name: "Dentist SEO",
    text: "General, emergency, cosmetic and implant searches, with strong trust signals.",
  },
  {
    href: "/industries/personal-injury-lawyer-seo",
    name: "Law Firm SEO",
    text: "High-intent legal searches, with clear practice-area pages and compliant proof.",
  },
  {
    href: "/industries/restaurant-seo",
    name: "Restaurant SEO",
    text: "Menus, hours, photos and reviews kept accurate across Maps, search and AI.",
  },
  {
    href: "/?book",
    name: "Not sure where to start?",
    text: "Book a free call. I will review your profile, website and top three competitors.",
  },
];

export function HomeNiches() {
  return (
    <section className="sec">
      <div className="wrap">
        <Head
          label="Who I work with"
          title="Built for businesses that depend on local customers."
          link={{ href: "/industries", text: `See all ${TRADE_COUNT} niches` }}
        >
          Every niche is chosen differently. Roofers chase storms, dentists build patient trust and restaurants win on
          menus, reviews and convenience.
        </Head>
        <div className="hm-three">
          {NICHES.map((n) => (
            <Link className="hm-card hm-niche rv" href={n.href} key={n.href}>
              <h3>{n.name}</h3>
              <p>{n.text}</p>
              <span aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
        <div className="hm-places rv">
          <div>
            <h3>Working in your market</h3>
            <p>Every plan is built around the towns and suburbs you actually serve.</p>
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

const STEPS = [
  {
    title: "Audit",
    text: "I check your Google Business Profile, website and reviews, and compare you with your top three competitors.",
    get: "A clear list of what is holding you back. It is yours to keep either way.",
  },
  {
    title: "Plan",
    text: "We agree which services, towns and searches to go after first.",
    get: "One 90-day roadmap. No work starts until you approve it.",
  },
  {
    title: "Fix and build",
    text: "I clean up your profile, fix the website, and build the pages, listings and review system you need.",
    get: "A complete Google profile and clear pages for your main services.",
  },
  {
    title: "Grow and report",
    text: "I add content, links and profile updates every month.",
    get: "A monthly report in plain English: map rankings, AI mentions, calls and leads.",
  },
];

export function HomeSteps() {
  return (
    <section className="sec hm-white">
      <div className="wrap">
        <Head label="Work process" title="How we work together, step by step.">
          You always know what is being worked on this month, what lands next, and what I need from you.
        </Head>
        <ol className="hm-steps">
          {STEPS.map((s) => (
            <li className="hm-card rv" key={s.title}>
              <h3>{s.title}</h3>
              <p>{s.text}</p>
              <div>
                <b>You get</b>
                {s.get}
              </div>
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
      <div className="wrap">
        <Head label="My promise" title="What I promise every client.">
          Simple rules that keep the work honest and the results visible.
        </Head>
        <div className="hm-three">
          {PROMISES.map((p) => (
            <div className="hm-card rv" key={p.title}>
              <span className="hm-icon">
                <Icon name={p.icon} />
              </span>
              <h3>{p.title}</h3>
              <p>{p.text}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}

export function HomeFit() {
  return (
    <section className="sec hm-white">
      <div className="wrap">
        <Head label="Fit check" title="Are we the right fit?">
          Saying this up front saves us both a call. I would rather turn down work than take on a project I can&apos;t win.
        </Head>
        <div className="hm-two">
          <div className="hm-card good rv">
            <h3>Good fit</h3>
            <ul className="ticks">
              <li>You run a real local business and want more calls, bookings and customers from Google</li>
              <li>You can follow up on new leads quickly</li>
              <li>You will ask happy customers for reviews</li>
              <li>You care about calls and jobs, not vanity rankings</li>
            </ul>
          </div>
          <div className="hm-card rv">
            <h3>Not a fit</h3>
            <ul className="crosses">
              <li>You want guaranteed #1 rankings by next week</li>
              <li>You want fake listings, virtual offices or fake reviews</li>
              <li>You are not able to answer or return the calls that come in</li>
              <li>You want the cheapest option rather than one that pays for itself</li>
            </ul>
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
        <Head label="From the blog" title="Local SEO, explained plainly." link={{ href: "/blog", text: "All articles" }}>
          Practical guides for local business owners who want to understand what they are paying for.
        </Head>
        <div className="hm-three">
          {POSTS.slice(0, 3).map((post) => (
            <Link className="hm-card hm-post rv" href={`/blog/${post.slug}`} key={post.slug}>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={post.cover.thumbnail} alt="" width={640} height={360} loading="lazy" decoding="async" />
              <h3>{post.title}</h3>
              <p>{post.excerpt}</p>
              <small>
                {topicOf(post.topic).name} · {post.minutes} min read ·{" "}
                <time dateTime={post.date}>{formatDate(post.date)}</time>
              </small>
            </Link>
          ))}
        </div>
      </div>
    </section>
  );
}
