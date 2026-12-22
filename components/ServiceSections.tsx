import Link from "next/link";
import type { ReactNode } from "react";
import { CtaBand } from "@/components/CtaBand";
import { Faq } from "@/components/Faq";
import { GuideCards } from "@/components/HomeSections";
import { Icon, type IconName } from "@/components/Icon";
import { MainCta } from "@/components/MainCta";
import { Head } from "@/components/SectionHead";
import { TrustRow } from "@/components/TrustRow";
import { getPost } from "@/lib/posts";
import { ALL_SERVICES } from "@/lib/services";
import { type FaqItem, PROFILE_IMAGE, SITE_NAME, SOCIAL } from "@/lib/site";
import "./service-sections.css";

/** Sections shared by the service pages and the other main pages. They reuse the home page styles, with a few additions. */

type HeadProps = { label: string; title: string; intro?: ReactNode; link?: { href: string; text: string } };
type Tone = { white?: boolean; id?: string };

export function Section({ white, id, label, title, intro, link, children }: HeadProps & Tone & { children: ReactNode }) {
  return (
    <section className={white ? "sec hm-white" : "sec"} id={id}>
      <div className="wrap">
        <Head label={label} title={title} link={link}>
          {intro}
        </Head>
        {children}
      </div>
    </section>
  );
}

type Crumb = { name: string; href: string };
const SERVICES_PAGE: Crumb = { name: "SEO Services", href: "/seo-services" };

/** Breadcrumb, title, buttons and client trust on the left, a picture of the outcome on the right, key facts below. */
export function ServiceHero({ name, top = false, parent = SERVICES_PAGE, title, lead, facts, cta = <MainCta />, children }: {
  /** The page name in the breadcrumb. */
  name: string;
  /** For pages directly under the home page. */
  top?: boolean;
  /** The page above this one in the breadcrumb, or several from the top down. */
  parent?: Crumb | Crumb[];
  title: ReactNode;
  lead: ReactNode;
  facts: { label: string; value: ReactNode }[];
  cta?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="phero sv-hero">
      <div className="wrap">
        <nav aria-label="Breadcrumb">
          <ol className="crumbs">
            <li>
              <Link href="/">Home</Link>
            </li>
            {!top &&
              [parent].flat().map((p) => (
                <li key={p.href}>
                  <Link href={p.href}>{p.name}</Link>
                </li>
              ))}
            <li aria-current="page">{name}</li>
          </ol>
        </nav>
        <div className="sv-hero-grid">
          <div>
            <h1>{title}</h1>
            <p className="lead">{lead}</p>
            <div className="cta-row">{cta}</div>
            <TrustRow />
          </div>
          {children}
        </div>
        <dl className="sv-facts">
          {facts.map((f) => (
            <div key={f.label}>
              <dt>{f.label}</dt>
              <dd>{f.value}</dd>
            </div>
          ))}
        </dl>
      </div>
    </section>
  );
}

export type SvCard = { icon: IconName; title: string; text: ReactNode; get?: string };

/** Cards with an icon. `get` adds a green "You get" line. */
export function CardGrid({ items, getLabel = "You get", ...head }: HeadProps & Tone & { items: SvCard[]; getLabel?: string }) {
  return (
    <Section {...head}>
      <div className="hm-three">
        {items.map((c) => (
          <div className="hm-card sv-card rv" key={c.title}>
            <span className="hm-icon">
              <Icon name={c.icon} />
            </span>
            <h3>{c.title}</h3>
            <p>{c.text}</p>
            {c.get && (
              <div className="sv-get">
                <b>{getLabel}</b>
                {c.get}
              </div>
            )}
          </div>
        ))}
      </div>
    </Section>
  );
}

/** Text on one side, a picture, list or table on the other. */
export function Explain({ label, title, visual, white, flip, id, children }: Omit<HeadProps, "intro" | "link"> &
  Tone & { visual: ReactNode; flip?: boolean; children: ReactNode }) {
  return (
    <section className={white ? "sec hm-white" : "sec"} id={id}>
      <div className={flip ? "wrap sv-split flip" : "wrap sv-split"}>
        <div className="sv-text rv">
          <Head label={label} title={title} />
          {children}
        </div>
        {visual}
      </div>
    </section>
  );
}

