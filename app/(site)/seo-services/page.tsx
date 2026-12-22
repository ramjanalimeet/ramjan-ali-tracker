import Link from "next/link";
import { ClientResults } from "@/components/HomeSections";
import { Icon, type IconName } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { AiMock, ListMock, MapMock } from "@/components/Mocks";
import { Head } from "@/components/SectionHead";
import {
  Compare,
  Explain,
  Fit,
  ServiceEnd,
  ServiceHero,
  ServiceSteps,
  Specialist,
  TickPanel,
} from "@/components/ServiceSections";
import { ALL_SERVICES } from "@/lib/services";
import { type FaqItem, SITE_URL, faqSchema, pageMeta } from "@/lib/site";

export const metadata = pageMeta({
  title: "SEO Services for Local Businesses | Ramjan Ali Akash",
  description:
    "SEO services for local businesses: Local SEO, GEO & AI Visibility, technical SEO, on-page SEO, SEO audits and link building, all under one specialist.",
  path: "/seo-services",
});

const FAQ: FaqItem[] = [
  {
    q: "Which SEO service should I start with?",
    a: "Start with the free audit. If you depend on nearby customers, the answer is usually Local SEO first, because your Google profile, reviews and local pages affect calls the most. If the audit finds a technical problem, that gets fixed before anything else.",
  },
  {
    q: "Can I buy one service on its own?",
    a: "Yes. Audits and technical fixes are often bought on their own. Content and link building work best as part of an ongoing plan.",
  },
  {
    q: "How much do your SEO services cost?",
    a: "Every business gets its own quote, because a small town and a large city need very different amounts of work. You get the scope and price in writing within 24 hours of the review. No setup fees and no long contract.",
  },
  {
    q: "How long does SEO take to work?",
    a: "Profile and technical fixes are often picked up in 4 to 8 weeks. New pages in competitive towns usually need 3 to 6 months. Nobody can promise an exact position or date, so I report progress every month.",
  },
  {
    q: "Do you build new websites?",
    a: "Yes. I offer Website Design for custom-coded sites, WordPress, Shopify and other platforms. I can also advise whether your existing site would benefit from targeted fixes.",
  },
  {
    q: "Will you need access to my website?",
    a: "Yes, plus Search Console and Analytics. Everything stays in your name, and you can remove my access anytime.",
  },
];

const SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${SITE_URL}/seo-services#webpage`,
      url: `${SITE_URL}/seo-services`,
      name: "SEO Services: Local SEO, AI Visibility, Technical, On-Page, Links & Audits | Ramjan Ali Akash",
      description:
        "SEO services for local businesses: Local SEO, GEO & AI Visibility, technical SEO, on-page SEO, SEO audits and link building, all under one specialist.",
      isPartOf: {
        "@id": `${SITE_URL}/#website`,
      },
      about: {
        "@id": `${SITE_URL}/#business`,
      },
      mainEntity: { "@id": `${SITE_URL}/seo-services#catalog` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        {
          "@type": "ListItem",
          position: 1,
          name: "Home",
          item: `${SITE_URL}/`,
        },
        {
          "@type": "ListItem",
          position: 2,
          name: "SEO Services",
          item: `${SITE_URL}/seo-services`,
        },
      ],
    },
    {
      "@type": "OfferCatalog",
      "@id": `${SITE_URL}/seo-services#catalog`,
      name: "SEO services for local businesses",
      itemListElement: ALL_SERVICES.map((service) => ({
        "@type": "Offer",
        url: `${SITE_URL}${service.href}`,
        seller: { "@id": `${SITE_URL}/#business` },
        itemOffered: {
          "@type": "Service",
          "@id": `${SITE_URL}${service.href}#service`,
          name: service.name,
          description: service.blurb,
          url: `${SITE_URL}${service.href}`,
          provider: { "@id": `${SITE_URL}/#business` },
        },
      })),
    },
    faqSchema(FAQ),
  ],
};

