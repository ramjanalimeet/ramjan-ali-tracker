import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { isIndexedIndustry } from "@/lib/index-policy";
import { ClientResults } from "@/components/HomeSections";
import type { IconName } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { AiMock, MapMock } from "@/components/Mocks";
import {
  CardGrid,
  Compare,
  Explain,
  Section,
  ServiceEnd,
  ServiceHero,
  ServiceSteps,
  TickPanel,
  Timeline,
} from "@/components/ServiceSections";
import { ALL_INDUSTRIES, INDUSTRIES, getIndustry, type Industry } from "@/lib/industries";
import { getDeep } from "@/lib/industries/deep-all";
import { type FaqItem, SITE_URL, faqSchema, pageMeta } from "@/lib/site";
import { industrySeo } from "@/lib/industry-seo";
import { relatedPosts, rotate, seedOf } from "@/lib/links";

// Only the industries in lib/industries exist; anything else is a 404.
export const dynamicParams = false;

export function generateStaticParams() {
  return INDUSTRIES.map((i) => ({ slug: i.slug }));
}

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const ind = getIndustry((await params).slug);
  if (!ind) return {};
  const seo = industrySeo(ind);
  return pageMeta({ ...seo, path: `/industries/${ind.slug}`, noindex: !isIndexedIndustry(ind.category) });
}

/** Parts of the plan that are the same for every trade. The main trades list their own. */
const GENERAL_INCLUDED = [
  {
    t: "Google Business Profile",
    d: "Categories, services, service areas, real job photos and weekly posts, managed for you.",
  },
  {
    t: "Reviews and listings",
    d: "A simple review system and consistent details on the directories Google and AI tools check.",
  },
  {
    t: "Tracking and reports",
    d: "Map rankings across your area, AI mentions, calls and leads, in a plain-English monthly report.",
  },
];

/** Picks an icon from the words in a card's title; the first match wins. */
const CARD_ICONS: [RegExp, IconName][] = [
  [/google business|profile|categor/i, "store"],
  [/review|trust|credential|licen/i, "star"],
  [/track|report/i, "chart"],
  [/citation|link|partner|referral/i, "link"],
  [/area|town|county|city|local|map/i, "pin"],
  [/season|calendar|emergency|24|urgent|fast|speed/i, "clock"],
  [/photo|gallery|before|visual|portfolio|proof|project/i, "image"],
  [/book|call|quote|estimate|conversion/i, "phone"],
  [/question|answer|faq|content|guide|educat/i, "chat"],
  [/page|service/i, "page"],
];
const iconFor = (title: string): IconName => CARD_ICONS.find(([words]) => words.test(title))?.[1] ?? "check";

/** Three guides: the one that fits the trade best, then two more on local search and AI. */
function guidesFor(slug: string, first: string) {
  const lead = first.replace("/blog/", "");
  const more = relatedPosts(["local-seo", "google-maps", "ai-search"], 2, seedOf(slug), lead);
  return [lead, ...more.map((p) => p.slug)];
}

/** Lowercases a trade name for mid-sentence use, keeping acronyms like EV and AV. */
const lower = (s: string) =>
  s
    .split(" ")
    .map((w) => (w === w.toUpperCase() ? w : w.toLowerCase()))
    .join(" ");

function faqFor(ind: Industry): FaqItem[] {
  const short = lower(ind.short);
  return [
    ...ind.faq,
    // The main trades already answer this in their own words.
    ...(ind.custom
      ? []
      : [
          {
            q: `How long does ${short} SEO take?`,
            a: `For ${lower(ind.name)}, profile and technical fixes often show movement in 4 to 8 weeks. Competitive searches in large cities usually take 4 to 9 months of steady work. AI answers tend to follow as your profile, reviews and listings get stronger.`,
          },
        ]),
    {
      q: `How much does ${short} SEO cost?`,
      a: `It depends on how many service areas you cover and how competitive your market is, so every plan is quoted after a free review of your profile, website and competitors. You get a plan and monthly price in writing within 24 hours. Month to month, no setup fees.`,
    },
  ];
}