/** A green box with a ticked list, or a plain one with crosses for a list of problems. */
export function TickPanel({ title, items, problems }: { title: string; items: string[]; problems?: boolean }) {
  return (
    <div className={problems ? "hm-card sv-panel rv" : "hm-card good sv-panel rv"}>
      <h3>{title}</h3>
      <ul className={problems ? "crosses" : "ticks"}>
        {items.map((x) => (
          <li key={x}>{x}</li>
        ))}
      </ul>
    </div>
  );
}

/** Numbered steps, each with what the client receives. */
export function ServiceSteps({ items, ...head }: HeadProps & Tone & { items: { title: string; text: string; get: string }[] }) {
  return (
    <Section {...head}>
      <ol className="hm-steps">
        {items.map((s) => (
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
    </Section>
  );
}

/** From the first message to monthly work, with how the price is set. Used on industry and location pages. */
export function StartSteps({ white }: { white?: boolean }) {
  return (
    <ServiceSteps
      white={white}
      id="pricing"
      label="Process and pricing"
      title="How we start, and what it costs."
      intro="Every plan is quoted for your market. No setup fees and no long contract."
      items={[
        {
          title: "Tell me your goals",
          text: "Your services, your towns and the jobs you want more of.",
          get: "A reply from me within 24 hours.",
        },
        {
          title: "Free review",
          text: "I check your profile, website, reviews and top three competitors.",
          get: "An honest list of what holds you back.",
        },
        {
          title: "Plan and price",
          text: "You see the work, the order and the monthly price in writing.",
          get: "A custom quote with no obligation.",
        },
        {
          title: "Monthly work",
          text: "I fix the basics first, then build pages, reviews and links.",
          get: "A plain-English report every month.",
        },
      ]}
    />
  );
}

/** What to expect and when, on one line. */
export function Timeline({ items, ...head }: HeadProps & Tone & { items: { when: string; title?: string; text: string }[] }) {
  return (
    <Section {...head}>
      <ol className="sv-time">
        {items.map((t) => (
          <li className="rv" key={t.when}>
            <span>{t.when}</span>
            {t.title && <h3>{t.title}</h3>}
            <p>{t.text}</p>
          </li>
        ))}
      </ol>
    </Section>
  );
}

/** A comparison table. The `best` column is highlighted; on phones each row becomes a small card. */
export function Compare({ cols, rows, best, note, ...head }: HeadProps &
  Tone & { cols: string[]; rows: [string, ...ReactNode[]][]; best?: number; note?: ReactNode }) {
  return (
    <Section {...head}>
      <CompareTable cols={cols} rows={rows} best={best} />
      {note && <p className="sv-note rv">{note}</p>}
    </Section>
  );
}

export function CompareTable({ cols, rows, best }: { cols: string[]; rows: [string, ...ReactNode[]][]; best?: number }) {
  return (
    <div className="sv-table rv">
      <table>
        <thead>
          <tr>
            {cols.map((c, i) => (
              <th scope="col" className={i === best ? "best" : undefined} key={c || "row"}>
                {c || <span className="sr-only">Point</span>}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {rows.map(([name, ...cells]) => (
            <tr key={name}>
              <th scope="row">{name}</th>
              {cells.map((cell, i) => (
                <td className={i + 1 === best ? "best" : undefined} data-col={cols[i + 1]} key={cols[i + 1]}>
                  {cell}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/** Prices are not published, so this explains how a quote works. */
export function Quote({ white }: { white?: boolean }) {
  return (
    <Section
      white={white}
      id="pricing"
      label="Pricing"
      title="How much will it cost?"
      intro="A plumber in a small town and a roofer in a large city need very different amounts of work, so every plan is quoted for your market. No setup fees and no long contracts."
    >
      <div className="hm-three">
        {QUOTE_STEPS.map((s) => (
          <div className="hm-card rv" key={s.title}>
            <span className="hm-icon">
              <Icon name={s.icon} />
            </span>
            <h3>{s.title}</h3>
            <p>{s.text}</p>
          </div>
        ))}
      </div>
      <div className="cta-row rv">
        <a className="btn btn-accent" href="/contact" data-hire="">
          Get my free quote <span className="arr">→</span>
        </a>
        <Link className="btn btn-ghost" href="/?book">
          Or book a free call
        </Link>
      </div>
    </Section>
  );
}

const QUOTE_STEPS = [
  { icon: "chat", title: "Tell me about your business", text: "Your trade, service area and goals, in a two-minute form." },
  { icon: "search", title: "I review your market", text: "Your Google profile, website, reviews and top three competitors." },
  { icon: "mail", title: "Get a custom quote", text: "A clear monthly plan and price in writing, within 24 hours. No obligation." },
] as const;

export function Fit({ good, bad, white, title = "Are we the right fit?", intro }: {
  good: string[];
  bad: string[];
  white?: boolean;
  title?: string;
  intro: string;
}) {
  return (
    <Section label="Fit check" title={title} intro={intro} white={white}>
      <div className="hm-two">
        <div className="hm-card good rv">
          <h3>Good fit</h3>
          <ul className="ticks">
            {good.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
        <div className="hm-card rv">
          <h3>Not a fit</h3>
          <ul className="crosses">
            {bad.map((x) => (
              <li key={x}>{x}</li>
            ))}
          </ul>
        </div>
      </div>
    </Section>
  );
}

const profile = (label: (typeof SOCIAL)[number]["label"]) => SOCIAL.find((s) => s.label === label)!.href;

/** Who does the work, with the promises that lower the risk of hiring. */
export function Specialist({ white, title = "You work with me, not an account manager.", children }: {
  white?: boolean;
  title?: string;
  children: ReactNode;
}) {
  return (
    <section className={white ? "sec hm-white" : "sec"}>
      <div className="wrap sv-person">
        <figure className="rv">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={PROFILE_IMAGE.url} alt={PROFILE_IMAGE.alt} width={800} height={864} loading="lazy" decoding="async" />
          <figcaption>
            <b>{SITE_NAME}</b>
            <span>Local SEO &amp; AI Visibility Specialist</span>
          </figcaption>
        </figure>
        <div className="sv-text rv">
          <Head label="Who does the work" title={title} />
          <p>{children}</p>
          <ul className="sv-promises">
            <li>
              <Icon name="shield" />
              <div>
                <b>You own everything</b>
                <span>Your website, Google profile, logins and reports stay in your name.</span>
              </div>
            </li>
            <li>
              <Icon name="mail" />
              <div>
                <b>Plain-English updates</b>
                <span>You see what changed, why, and what happens next. I reply within 24 hours.</span>
              </div>
            </li>
            <li>
              <Icon name="check" />
              <div>
                <b>Only safe methods</b>
                <span>No bought links, fake reviews or tricks that break Google&apos;s rules.</span>
              </div>
            </li>
          </ul>
          <div className="cta-row">
            <Link className="btn btn-dark btn-sm" href="/about">
              About me <span className="arr">→</span>
            </Link>
            <a className="btn btn-ghost btn-sm" href={profile("Upwork")} target="_blank" rel="noopener">
              Upwork profile ↗
            </a>
            <a className="btn btn-ghost btn-sm" href={profile("LinkedIn")} target="_blank" rel="noopener">
              LinkedIn ↗
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}

/** Other services, each with the reason it belongs next to this one. */
export function WorksWith({ items, white, title, intro }: {
  items: { slug: string; why: string }[];
  white?: boolean;
  title: string;
  intro: string;
}) {
  return (
    <Section label="Related services" title={title} intro={intro} white={white} link={{ href: "/seo-services", text: "All services" }}>
      <div className="hm-three">
        {items.map(({ slug, why }) => {
          const service = ALL_SERVICES.find((s) => s.href === `/seo-services/${slug}`)!;
          return (
            <Link className="hm-card hm-niche rv" href={service.href} key={slug}>
              <h3>{service.name}</h3>
              <p>{why}</p>
              <span aria-hidden="true">→</span>
            </Link>
          );
        })}
      </div>
    </Section>
  );
}

/** The end of every main page: questions, three guides and the call to action. */
export function ServiceEnd({ faq, faqTitle, guides, guidesTitle, guidesIntro, cta, ctaText, whiteFaq = false, children }: {
  faq: readonly FaqItem[];
  faqTitle: string;
  /** Three article slugs. Left out, no guides are shown. */
  guides?: string[];
  guidesTitle?: string;
  guidesIntro?: string;
  cta: string;
  ctaText?: string;
  /** Set when the section before the questions is grey. */
  whiteFaq?: boolean;
  /** Shown just before the call to action. */
  children?: ReactNode;
}) {
  return (
    <>
      <div className={whiteFaq ? "hm-faq hm-white" : "hm-faq"}>
        <Faq items={faq} title={faqTitle} />
      </div>
      {guides && guidesTitle && (
        <GuideCards white={!whiteFaq} title={guidesTitle} posts={guides.map((slug) => getPost(slug)!)}>
          {guidesIntro}
        </GuideCards>
      )}
      {children}
      <div className="hm-cta">
        <CtaBand title={cta} text={ctaText} />
      </div>
    </>
  );
}
