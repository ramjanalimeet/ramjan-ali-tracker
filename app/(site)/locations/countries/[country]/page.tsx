import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ClientResults } from "@/components/HomeSections";
import type { IconName } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { AiMock, GridMock, MapMock } from "@/components/Mocks";
import {
  CardGrid,
  Explain,
  Section,
  ServiceEnd,
  ServiceHero,
  StartSteps,
  type SvCard,
  TickPanel,
} from "@/components/ServiceSections";
import { COUNTRY_DEEP } from "@/lib/countries-deep";
import { GLOBAL_COUNTRIES, getGlobalCountry, inCountry, slugifyPlace } from "@/lib/global-locations";
import { type FaqItem, SITE_URL, faqSchema, pageMeta } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return GLOBAL_COUNTRIES.map((country) => ({ country: country.slug }));
}

type Props = { params: Promise<{ country: string }> };

const fit = (text: string, limit = 158) => {
  if (text.length <= limit) return text;
  return `${text.slice(0, limit - 1).replace(/\s+\S*$/, "").replace(/,$/, "")}.`;
};

const titleFor = (name: string) => {
  const title = `Local SEO & AI Visibility Services in ${name}`;
  return title.length <= 60 ? title : `Local SEO & AI Visibility in ${name}`;
};

const descriptionFor = (name: string) =>
  fit(`Local SEO and AI visibility specialist for local businesses in ${name}. Improve Google Maps rankings, local leads and AI recommendations.`);

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const country = getGlobalCountry((await params).country);
  if (!country) return {};
  return pageMeta({
    title: titleFor(inCountry(country.name)),
    description: descriptionFor(inCountry(country.name)),
    path: `/locations/countries/${country.slug}`,
  });
}

export default async function CountryLocationPage({ params }: Props) {
  const country = getGlobalCountry((await params).country);
  if (!country) notFound();

  const place = inCountry(country.name);
  const url = `${SITE_URL}/locations/countries/${country.slug}`;
  const title = titleFor(inCountry(country.name));
  const description = descriptionFor(inCountry(country.name));
  const deep = COUNTRY_DEEP[country.slug];
  const neighbours = GLOBAL_COUNTRIES.filter((c) => c.slug !== country.slug);
  const faqs: FaqItem[] = [
    ...deep.faqs,
    {
      q: `Can you manage local SEO for a business in ${place}?`,
      a: `Yes. The campaign is built around the cities and customer areas the business genuinely serves in ${place}, using market-relevant search terms, listings and competitors.`,
    },
    {
      q: `Do you create a separate page for every city in ${place}?`,
      a: "Only when the business genuinely serves that city and can add useful local evidence. Each page needs its own intent, examples, service context and internal links; changing only the city name is not enough.",
    },
    {
      q: `Which businesses can use local SEO in ${place}?`,
      a: `The strategy fits local service companies, clinics, professional firms, automotive businesses, restaurants, hospitality and other businesses customers visit or contact in a defined area.`,
    },
    {
      q: `How is local SEO performance measured in ${place}?`,
      a: `Reporting combines city-level map rankings, non-brand organic clicks, calls, forms, review growth and accurate AI mentions. Each city is tracked separately so one strong market does not hide a weaker one.`,
    },
    {
      q: `Can one Google Business Profile rank across all of ${place}?`,
      a: `Usually not. Map visibility is strongly tied to the verified location and the searcher's proximity. A multi-location business needs eligible profiles and useful landing pages for its real locations; a service-area business should target only places it genuinely serves.`,
    },
  ];

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "CollectionPage",
        "@id": `${url}#webpage`,
        url,
        name: title,
        description,
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${SITE_URL}/#business` },
        mainEntity: { "@id": `${url}#service` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Locations", item: `${SITE_URL}/locations` },
          { "@type": "ListItem", position: 3, name: country.name, item: url },
        ],
      },
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: `Local SEO and AI visibility services in ${place}`,
        serviceType: ["Local SEO", "AI visibility", "Google Maps SEO"],
        description,
        url,
        provider: { "@id": `${SITE_URL}/#business` },
        areaServed: { "@type": "Country", name: country.name },
      },
      faqSchema(faqs),
    ],
  };

  return (
    <>
      <JsonLd data={schema} />
      <ServiceHero
        parent={{ name: "Locations", href: "/locations" }}
        name={country.name}
        title={
          <>
            Local SEO &amp; AI visibility in <span className="hl">{place}</span>.
          </>
        }
        lead={`I help local businesses in ${place} get found on Google Maps, in local results and in AI answers. ${country.market}`}
        facts={[
          { label: "Good fit", value: sentence(country.sectors.slice(0, 3).join(", ")) },
          { label: "Main profiles", value: country.platforms.slice(0, 3).join(", ") },
          { label: "Local directories", value: deep.directories.slice(0, 3).map((d) => d.name).join(", ") },
          { label: "Time zone", value: "Calls booked in yours, replies within 24 hours" },
        ]}
      >
        <MapMock query={`${country.sectors[0]} in ${country.mainCity}`} name="Your Business" />
      </ServiceHero>

      <Explain
        white
        label="How people search"
        title={`How customers find local businesses in ${place}.`}
        visual={
          <div className="hm-card good sv-panel rv">
            <h3>Language and listing format</h3>
            <p>{deep.language}</p>
          </div>
        }
      >
        {deep.overview.map((p) => (
          <p key={p.slice(0, 24)}>{p}</p>
        ))}
      </Explain>

      <CardGrid
        label="Directories"
        title={`Where to list a business in ${place}.`}
        intro="Customers and AI tools check these besides Google. Your name, address, phone and services should match on every one."
        items={deep.directories.map((d) => ({ icon: iconFor(d.why), title: d.name, text: d.why }))}
      />

      <Explain
        white
        flip
        label="Rules and tips"
        title={`Do it the right way in ${place}.`}
        visual={<TickPanel title="Practical tips" items={deep.tips} />}
      >
        <p>{deep.rules}</p>
        <p>This is a plain summary to help you plan, not legal advice. Check the official source before you rely on it.</p>
      </Explain>

      <Explain label="Map rankings" title="See your rankings area by area." visual={<GridMock />}>
        <p>
          One average number for {place} says very little. You can rank first near your address and not at all a few miles
          away, so I check your position point by point across the area you serve.
        </p>
        <p>
          We start with the area closest to your real location. Then we move out to places where you already work and can
          show proof.
        </p>
      </Explain>

      <Explain
        white
        flip
        label="AI visibility"
        title="Be a name AI tools can trust."
        visual={<AiMock prompt={`Who is a trusted ${country.sectors[1]} provider in ${country.mainCity}?`} name="Your Business" />}
      >
        <p>
          ChatGPT, Gemini and Google&apos;s AI Overviews compare what they find about you. Clear services, matching
          profiles, good local pages and real reviews make it easy for them to name you.
        </p>
        <p>I check the same customer questions every month and look at whether the answer about you is correct.</p>
        <div className="cta-row">
          <Link className="btn btn-ghost btn-sm" href="/seo-services/ai-visibility">
            How AI visibility works <span className="arr">→</span>
          </Link>
        </div>
      </Explain>

      <CardGrid
        label="What is included"
        title={`What I do for businesses in ${place}.`}
        intro="One plan that covers your profile, your website and your reputation."
        items={INCLUDED}
      />

      <ClientResults white title="Results from real local businesses.">
        {RESULTS_NOTE[country.slug] ??
          "These clients are in the UK and the USA. The numbers show how I work and measure, not a promise for your market."}
      </ClientResults>

      <StartSteps />

      <ServiceEnd
        whiteFaq
        faq={faqs}
        faqTitle={`${country.name} local SEO questions.`}
        guides={["service-area-pages-that-rank", "how-to-rank-in-google-map-pack", "get-recommended-by-chatgpt"]}
        guidesTitle="Learn how local search works."
        guidesIntro="Free guides you can use in any country."
        cta={`Build a stronger local presence in ${place}.`}
      >
        <Section
          white
          label="More guides"
          title={country.cities.length > 0 ? "City guide and other countries." : "Guides for other countries."}
          intro="Directories, rules and search habits are different in each market."
          link={{ href: "/locations", text: "All locations" }}
        >
          <div className="hm-three sv-plain">
            {country.cities.map((city) => (
              <Link
                className="hm-card hm-niche rv"
                href={`/locations/countries/${country.slug}/${slugifyPlace(city)}`}
                key={city}
              >
                <h3>{city}</h3>
                <p>City guide with the areas, searches and busy periods I look at first.</p>
                <span aria-hidden="true">→</span>
              </Link>
            ))}
            {neighbours.map((c) => (
              <Link className="hm-card hm-niche rv" href={`/locations/countries/${c.slug}`} key={c.slug}>
                <h3>{c.name}</h3>
                <p>{c.market}</p>
                <span aria-hidden="true">→</span>
              </Link>
            ))}
          </div>
        </Section>
      </ServiceEnd>
    </>
  );
}