export default async function IndustryPage({ params }: Props) {
  const ind = getIndustry((await params).slug);
  if (!ind) notFound();

  const url = `${SITE_URL}/industries/${ind.slug}`;
  const faq = faqFor(ind);
  // Same category first; small categories are filled up with other trades.
  const same = ALL_INDUSTRIES.filter((i) => i.category === ind.category && i.slug !== ind.slug);
  const others = rotate(
    ALL_INDUSTRIES.filter((i) => i.category !== ind.category),
    seedOf(ind.slug),
  );
  const related = [...same, ...others.slice(0, Math.max(0, 8 - same.length))];
  const deep = getDeep(ind.slug);
  const seo = industrySeo(ind);
  const general = ind.slug === "home-services-seo";
  /** The trade in the middle of a sentence, e.g. "gutter companies". */
  const customers = general ? "home service companies" : lower(ind.name);
  const short = lower(ind.short);
  const included = ind.custom ? ind.focus : [...ind.focus, ...GENERAL_INCLUDED];

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: seo.title,
        description: seo.description,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#business` },
        mainEntity: { "@id": `${url}#service` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Industries", item: `${SITE_URL}/industries` },
          { "@type": "ListItem", position: 3, name: `${ind.short} SEO`, item: url },
        ],
      },
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: `Local SEO and AI visibility for ${customers}`,
        serviceType: ["Local SEO", "Google Maps SEO", "AI visibility"],
        description: seo.description,
        url,
        provider: { "@id": `${SITE_URL}/#business` },
        audience: { "@type": "BusinessAudience", audienceType: ind.name },
      },
      faqSchema(faq),
    ],
  };

  return (
    <>
      <JsonLd data={schema} />
      <ServiceHero
        parent={{ name: "Industries", href: "/industries" }}
        name={`${ind.short} SEO`}
        title={
          ind.custom ? (
            <>
              {ind.h1[0]}
              <span className="hl">{ind.h1[1]}</span>
              {ind.h1[2]}
            </>
          ) : (
            <>
              Local SEO &amp; AI visibility for <span className="hl">{customers}</span>.
            </>
          )
        }
        lead={ind.lead}
        facts={[
          { label: "Made for", value: general ? "Any trade that visits homes" : ind.name },
          { label: "Page to build first", value: deep.pages[0].page },
          { label: "First changes", value: "Often visible in 4 to 8 weeks" },
          { label: "Contract", value: "Month to month, with a week of notice" },
        ]}
      >
        <MapMock query={ind.searches[0].replace(" [city]", " near me")} name="Your Business" />
      </ServiceHero>

      <Explain
        white
        label="The problem"
        title={ind.problemTitle}
        visual={
          <div className="hm-card sv-panel sv-searches rv">
            <h3>Searches worth ranking for</h3>
            <ul>
              {ind.searches.map((s) => (
                <li key={s}>{s}</li>
              ))}
            </ul>
            <p>Examples. Your real list comes from keyword data for your area.</p>
          </div>
        }
      >
        {ind.problem.map((p) => (
          <p key={p}>{p}</p>
        ))}
      </Explain>

      <Explain
        flip
        label="How customers search"
        title={general ? "How homeowners choose a company." : `How people choose ${customers}.`}
        visual={
          <div className="hm-card good sv-panel rv">
            <h3>Google Business Profile categories</h3>
            <dl className="sv-cats">
              <div>
                <dt>Main category</dt>
                <dd>{deep.categories.primary}</dd>
              </div>
              <div>
                <dt>Extra categories</dt>
                {deep.categories.secondary.map((c) => (
                  <dd key={c}>{c}</dd>
                ))}
              </div>
            </dl>
            <p>
              A starting point. Names can change, so confirm them in your dashboard.{" "}
              <Link href="/blog/google-business-profile-categories-for-contractors">How to choose categories</Link>
            </p>
          </div>
        }
      >
        <p>{deep.market[0]}</p>
        <p>{deep.market[1]}</p>
      </Explain>

      <Compare
        white
        label="Page plan"
        title={`The pages ${/^[aeiou]|^hvac/i.test(ind.short) ? "an" : "a"} ${short} website needs.`}
        intro="One strong page per job beats one long list of services. These are the pages I would build first."
        cols={["Page", "Why it matters"]}
        rows={deep.pages.map((r) => [r.page, r.why])}
      />

      <Timeline
        label="Busy seasons"
        title={`When ${short} searches rise.`}
        intro="Rankings take time, so each page should be ready before its season starts."
        items={deep.seasons.map((s) => ({ when: s.when, text: s.what }))}
      />

      <Explain
        white
        label="AI visibility"
        title="What customers ask AI before they call."
        visual={<AiMock prompt={ind.ai[0]} name="Your Business" />}
      >
        <p>
          More people now ask ChatGPT, Gemini or Google&apos;s AI Overviews who to call. The answers come from your
          profile, reviews, listings and website, so I make sure they all tell the same clear story.
        </p>
        <ul className="ticks">
          {ind.ai.map((q) => (
            <li key={q}>{q}</li>
          ))}
        </ul>
        <div className="cta-row">
          <Link className="btn btn-ghost btn-sm" href="/seo-services/ai-visibility">
            How AI visibility works <span className="arr">→</span>
          </Link>
        </div>
      </Explain>

      <CardGrid
        label="What is included"
        title={`What I do for ${customers}.`}
        intro="Built around how your customers search, in the towns you serve."
        items={included.map((f) => ({ icon: iconFor(f.t), title: f.t, text: f.d }))}
      />

      <Explain
        white
        label="What to avoid"
        title={`Mistakes that cost ${customers} calls.`}
        visual={<TickPanel problems title="Mistakes I look for" items={deep.mistakes} />}
      >
        <p>
          Most of these are easy to fix once you know about them. I check all of them in the free review and tell you
          which ones apply to your business.
        </p>
        <div className="cta-row">
          <a className="btn btn-dark btn-sm" href="/contact" data-hire="">
            Check my business <span className="arr">→</span>
          </a>
          <Link className="btn btn-ghost btn-sm" href={deep.guide.href}>
            {deep.guide.label}
          </Link>
        </div>
      </Explain>

      <ClientResults title="Results from real local businesses.">
        {RESULTS_NOTE[ind.slug] ??
          "These clients are in car detailing and septic services. The numbers show how I work and measure, not a promise for your trade."}
      </ClientResults>

      <ServiceSteps
        white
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

      <ServiceEnd
        faq={faq}
        faqTitle={general ? "Questions home service owners ask." : `Questions ${customers} ask.`}
        guides={guidesFor(ind.slug, deep.guide.href)}
        guidesTitle="Learn more before you decide."
        guidesIntro="Free guides you can use with or without me."
        cta={ind.cta}
      >
        <Section
          label="Related industries"
          title="Other businesses I can help."
          link={{ href: "/industries", text: "All industries" }}
        >
          <div className="chips sv-chips rv">
            {related.map((r) => (
              <Link className="chip" href={`/industries/${r.slug}`} key={r.slug}>
                {r.name}
              </Link>
            ))}
          </div>
        </Section>
      </ServiceEnd>
    </>
  );
}

/** Trades with a published case study of their own. */
const RESULTS_NOTE: Record<string, string> = {
  "septic-seo": "Elite Septic Service is a septic company in East Texas. Read how its website and Google profile bring in calls.",
  "auto-detailing-seo": "Ecoverde is a mobile car detailing business in West London. Read how its search visibility grew.",
};
