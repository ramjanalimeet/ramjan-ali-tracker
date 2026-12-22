import Link from "next/link";
import { ClientResults } from "@/components/HomeSections";
import { JsonLd } from "@/components/JsonLd";
import { MapMock } from "@/components/Mocks";
import { CardGrid, Compare, ServiceEnd, ServiceHero, type SvCard, WorksWith } from "@/components/ServiceSections";
import { ALL_INDUSTRIES, CATEGORIES, TRADE_COUNT } from "@/lib/industries";
import { type FaqItem, SITE_URL, faqSchema, pageMeta } from "@/lib/site";

const TITLE = "Local SEO & AI Visibility by Industry";
const DESCRIPTION = `Local SEO and AI visibility for ${TRADE_COUNT} local business industries. Improve Google Maps rankings, qualified leads and recommendations in AI search.`;

export const metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: "/industries" });

const INCLUDED: SvCard[] = [
  {
    icon: "search",
    title: "Your customers' real searches",
    text: "I start with what people type or ask when they need your trade: emergencies, prices, problems and “near me” searches.",
  },
  {
    icon: "store",
    title: "The right Google profile",
    text: "Categories, services and photos that match your trade. A wrong primary category can hide a good business.",
  },
  {
    icon: "page",
    title: "Pages for the work you want",
    text: "A clear page for each job you want more of, with the questions your customers really ask.",
  },
  {
    icon: "star",
    title: "Reviews that say something",
    text: "A simple way to ask at the right moment, so reviews mention the job and the town in the customer's own words.",
  },
  {
    icon: "people",
    title: "Listings and links that fit",
    text: "The directories, associations and partners that matter in your trade, not a generic list of websites.",
  },
  {
    icon: "chat",
    title: "Visibility in AI answers",
    text: "I check whether ChatGPT, Gemini and AI Overviews name you for your services, then work on what is missing.",
  },
];

const FAQ: FaqItem[] = [
  {
    q: "Do you only work with the industries on this page?",
    a: "No. These are the ones with their own guide. If your customers come from the area around you, the same approach can work for you. Tell me what you do and I will say honestly whether I can help.",
  },
  {
    q: "Why does SEO need to be different for each industry?",
    a: "Because customers choose differently. Someone with a burst pipe calls the first trusted plumber they see. Someone choosing a dentist or a lawyer reads reviews and compares. The searches, pages and proof have to match that.",
  },
  {
    q: "Do you have experience in my exact trade?",
    a: "My published case studies cover car detailing and septic services. For other trades I start with research into your searches and competitors, and I show you what I found before you pay for anything.",
  },
  {
    q: "Will you work with my direct competitor too?",
    a: "Ask me on the first call. I will tell you whether I already work with a business that competes with you for the same service in the same area.",
  },
  {
    q: "How long does it take to see results?",
    a: "Profile and technical fixes are often picked up in 4 to 8 weeks. New pages in competitive areas usually need 3 to 6 months. It depends on your trade, your town and where you start from.",
  },
];

const SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      "@id": `${SITE_URL}/industries#webpage`,
      url: `${SITE_URL}/industries`,
      name: TITLE,
      description: DESCRIPTION,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@id": `${SITE_URL}/#business` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Industries", item: `${SITE_URL}/industries` },
      ],
    },
    {
      "@type": "ItemList",
      itemListElement: ALL_INDUSTRIES.map((i, n) => ({
        "@type": "ListItem",
        position: n + 1,
        name: i.name,
        url: `${SITE_URL}/industries/${i.slug}`,
      })),
    },
    {
      "@type": "Service",
      "@id": `${SITE_URL}/industries#service`,
      name: "Local SEO and AI visibility for local businesses",
      serviceType: ["Local SEO", "Google Maps SEO", "AI visibility"],
      description: DESCRIPTION,
      url: `${SITE_URL}/industries`,
      provider: { "@id": `${SITE_URL}/#business` },
      audience: { "@type": "BusinessAudience", audienceType: "Local businesses" },
    },
    faqSchema(FAQ),
  ],
};