const sentence = (text: string) => text.charAt(0).toUpperCase() + text.slice(1);

/** Picks an icon from what a directory is for; the first match wins. */
const DIRECTORY_ICONS: [RegExp, IconName][] = [
  [/restaurant|hotel|hospitality|travel|attraction/i, "store"],
  [/review|rating/i, "star"],
  [/trade|tradie|contractor|quote|job|hire|homeowner/i, "people"],
  [/map|navigation/i, "pin"],
  [/community|neighbo|social|facebook/i, "chat"],
];
const iconFor = (text: string): IconName => DIRECTORY_ICONS.find(([words]) => words.test(text))?.[1] ?? "list";

const INCLUDED: SvCard[] = [
  {
    icon: "store",
    title: "Google Business Profile",
    text: "Categories, services, service areas, photos and posts that match your real business.",
  },
  {
    icon: "page",
    title: "Useful local pages",
    text: "Pages for your services and main towns, with real local proof. Never the same page with the city name swapped.",
  },
  {
    icon: "list",
    title: "Matching details everywhere",
    text: "The same name, address, phone and services on your website, profiles and directories.",
  },
  {
    icon: "star",
    title: "Reviews and trust",
    text: "A simple, honest way to ask customers for reviews, plus mentions from local websites.",
  },
  {
    icon: "chat",
    title: "AI visibility",
    text: "Regular checks of what AI tools say about you, and fixes where the answer is wrong or missing.",
  },
  {
    icon: "chart",
    title: "Clear reporting",
    text: "Map rankings, search clicks, calls and forms in one plain-English report each month.",
  },
];

/** Countries with a published client case study. */
const RESULTS_NOTE: Record<string, string> = {
  "united-kingdom": "Ecoverde is a mobile car detailing business in West London. Read how its search visibility grew.",
  "united-states": "Elite Septic Service is a septic company in Lufkin and Jasper, Texas. Read how its website and Google profile bring in calls.",
};
