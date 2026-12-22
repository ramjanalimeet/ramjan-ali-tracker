import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ClientResults } from "@/components/HomeSections";
import { JsonLd } from "@/components/JsonLd";
import { AiMock, GridMock, MapMock } from "@/components/Mocks";
import {
  CardGrid,
  Explain,
  Section,
  ServiceEnd,
  ServiceHero,
  StartSteps,
  Timeline,
} from "@/components/ServiceSections";
import { COUNTRY_DEEP } from "@/lib/countries-deep";
import { GLOBAL_COUNTRIES, getGlobalCity, inCountry, slugifyPlace } from "@/lib/global-locations";
import { getCityGuide } from "@/lib/global-cities";
import { type FaqItem, SITE_URL, faqSchema, pageMeta } from "@/lib/site";

export const dynamicParams = false;

export function generateStaticParams() {
  return GLOBAL_COUNTRIES.flatMap((country) =>
    country.cities.map((city) => ({ country: country.slug, city: slugifyPlace(city) })),
  );
}

type Props = { params: Promise<{ country: string; city: string }> };

const fit = (text: string, limit = 158) => {
  if (text.length <= limit) return text;
  return `${text.slice(0, limit - 1).replace(/\s+\S*$/, "").replace(/,$/, "")}.`;
};

const titleFor = (city: string, country: string) => {
  const full = `Local SEO & AI Visibility in ${city}, ${country}`;
  if (full.length <= 60) return full;
  const shorter = `Local SEO Services in ${city} | AI Visibility`;
  return shorter.length <= 60 ? shorter : `Local SEO in ${city}, ${country}`;
};

const fallbackDescription = (city: string, country: string) => {
  const positioned = `Local SEO and AI visibility specialist for local businesses in ${city}, ${country}. Improve Google Maps rankings, local leads and AI recommendations.`;
  if (positioned.length <= 158) return positioned;
  return fit(`Local SEO and AI visibility services in ${city}, ${country}. Improve Google Maps rankings, local leads and AI recommendations.`);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { country: countrySlug, city: citySlug } = await params;
  const match = getGlobalCity(countrySlug, citySlug);
  if (!match) return {};
  const { country, city } = match;
  return pageMeta({
    title: titleFor(city, country.name),
    description: fallbackDescription(city, country.name),
    path: `/locations/countries/${country.slug}/${citySlug}`,
  });
}

