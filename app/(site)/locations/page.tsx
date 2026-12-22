import Link from "next/link";
import { ClientResults } from "@/components/HomeSections";
import type { IconName } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { GridMock, MapMock } from "@/components/Mocks";
import {
  CardGrid,
  Compare,
  Explain,
  Section,
  ServiceEnd,
  ServiceHero,
  ServiceSteps,
  WorksWith,
} from "@/components/ServiceSections";
import { GLOBAL_COUNTRIES } from "@/lib/global-locations";
import { REGIONS as VISIBILITY_CHANNELS } from "@/lib/locations";
import { type FaqItem, SITE_URL, faqSchema, pageMeta } from "@/lib/site";

const TITLE = "Local SEO & AI Visibility Services by Location";
const DESCRIPTION =
  "Local SEO and AI visibility specialist for local businesses. Improve Google Maps rankings, local enquiries and visibility in AI recommendations.";

export const metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: "/locations" });

const FAQ: FaqItem[] = [
  {
    q: "Which markets do you work in?",
    a: "I work with local businesses in different markets. The strategy is adapted to the search behavior, language, directories and competition around the customers you want to reach.",
  },
  {
    q: "Can you help me rank in towns where I do not have an office?",
    a: "Yes, through service area settings and useful pages for each town you serve. The map pack leans heavily on distance, so towns far from your address are won mainly through organic results and AI answers.",
  },
  {
    q: "Do you need to visit my town?",
    a: "No. Rankings, reviews, competitors and local directories can all be checked from here. What I need from you is local knowledge: the towns you serve, the jobs you want and photos of your real work.",
  },
  {
    q: "Does the time difference matter?",
    a: "No. Most of the work happens in the background, I reply within 24 hours, and calls are booked in your own time zone.",
  },
  {
    q: "What currency are your prices in?",
    a: "Plans are priced in US dollars. If you need another currency, ask on the call.",
  },
  {
    q: "Will you create listings at addresses I do not have?",
    a: "Never. Fake addresses and virtual offices break Google's rules and get listings suspended. I only work with your real business locations.",
  },
];

const SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${SITE_URL}/locations#webpage`,
      url: `${SITE_URL}/locations`,
      name: TITLE,
      description: DESCRIPTION,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@id": `${SITE_URL}/#business` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Locations", item: `${SITE_URL}/locations` },
      ],
    },
    {
      "@type": "Service",
      "@id": `${SITE_URL}/locations#service`,
      name: "Local SEO and AI visibility for local businesses",
      serviceType: ["Local SEO", "AI visibility", "Google Maps SEO"],
      description: DESCRIPTION,
      url: `${SITE_URL}/locations`,
      provider: { "@id": `${SITE_URL}/#business` },
    },
    faqSchema(FAQ),
  ],
};

const CHANNEL_ICONS: Record<(typeof VISIBILITY_CHANNELS)[number]["id"], IconName> = {
  google: "pin",
  "apple-bing": "chat",
  directories: "list",
  "market-fit": "globe",
};