const FOCUSED: { slug: string; name: string; icon: IconName; text: string }[] = [
  {
    slug: "technical-seo",
    name: "Technical SEO",
    icon: "bolt",
    text: "Fix slow pages, indexing errors and broken structure, so Google can read your whole site.",
  },
  {
    slug: "on-page-seo",
    name: "On-Page SEO",
    icon: "page",
    text: "Better titles, headings and text, so each service page ranks for the right search and brings in calls.",
  },
  {
    slug: "seo-audits",
    name: "SEO Audit",
    icon: "search",
    text: "Find out why competitors outrank you, with a short list of what to fix first.",
  },
  {
    slug: "link-building",
    name: "Link Building",
    icon: "link",
    text: "Real links from suppliers, associations and local news that show your business is trusted.",
  },
  {
    slug: "website-design",
    name: "Website Design",
    icon: "phone",
    text: "A fast, mobile-first website with SEO built in: custom-coded, WordPress or Shopify.",
  },
];

export default function SeoServicesPage() {
  return (
    <>
      <JsonLd data={SCHEMA} />
      <ServiceHero
        top
        name="SEO Services"
        title={
          <>
            SEO services for <span className="hl">local businesses</span>.
          </>
        }
        lead="Get found on Google, on Maps and in AI answers when people nearby need what you sell. One specialist handles your profile, website, content and links, as one plan or one service at a time."
        facts={[
          { label: "Available", value: "As a monthly plan, or one service on its own" },
          { label: "Platforms", value: "WordPress, Webflow, Wix, Squarespace and custom sites" },
          { label: "Approach", value: "Fix first, then build" },
          { label: "Contract", value: "Month to month, with a week of notice" },
        ]}
      >
        <ListMock
          title="Your 90-day plan"
          rows={[
            { name: "Google Business Profile", detail: "Categories, services, photos", tag: "Month 1" },
            { name: "Website fixes", detail: "Speed, errors, mobile", tag: "Month 1" },
            { name: "Service pages", detail: "One page for each main job", tag: "Month 2", tone: "warn" },
            { name: "Reviews and listings", detail: "Steady and accurate", tag: "Month 2", tone: "warn" },
            { name: "Local links and AI answers", detail: "Outreach and tracking", tag: "Month 3", tone: "plain" },
          ]}
        />
      </ServiceHero>
      <section className="sec hm-white">
        <div className="wrap">
          <Head label="Core services" title="Get found, and get recommended.">
            Most plans are built on these two: ranking in Google Maps and local results, and being named when people ask AI
            tools who to call.
          </Head>
          <div className="hm-two">
            <article className="hm-service rv">
              <MapMock query="plumber near me" name="Your Business" />
              <h3>Local SEO</h3>
              <p>
                Show up in the map pack for the services you sell, in the towns you serve, with a strong Google profile,
                local pages and real reviews.
              </p>
              <Link className="btn btn-dark btn-sm" href="/seo-services/local-seo">
                Explore Local SEO <span className="arr">→</span>
              </Link>
            </article>
            <article className="hm-service rv">
              <AiMock prompt="Who is a good plumber near me?" name="Your Business" />
              <h3>GEO &amp; AI Visibility</h3>
              <p>
                Help ChatGPT, Gemini, Perplexity and Google&apos;s AI Overviews find the right facts about your business, so
                they can recommend you.
              </p>
              <Link className="btn btn-dark btn-sm" href="/seo-services/ai-visibility">
                Explore AI Visibility <span className="arr">→</span>
              </Link>
            </article>
          </div>
        </div>
      </section>
      <section className="sec">
        <div className="wrap">
          <Head label="Focused services" title="Need help with one thing?">
            Choose a single service, or let me include the right ones in your monthly plan.
          </Head>
          <div className="hm-three">
            {FOCUSED.map((s) => (
              <Link className="hm-card hm-niche sv-link rv" href={`/seo-services/${s.slug}`} key={s.slug}>
                <i className="hm-icon">
                  <Icon name={s.icon} />
                </i>
                <h3>{s.name}</h3>
                <p>{s.text}</p>
                <span aria-hidden="true">→</span>
              </Link>
            ))}
            <Link className="hm-card hm-niche sv-link rv" href="/?book">
              <i className="hm-icon">
                <Icon name="call" />
              </i>
              <h3>Not sure what you need?</h3>
              <p>Book a free call. I will look at your business and tell you where to start.</p>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>
      <Compare
        white
        label="Where to start"
        title="Which SEO service do you need?"
        intro="Find the line that sounds like your business."
        cols={["What you notice", "What is probably behind it", "Start with"]}
        best={2}
        rows={[
          ["Competitors show on the map, you do not", "Weak profile, few reviews or missing local pages", <Link href="/seo-services/local-seo" key="local-seo">Local SEO</Link>],
          ["ChatGPT never mentions you", "Facts that disagree, or few outside mentions", <Link href="/seo-services/ai-visibility" key="ai-visibility">GEO &amp; AI Visibility</Link>],
          ["Pages are slow or missing from Google", "Speed, indexing or structure errors", <Link href="/seo-services/technical-seo" key="technical-seo">Technical SEO</Link>],
          ["You get visitors but few calls", "Pages that do not answer what customers ask", <Link href="/seo-services/on-page-seo" key="on-page-seo">On-Page SEO</Link>],
          ["You do not know what is wrong", "Could be any of these", <Link href="/seo-services/seo-audits" key="seo-audits">SEO Audit</Link>],
          ["Your website is outdated", "Hard to use on a phone, hard to edit", <Link href="/seo-services/website-design" key="website-design">Website Design</Link>],
        ]}
      />
      <ClientResults title="Real results for real local businesses.">
        Numbers from Google Search Console and Google Business Profile, with a full write-up for each client.
      </ClientResults>
      <Explain
        white
        label="Why it works together"
        title="Your website helps you rank on the map."
        visual={
          <TickPanel
            problems
            title="Signs your site is holding you back"
            items={[
              "One “Services” page listing everything",
              "Town pages with the same text and a different city name",
              "Slow loading on phones",
              "Pages missing from Google's index",
              "No reviews or proof on service pages",
              "A phone number that is hard to find",
            ]}
          />
        }
      >
        <p>
          Google looks at your website when it decides how relevant and trusted your business is. The page linked from your
          Google Business Profile matters a lot.
        </p>
        <p>
          A fast, well-structured site with a strong page for each service gives Google clear signals, and gives visitors a
          reason to call.
        </p>
        <p>That is why I look at your profile and your website together, even if you only book one service.</p>
      </Explain>
      <ServiceSteps
        label="How it works"
        title="How we work together, step by step."
        intro="You always know what is being worked on, what comes next, and what I need from you."
        items={[
          {
            title: "Audit",
            text: "I check your Google profile, website and reviews, and compare you with your top three competitors.",
            get: "A clear list of what is holding you back, yours to keep.",
          },
          {
            title: "Plan",
            text: "We choose the services, towns and searches that matter most.",
            get: "A written plan and price. No work starts until you approve it.",
          },
          {
            title: "Fix and build",
            text: "I fix the problems first, then build the pages and listings you need.",
            get: "A stronger website and Google profile.",
          },
          {
            title: "Report",
            text: "I track rankings, AI mentions, calls and leads.",
            get: "A monthly report in plain English.",
          },
        ]}
      />
      <Specialist white>
        I work only with local businesses, on local search and AI visibility. The person who reviews your business on the
        first call is the same person who does the work and answers your messages.
      </Specialist>
      <Fit
        intro="Saying this up front saves us both a call."
        good={[
          "You run a real local business and want more calls and bookings",
          "You can follow up on new leads quickly",
          "You will ask happy customers for reviews",
          "You care about jobs, not vanity rankings",
        ]}
        bad={[
          "You want guaranteed #1 rankings by next week",
          "You want fake listings, bought links or fake reviews",
          "You cannot answer or return the calls that come in",
        ]}
      />
      <ServiceEnd
        whiteFaq
        faq={FAQ}
        faqTitle="Questions about my SEO services."
        guides={["local-seo-checklist-for-contractors", "how-much-does-local-seo-cost", "how-long-does-local-seo-take"]}
        guidesTitle="Understand SEO before you pay for it."
        guidesIntro="Free guides on cost, timing and what the work involves."
        cta="Find out what is holding your business back online."
      />
    </>
  );
}
