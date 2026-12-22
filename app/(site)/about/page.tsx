import Image from "next/image";
import Link from "next/link";
import { ClientResults } from "@/components/HomeSections";
import { JsonLd } from "@/components/JsonLd";
import { GridMock } from "@/components/Mocks";
import {
  CardGrid,
  Explain,
  Fit,
  ServiceEnd,
  ServiceHero,
  ServiceSteps,
  type SvCard,
  TickPanel,
} from "@/components/ServiceSections";
import { SocialIcon } from "@/components/SocialIcon";
import { PERSON_SCHEMA } from "@/lib/schema";
import { type FaqItem, PROFILE_IMAGE, SITE_URL, SOCIAL, faqSchema, pageMeta } from "@/lib/site";

const TITLE = "About Ramjan Ali Akash | Local SEO & AI Search Specialist";
const DESCRIPTION =
  "Meet Ramjan Ali Akash, a Local SEO and AI visibility specialist for local businesses. I help them get found on Google, Google Maps and in AI search.";

export const metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: "/about", image: PROFILE_IMAGE });

const PRINCIPLES: SvCard[] = [
  {
    icon: "people",
    title: "One specialist, no handoffs",
    text: "The person on your call is the person doing the work. No account managers, no junior team you never meet.",
  },
  {
    icon: "shield",
    title: "You own everything",
    text: "Your Google Business Profile, website, Search Console and Analytics stay in your name. Walk away anytime with everything intact.",
  },
  {
    icon: "chart",
    title: "Plain-English reporting",
    text: "Every month you see what I changed, why, and what it did to rankings, AI mentions, calls and leads.",
  },
  {
    icon: "check",
    title: "No shortcuts",
    text: "No fake reviews, fake listings or virtual offices. They break Google's rules and put your business at risk.",
  },
  {
    icon: "clock",
    title: "Month to month",
    text: "No long contracts. Pause or cancel with a week of notice. I keep clients by getting results.",
  },
  {
    icon: "chat",
    title: "Replies within 24 hours",
    text: "Questions get answered quickly, and calls are booked in your own time zone, wherever you are.",
  },
];

const social = (label: (typeof SOCIAL)[number]["label"]) => SOCIAL.find((s) => s.label === label)!.href;

/** Places a careful client can check before getting in touch. */
const CHECKS: SvCard[] = [
  {
    icon: "star",
    title: "Client feedback",
    text: (
      <>
        Read the review on my{" "}
        <a href={social("Upwork")} target="_blank" rel="me noopener">
          Upwork profile
        </a>
        , in the client&apos;s own words.
      </>
    ),
  },
  {
    icon: "chart",
    title: "Measured work",
    text: (
      <>
        Open the <Link href="/case-studies">case studies</Link>. Each result says where the numbers come from and which
        months they cover.
      </>
    ),
  },
  {
    icon: "page",
    title: "How I write",
    text: (
      <>
        My <Link href="/editorial-policy">editorial policy</Link> explains how the guides on this site are researched,
        checked and corrected.
      </>
    ),
  },
];

/** A cross-section of local businesses, linked from "Who I work with". */
const CORE_TRADES = [
  { href: "/industries/plumbing-seo", name: "Plumbing" },
  { href: "/industries/hvac-seo", name: "HVAC" },
  { href: "/industries/roofing-seo", name: "Roofing" },
  { href: "/industries/septic-seo", name: "Septic" },
  { href: "/industries/dentist-seo", name: "Dentist" },
  { href: "/industries/personal-injury-lawyer-seo", name: "Law Firm" },
  { href: "/industries/restaurant-seo", name: "Restaurant" },
  { href: "/industries/auto-repair-seo", name: "Auto Repair" },
];

const FAQ: FaqItem[] = [
  {
    q: "Who is Ramjan Ali Akash?",
    a: "Ramjan Ali Akash is a Local SEO and AI visibility specialist based in Dhaka, Bangladesh. The work covers Google Business Profile, local rankings, websites and visibility in AI tools such as ChatGPT and Gemini, for local businesses in different countries.",
  },
  {
    q: "Will I work with you directly?",
    a: "Yes. I take the first call, do the work and answer your messages. There is no account manager in between.",
  },
  {
    q: "You are in Bangladesh. Can you work with a business in my country?",
    a: "Yes. Local SEO is done online, so I do not need to be in your town. I learn your service area, competitors and local directories, and calls are booked in your time zone.",
  },
  {
    q: "What access do you need, and is it safe?",
    a: "Usually manager access to your Google Business Profile, and access to your website and Search Console. The accounts stay in your name, and you can remove my access at any time.",
  },
  {
    q: "Which businesses do you work with?",
    a: "Businesses whose customers are nearby: home services, auto care, clinics, law firms, restaurants and other local brands. If I do not think I can help, I will say so on the first call.",
  },
];

const SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ProfilePage",
      "@id": `${SITE_URL}/about#webpage`,
      url: `${SITE_URL}/about`,
      name: TITLE,
      description: DESCRIPTION,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      mainEntity: PERSON_SCHEMA,
      primaryImageOfPage: { "@id": PERSON_SCHEMA.image["@id"] },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "About", item: `${SITE_URL}/about` },
      ],
    },
    faqSchema(FAQ),
  ],
};