export default function LocationsPage() {
  return (
    <>
      <JsonLd data={SCHEMA} />
      <ServiceHero
        top
        name="Locations"
        title={
          <>
            Local SEO &amp; AI visibility <span className="hl">for local businesses</span>.
          </>
        }
        lead="Wherever your customers are, I help them find you on Google Maps, in local results and in AI answers. Every plan is built around the towns you really serve."
        facts={[
          { label: "Where", value: "Any town where customers use Google and AI tools" },
          { label: "Country guides", value: GLOBAL_COUNTRIES.map((c) => c.name).join(", ") },
          { label: "Targeting", value: "The towns and suburbs you actually serve" },
          { label: "Time zone", value: "Calls booked in yours, replies within 24 hours" },
        ]}
      >
        <MapMock query="electrician in my town" name="Your Business" />
      </ServiceHero>
      <Section
        white
        id="countries"
        label="Country guides"
        title="Choose your country."
        intro="How local search works in each market: the directories that matter, the review rules and the way customers search. Based somewhere else? Just ask."
      >
        <div className="hm-three sv-plain">
          {GLOBAL_COUNTRIES.map((country) => (
            <Link className="hm-card hm-niche rv" href={`/locations/countries/${country.slug}`} key={country.slug}>
              <h3>{country.name}</h3>
              <p>{country.market}</p>
              <span aria-hidden="true">→</span>
            </Link>
          ))}
        </div>
        <p className="sv-note rv">
          Featured city guide: <Link href="/locations/countries/united-kingdom/london">Local SEO in London</Link>, where I
          worked with <Link href="/case-studies/ecoverde-valeting-local-seo-ai-visibility">Ecoverde Valeting</Link>.
        </p>
      </Section>
      <Explain
        label="How location targeting works"
        title="Ranked town by town, not just near your office."
        visual={<GridMock />}
      >
        <p>
          <strong>Service area.</strong> Your Google Business Profile lists the areas you really cover.
        </p>
        <p>
          <strong>Area pages.</strong> A useful page for each main town, with local jobs, photos and reviews. Never the same
          text with the town name swapped.
        </p>
        <p>
          <strong>Local listings.</strong> Matching details on the directories that matter in your country.
        </p>
        <p>
          <strong>Tracking.</strong> Map rankings checked point by point, so you see which towns you win and which need work.
        </p>
      </Explain>
      <Compare
        white
        label="What is realistic"
        title="How far can your business rank?"
        intro="Google prefers businesses close to the person searching. This is what to expect."
        cols={["Where the customer is", "Google Maps", "Normal Google results", "What I work on"]}
        best={3}
        rows={[
          ["Near your address", "Your best chance", "Good chance", "Profile, reviews and service pages"],
          ["Neighbouring towns", "Possible, and harder with distance", "Good chance with a strong page", "Town pages, local photos and links"],
          ["Far from your address", "Unlikely without a real location there", "Possible for specific services", "Useful area pages and AI answers"],
        ]}
        note="A real second location with staff can have its own Google profile. A virtual office or a friend's address can get you suspended."
      />
      <div className="sv-four">
        <CardGrid
          label="Where you need to show up"
          title="Everywhere local customers look."
          intro="Google comes first, but people also check Apple Maps, Bing, AI assistants and directories they trust."
          items={VISIBILITY_CHANNELS.map((r) => ({ icon: CHANNEL_ICONS[r.id], title: r.name, text: r.text }))}
        />
      </div>
      <ServiceSteps
        white
        label="How it works"
        title="How we choose your towns."
        intro="You know your area best. I bring the search data."
        items={[
          {
            title: "List",
            text: "You tell me the towns you serve and the jobs that pay best.",
            get: "A map of where you want customers from.",
          },
          {
            title: "Check",
            text: "I check rankings, searches and competitors in each town.",
            get: "A clear view of which towns are winnable.",
          },
          {
            title: "Build",
            text: "We start with the best towns, one strong page at a time.",
            get: "Useful pages based on your real local work.",
          },
          {
            title: "Expand",
            text: "When a town is doing well, we move on to the next.",
            get: "A monthly report, town by town.",
          },
        ]}
      />
      <ClientResults title="Two clients, two countries.">
        Ecoverde serves West London in the UK. Elite Septic Service covers Lufkin and Jasper in Texas, USA.
      </ClientResults>
      <WorksWith
        white
        title="Services for every location."
        intro="Several locations? Each can have its own profile, pages, listings and tracking in one plan."
        items={[
          { slug: "local-seo", why: "The full plan for Google Maps, local pages, reviews and listings." },
          { slug: "ai-visibility", why: "Be named when people ask AI tools who to call in your town." },
          { slug: "on-page-seo", why: "Turn thin town pages into pages that deserve to rank." },
        ]}
      />
      <ServiceEnd
        faq={FAQ}
        faqTitle="Questions about locations."
        guides={["service-area-pages-that-rank", "how-to-rank-in-google-map-pack", "local-seo-checklist-for-contractors"]}
        guidesTitle="Learn to rank in more towns."
        guidesIntro="Free guides on area pages, Google Maps and local checks."
        cta="Find out where you rank in your towns."
      />
    </>
  );
}