export default async function GlobalCityPage({ params }: Props) {
  const { country: countrySlug, city: citySlug } = await params;
  const match = getGlobalCity(countrySlug, citySlug);
  if (!match) notFound();
  const { country, city, index } = match;
  const guide = getCityGuide(country.slug, citySlug);
  const url = `${SITE_URL}/locations/countries/${country.slug}/${citySlug}`;
  const title = titleFor(city, country.name);
  const description = fallbackDescription(city, country.name);
  const sectors =
    guide?.sectors ?? [...country.sectors.slice(index % country.sectors.length), ...country.sectors].slice(0, 3);
  const queries = guide?.queries ?? [`${sectors[0]} ${city}`, `${sectors[1]} near me`, `${sectors[2]} ${city}`];
  const otherCities = [...country.cities.slice(index + 1), ...country.cities.slice(0, index)].slice(0, 6);

  const faqs: FaqItem[] = [
    ...(guide?.faqs ?? []),
    {
      q: `Do you need an office in ${city} to rank in the map pack?`,
      a: `A verified address in or near ${city} strongly influences map rankings. Service-area businesses can hide their address and list the areas they genuinely cover, but website pages cannot replace an eligible Google Business Profile location.`,
    },
    {
      q: `How do you measure a ${city} local SEO campaign?`,
      a: `Map rankings are checked on a grid across ${city}${guide ? `, including ${guide.areas.slice(0, 2).map((a) => a.name).join(" and ")}` : ""}, alongside calls, forms, non-brand clicks, review growth and how accurately AI tools describe the business.`,
    },
  ];

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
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
          { "@type": "ListItem", position: 3, name: country.name, item: `${SITE_URL}/locations/countries/${country.slug}` },
          { "@type": "ListItem", position: 4, name: city, item: url },
        ],
      },
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name: `Local SEO and AI visibility services in ${city}, ${country.name}`,
        serviceType: ["Local SEO", "AI visibility", "Google Maps SEO"],
        description,
        url,
        provider: { "@id": `${SITE_URL}/#business` },
        areaServed: {
          "@type": "City",
          name: city,
          containedInPlace: { "@type": "Country", name: country.name },
          ...(guide ? { containsPlace: guide.areas.map((a) => ({ "@type": "Place", name: a.name })) } : {}),
        },
      },
      faqSchema(faqs),
    ],
  };

  const place = inCountry(country.name);
  const directories = COUNTRY_DEEP[country.slug].directories;

  return (
    <>
      <JsonLd data={schema} />
      <ServiceHero
        parent={[
          { name: "Locations", href: "/locations" },
          { name: country.name, href: `/locations/countries/${country.slug}` },
        ]}
        name={city}
        title={
          <>
            Local SEO &amp; AI visibility in <span className="hl">{city}</span>, {country.name}.
          </>
        }
        lead={
          guide?.lead ??
          `Win more nearby searches in ${city} with a clearer Google Business Profile, locally relevant pages, trusted reviews and consistent business information across the web.`
        }
        facts={[
          { label: "Key areas", value: guide ? guide.areas.slice(0, 3).map((a) => a.name).join(", ") : city },
          { label: "Nearby", value: guide ? guide.nearby.slice(0, 3).join(", ") : country.name },
          { label: "Most competitive", value: sectors.join(", ").replace(/^./, (c) => c.toUpperCase()) },
          { label: "Time zone", value: "Calls booked in yours, replies within 24 hours" },
        ]}
      >
        <MapMock query={queries[0]} name="Your Business" />
      </ServiceHero>

      <Explain
        white
        label={`The ${city} market`}
        title={`What local search looks like in ${city}.`}
        visual={<GridMock />}
      >
        {(guide?.profile ?? [country.market]).map((p) => (
          <p key={p.slice(0, 24)}>{p}</p>
        ))}
      </Explain>

      {guide && (
        <CardGrid
          label="Areas"
          title={`The parts of ${city} customers search by.`}
          intro="Map rankings change street by street, so I track each area on its own. These are worth checking first."
          items={[
            ...guide.areas.map((a) => ({ icon: "pin" as const, title: a.name, text: a.note })),
            {
              icon: "globe" as const,
              title: `Around ${city}`,
              text: `Nearby: ${guide.nearby.join(", ")}. These need real coverage and proof before they get their own pages.`,
            },
          ]}
        />
      )}

      <Explain
        white
        flip
        label="Search language"
        title={`How people in ${city} search.`}
        visual={
          <div className="hm-card sv-panel sv-searches rv">
            <h3>Example {city} searches</h3>
            <ul>
              {queries.map((q) => (
                <li key={q}>{q}</li>
              ))}
            </ul>
            <p>Examples. Your real list comes from keyword data for your service and area.</p>
          </div>
        }
      >
        {guide && <p>{guide.language}</p>}
        <p>
          I build your keyword list from the service, the place and the reason someone is searching. Searches that cannot
          turn into a call, booking or visit are left out.
        </p>
      </Explain>

      {guide && (
        <Timeline
          label="Busy periods"
          title={`When ${city} searches change.`}
          intro="Rankings take weeks to build, so pages, posts and review requests go in before each busy period."
          items={guide.demand.map((d) => ({ when: d.when, text: d.what }))}
        />
      )}

      <Explain
        white
        label="AI visibility"
        title={`Get named when ${city} customers ask AI.`}
        visual={<AiMock prompt={`Who are the best ${sectors[0]} in ${city}?`} name="Your Business" />}
      >
        <p>
          AI tools name the businesses they can check: the same name, services and location on the website, Google profile
          and trusted listings, backed by detailed reviews.
        </p>
        <p>I check a fixed set of {city} questions every month, so you see whether you are named and described correctly.</p>
        <div className="cta-row">
          <Link className="btn btn-ghost btn-sm" href="/seo-services/ai-visibility">
            How AI visibility works <span className="arr">→</span>
          </Link>
        </div>
      </Explain>

      <CardGrid
        label="What is included"
        title={`What I do for businesses in ${city}.`}
        intro="Everything is built around your real location and the areas you serve."
        items={[
          {
            icon: "store",
            title: "Google Business Profile",
            text: `Categories, services, service areas, photos, posts and review replies that match your real ${city} location.`,
          },
          {
            icon: "page",
            title: "Local pages",
            text: `Service and area pages${guide ? ` for places like ${guide.areas[0].name}` : ""} that answer what customers need before they get in touch.`,
          },
          {
            icon: "list",
            title: "Matching listings",
            text: (
              <>
                The same details on {directories.slice(0, 4).map((d) => d.name).join(", ")} and more.{" "}
                <Link href={`/locations/countries/${country.slug}`}>See all {country.name} directories</Link>
              </>
            ),
          },
          {
            icon: "star",
            title: "Reviews",
            text: "A simple, honest way to ask customers, so reviews mention the job and the area in their own words.",
          },
          {
            icon: "pin",
            title: "Map tracking",
            text: `Your position checked point by point across ${city}, not from one spot.`,
          },
          {
            icon: "chart",
            title: "Clear reporting",
            text: "Map rankings, calls, forms, clicks and AI mentions in one plain-English monthly report.",
          },
        ]}
      />

      <ClientResults white title="Results from real local businesses.">
        {city === "London"
          ? "Ecoverde is a mobile car detailing business in West London. Read how its search visibility grew."
          : "Measured in Google's own tools, with a full write-up for each client."}
      </ClientResults>

      <StartSteps />

      <ServiceEnd
        whiteFaq
        faq={faqs}
        faqTitle={`${city} local SEO questions.`}
        guides={["service-area-pages-that-rank", "how-to-rank-in-google-map-pack", "get-recommended-by-chatgpt"]}
        guidesTitle="Learn how local search works."
        guidesIntro="Free guides you can use in any country."
        cta={`Plan your local visibility in ${city}.`}
      >
        <Section white label="More guides" title={`More on local SEO in ${place}.`}>
          <div className="chips sv-chips rv">
            {otherCities.map((name) => (
              <Link className="chip" href={`/locations/countries/${country.slug}/${slugifyPlace(name)}`} key={name}>
                {name}
              </Link>
            ))}
            <Link className="chip" href={`/locations/countries/${country.slug}`}>
              {country.name} guide
            </Link>
            <Link className="chip" href="/locations">
              All locations
            </Link>
            <Link className="chip" href="/seo-services/local-seo">
              Local SEO service
            </Link>
          </div>
        </Section>
      </ServiceEnd>
    </>
  );
}