export default function AboutPage() {
  return (
    <>
      <JsonLd data={SCHEMA} />
      <ServiceHero
        top
        name="About"
        title={
          <>
            Hi, I&apos;m <span className="hl">Ramjan Ali Akash</span>.
          </>
        }
        lead="I'm a Local SEO and AI visibility specialist for local businesses. I help you get found on Google, Google Maps and in AI search, and turn that visibility into qualified enquiries."
        facts={[
          { label: "What I do", value: "Local SEO, AI visibility and websites" },
          { label: "Who I help", value: "Businesses with local customers" },
          { label: "Based in", value: "Dhaka, Bangladesh (GMT+6)" },
          { label: "Reply time", value: "Within 24 hours, calls in your time zone" },
        ]}
      >
        <div className="about-photo">
          <Image
            src={PROFILE_IMAGE.url}
            alt={PROFILE_IMAGE.alt}
            width={400}
            height={432}
            priority
            unoptimized
          />
          <div className="about-social">
            <span>Follow me</span>
            <ul className="social">
              {SOCIAL.map((s) => (
                <li key={s.label}>
                  <a href={s.href} aria-label={`Ramjan Ali Akash on ${s.label}`} rel="me noopener" target="_blank">
                    <SocialIcon name={s.label} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </ServiceHero>
      <Explain
        white
        label="Who I work with"
        title="Local businesses, one growth problem."
        visual={
          <TickPanel
            title="What I do for them"
            items={[
              "Local SEO and Google Business Profile management",
              "GEO and AI visibility for ChatGPT, Gemini and AI Overviews",
              "Technical and on-page SEO for service websites",
              "Local link building and citations",
              "SEO audits with a prioritized fix list",
              "Websites designed for calls and bookings",
            ]}
          />
        }
      >
        <p>
          I work with the businesses people search for nearby, compare on the map and then call, book or visit: plumbers,
          roofers, clinics, law firms, restaurants and many more.
        </p>
        <p>
          They often do good work but are hard to find. My job is to earn them a place in the results, build trust before
          the click, and make their services clear to both people and AI tools.
        </p>
        <div className="chips">
          {CORE_TRADES.map((t) => (
            <Link className="chip" href={t.href} key={t.href}>
              {t.name} SEO
            </Link>
          ))}
          <Link className="chip" href="/industries">
            All industries →
          </Link>
        </div>
      </Explain>
      <CardGrid
        label="How I work"
        title="Simple rules, visible results."
        intro="The same promises for every client, whatever the size of the plan."
        items={PRINCIPLES}
      />
      <ClientResults white title="Results from real client work.">
        Numbers from Google Search Console and Google Business Profile, with a full write-up for each client.
      </ClientResults>
      <CardGrid
        label="Check me first"
        title="Do not just take my word for it."
        intro="Hiring someone you have never met takes trust. Here is where you can check."
        items={CHECKS}
      />
      <ServiceSteps
        white
        label="Working together"
        title="What the first month looks like."
        intro="No surprises, and nothing starts until you agree."
        items={[
          {
            title: "Free call",
            text: "We talk about your business, your area and the jobs you want more of.",
            get: "Honest advice, even if I am not the right person.",
          },
          {
            title: "Audit",
            text: "I review your Google profile, website, reviews and top three competitors.",
            get: "A clear list of what is holding you back.",
          },
          {
            title: "Plan",
            text: "I send the work, the order and the price in writing.",
            get: "A 90-day roadmap to approve or change.",
          },
          {
            title: "Work begins",
            text: "You give access, and I start with the most important fixes.",
            get: "Regular updates and a monthly report.",
          },
        ]}
      />
      <Explain label="Where I work" title="Based in Dhaka, working in your time zone." visual={<GridMock />}>
        <p>
          I work from Dhaka, Bangladesh (GMT+6) with local businesses in different markets. Most of the work happens in the
          background, and I reply within 24 hours.
        </p>
        <p>
          I do not need to live in your town to help you rank there. I check your rankings point by point across your
          service area, so we both see which streets and suburbs need work.
        </p>
        <div className="cta-row">
          <Link className="btn btn-dark btn-sm" href="/locations">
            Where I work <span className="arr">→</span>
          </Link>
          <Link className="btn btn-ghost btn-sm" href="/seo-services">
            All services
          </Link>
        </div>
      </Explain>
      <Fit
        white
        intro="Saying this up front saves us both a call."
        good={[
          "You run a real local business and want more calls and bookings",
          "You want to speak directly to the person doing the work",
          "You will ask happy customers for reviews",
          "You are ready to give it a few months",
        ]}
        bad={[
          "You want guaranteed #1 rankings by next week",
          "You want fake listings, bought links or fake reviews",
          "You need a large agency team with an office near you",
        ]}
      />
      <ServiceEnd
        faq={FAQ}
        faqTitle="Questions about working with me."
        guides={["how-to-rank-in-google-map-pack", "how-to-get-more-google-reviews", "get-recommended-by-chatgpt"]}
        guidesTitle="Guides from the work itself."
        guidesIntro="They answer the questions business owners ask me on calls."
        cta="Let's get your business found."
      />
    </>
  );
}