export default function IndustriesPage() {
  return (
    <>
      <JsonLd data={SCHEMA} />
      <ServiceHero
        top
        name="Industries"
        title={
          <>
            Local SEO &amp; AI visibility for <span className="hl">local business industries</span>.
          </>
        }
        lead="Every trade is searched for in its own way. Choose yours to see the searches, pages and proof that help you rank on Google Maps and get recommended in AI search."
        facts={[
          { label: "Industries", value: `${TRADE_COUNT} niches, each with its own guide` },
          { label: "Best for", value: "Businesses whose customers are nearby" },
          { label: "First step", value: "A free review of your market" },
          { label: "Contract", value: "Month to month, with a week of notice" },
        ]}
      >
        <MapMock query="roof repair near me" name="Your Business" />
      </ServiceHero>

      <div className="sv-ind">
        <div className="wrap">
          <nav className="chips" aria-label="Industry categories">
            {CATEGORIES.map((c) => (
              <a className="chip" href={`#${c.id}`} key={c.id}>
                {c.name}
              </a>
            ))}
          </nav>
        </div>
        {CATEGORIES.map((c) => {
          const items = ALL_INDUSTRIES.filter((i) => i.category === c.id);
          return (
            <section className="wrap" id={c.id} key={c.id}>
              <div className="ind-head rv">
                <h2>{c.name}</h2>
                <span className="muted">
                  {items.length} {items.length === 1 ? "niche" : "niches"}
                </span>
              </div>
              <div className="ind-grid">
                {items.map((i) => (
                  <Link className="ind-card rv" href={`/industries/${i.slug}`} key={i.slug}>
                    <b>{i.name}</b>
                    <small>{i.blurb}</small>
                    <span className="arr" aria-hidden="true">
                      →
                    </span>
                  </Link>
                ))}
              </div>
            </section>
          );
        })}
      </div>

      <Compare
        label="Why it matters"
        title="Customers choose each trade differently."
        intro="That is why I do not use one plan for everybody."
        cols={["Type of business", "How customers choose", "What I focus on first"]}
        best={2}
        rows={[
          ["Emergency trades", "They call the first business that looks trusted and open", "Maps, opening hours, reviews and click-to-call"],
          ["Bigger home projects", "They compare photos, prices and several quotes", "Service pages, project photos and local proof"],
          ["Clinics and law firms", "They read reviews and check who will help them", "Trust, clear service pages and accurate claims"],
          ["Restaurants and hospitality", "They look at photos, menus, hours and ratings", "Profile details, photos and fresh reviews"],
          ["Repeat services", "They pick someone nearby and stay for years", "Town pages, reviews and easy booking"],
        ]}
      />
      <CardGrid
        white
        label="What is included"
        title="What every industry plan covers."
        intro="The parts are the same. The details are built around your trade."
        items={INCLUDED}
      />
      <ClientResults title="Results from two very different trades.">
        Mobile car detailing in West London and septic services in East Texas, each measured in Google&apos;s own tools.
      </ClientResults>
      <WorksWith
        white
        title="The services behind every industry plan."
        intro="Start with one, or let me combine them for your market."
        items={[
          { slug: "local-seo", why: "Get found on Google Maps and in local results for the jobs you want." },
          { slug: "ai-visibility", why: "Be one of the names people hear when they ask ChatGPT or Gemini." },
          { slug: "seo-audits", why: "See how you compare with the top three businesses in your trade." },
        ]}
      />
      <ServiceEnd
        faq={FAQ}
        faqTitle="Questions about your industry."
        guides={["roofing-storm-damage-leads", "high-value-plumbing-keywords", "hvac-seo-calendar"]}
        guidesTitle="Guides for specific trades."
        guidesIntro="Real searches, seasons and page ideas you can use today."
        cta="Don't see your niche?"
        ctaText="The same approach works for any business with local customers. Book a free audit and I will show you how customers search for your niche, and where you stand."
      />
    </>
  );
}
