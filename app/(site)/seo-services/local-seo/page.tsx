import Link from "next/link";
import { ClientResults } from "@/components/HomeSections";
import { JsonLd } from "@/components/JsonLd";
import { GridMock, MapMock } from "@/components/Mocks";
import { Head } from "@/components/SectionHead";
import {
  CardGrid,
  Compare,
  Explain,
  Fit,
  Quote,
  ServiceEnd,
  ServiceHero,
  ServiceSteps,
  Specialist,
  type SvCard,
  TickPanel,
  Timeline,
  WorksWith,
} from "@/components/ServiceSections";
import { TRADE_COUNT } from "@/lib/industries";
import { serviceSchema } from "@/lib/service-schema";
import { type FaqItem, pageMeta } from "@/lib/site";

const PATH = "/seo-services/local-seo";
const TITLE = "Local SEO Services for Local Businesses | Ramjan Ali Akash";
const DESCRIPTION =
  "Local SEO services that win map pack rankings: Google Business Profile, service and area pages, reviews, citations, local links and monthly rank tracking.";

export const metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: PATH });

const SIGNS: SvCard[] = [
  {
    icon: "pin",
    title: "Competitors own the map",
    text: "You do the better work, but the same three businesses show up every time someone searches for your service in your town.",
  },
  {
    icon: "store",
    title: "You only show up near your office",
    text: "You appear a few streets from your address, then disappear in the towns where the bigger jobs are.",
  },
  {
    icon: "call",
    title: "Calls depend on ads",
    text: "When the ad budget pauses, the phone goes quiet. Nothing on Google is bringing in calls you do not pay for.",
  },
  {
    icon: "star",
    title: "Your profile is half finished",
    text: "Wrong categories, missing services, old photos, unanswered reviews, or a suspension you never fully recovered from.",
  },
  {
    icon: "page",
    title: "One page for every service",
    text: "Your website lists everything on a single page, so Google has nothing strong to rank for each job or each town.",
  },
  {
    icon: "chart",
    title: "No idea what is working",
    text: "You paid for SEO before and got a report full of charts, but nobody could tell you how many calls it brought in.",
  },
];

const WORK: SvCard[] = [
  {
    icon: "store",
    title: "Google Business Profile",
    text: "Categories, services, service areas, photos, posts and review replies, looked after every week.",
    get: "A complete, active profile that matches your real work.",
  },
  {
    icon: "page",
    title: "Service and area pages",
    text: "Technical fixes plus a strong page for each core service and the main towns you serve.",
    get: "Pages you own, written around real searches.",
  },
  {
    icon: "star",
    title: "Reviews",
    text: "A simple way to ask every happy customer, with no filtering or rewards that break Google's rules.",
    get: "Message templates, a review link and help with replies.",
  },
  {
    icon: "list",
    title: "Citations",
    text: "Accurate, matching business details across the directories and data sources Google trusts.",
    get: "Wrong and duplicate listings corrected.",
  },
  {
    icon: "link",
    title: "Local links",
    text: "Links from suppliers, associations, sponsorships and local press that show you are known in your area.",
    get: "Every link listed in your report.",
  },
  {
    icon: "chart",
    title: "Tracking and reports",
    text: "Map rankings across your area, calls and forms, all in one short monthly report.",
    get: "A clear answer to “is it working?”",
  },
];

const TRADES = [
  { slug: "roofing-seo", name: "Roofing SEO", text: "Roof repair, replacement and storm damage searches, before the next storm season." },
  { slug: "plumbing-seo", name: "Plumbing SEO", text: "Emergency calls and high-value jobs: water heaters, repipes and sewer lines." },
  { slug: "hvac-seo", name: "HVAC SEO", text: "AC repair, heating and system replacement, with steady work in the slow seasons." },
  { slug: "septic-seo", name: "Septic SEO", text: "Pumping, inspection and installation searches across rural counties and small towns." },
  { slug: "home-services-seo", name: "Home Services SEO", text: "Electricians, garage doors, pest control, landscaping, pools, cleaning and more." },
];

const FAQ: FaqItem[] = [
  {
    q: "What is local SEO?",
    a: "Local SEO is the work that helps a business show up when people nearby search for what it sells. It covers your Google Business Profile, website, reviews, listings and local links, so you appear on Google Maps and in local results.",
  },
  {
    q: "What is the map pack?",
    a: 'The map pack is the box of three local businesses with a map that Google shows for searches like "plumber near me". It gets a large share of clicks and calls for local searches.',
  },
  {
    q: "Do I need a physical address?",
    a: "You need a real business address to verify a Google Business Profile, but service-area businesses can hide it and show the areas they serve instead.",
  },
  {
    q: "How much does local SEO cost?",
    a: "Every plan is quoted for your business after a free review of your market, with no setup fees and no long-term contract. GEO & AI Visibility can be included in the same plan.",
  },
  {
    q: "Will you post fake reviews or create extra listings?",
    a: "Never. Both break Google's rules and the FTC's rules on fake reviews, and they put your business at risk.",
  },
  {
    q: "How long until I see results?",
    a: "Profile and technical fixes are often picked up in 4 to 8 weeks. Competitive towns and new service pages usually take 3 to 6 months to settle. You see map rankings across your area in every monthly report, so progress is never a guess.",
  },
  {
    q: "Can you rank me in towns where I don't have an office?",
    a: "Map pack rankings fade with distance from your address, so the honest answer is: partly. A well-built service area, a strong page for each town and local proof from jobs there win organic results and widen how far your map ranking reaches.",
  },
  {
    q: "Do I own everything you build?",
    a: "Yes. Your Google Business Profile, website, pages, listings and reports stay in your name. If we stop working together, you keep all of it.",
  },
  {
    q: "Is local SEO better than Google Ads or Local Services Ads?",
    a: "They do different jobs. Ads buy calls today and stop when the budget stops. Local SEO takes longer but keeps bringing calls without paying per click. Many of my clients run both, then lower ad spend as organic calls grow.",
  },
];

const SCHEMA = serviceSchema({
  path: PATH,
  title: TITLE,
  description: DESCRIPTION,
  name: "Local SEO",
  includes: [
    "Google Business Profile optimization",
    "Service and area pages",
    "Review generation system",
    "Citation building and cleanup",
    "Local link building",
    "Map rank tracking and reporting",
  ],
  faq: FAQ,
});

export default function LocalSeoPage() {
  return (
    <>
      <JsonLd data={SCHEMA} />
      <ServiceHero
        name="Local SEO"
        title={
          <>
            Local SEO for <span className="hl">local businesses</span>.
          </>
        }
        lead="Rank in the Google map pack and local results for the services you sell, in the towns you serve. One specialist looks after your profile, website, reviews, listings and links."
        facts={[
          { label: "Who it is for", value: "Service companies, clinics, law firms, restaurants and local brands" },
          { label: "First moves", value: "Usually visible in 4 to 8 weeks" },
          {
            label: "Price",
            value: (
              <>
                Custom quote within 24 hours. <Link href="/contact">Get a quote</Link>
              </>
            ),
          },
          { label: "Contract", value: "Month to month, with a week of notice" },
        ]}
      >
        <MapMock query="hvac company near me" name="Your Business" />
      </ServiceHero>
      <CardGrid
        white
        label="Sound familiar?"
        title="Signs your local SEO is costing you jobs."
        intro="Most local businesses do not have a traffic problem. They are missing from the few searches that turn into calls."
        items={SIGNS}
      />
      <ClientResults title="Real calls from real local clients.">
        Numbers from Google Search Console and Google Business Profile, with the period and the method explained in each
        case study.
      </ClientResults>
      <Explain
        white
        label="In plain words"
        title="How does Google choose local businesses?"
        visual={<GridMock />}
      >
        <p>
          <strong>Local SEO helps your business show up when people nearby search for what you sell.</strong> Google says it
          looks at three things:
        </p>
        <p>
          <strong>Relevance:</strong> how well you match the search. Your categories, services, website pages and reviews
          all tell Google what you do.
        </p>
        <p>
          <strong>Distance:</strong> how far you are from the person searching. You cannot change it, but good local pages
          help you get the most from it.
        </p>
        <p>
          <strong>Prominence:</strong> how well known and trusted you are. Reviews, links and mentions across the web all
          build it.
        </p>
      </Explain>
      <CardGrid
        label="What is included"
        title="Everything that moves local rankings."
        intro="One monthly plan covering every part of local SEO, scoped to your market after the free audit."
        items={WORK}
      />
      <ServiceSteps
        white
        label="How it works"
        title="How we get you on the map."
        intro="You always know what is being worked on this month and what I need from you."
        items={[
          {
            title: "Audit",
            text: "I check your Google profile, website and reviews, and compare you with your top three competitors.",
            get: "A clear list of what is holding you back, yours to keep.",
          },
          {
            title: "Plan",
            text: "We agree which services and towns to go after first.",
            get: "One 90-day roadmap. No work starts until you approve it.",
          },
          {
            title: "Fix and build",
            text: "I clean up your profile and listings, fix the website and build the pages you need.",
            get: "A complete Google profile and clear service pages.",
          },
          {
            title: "Grow and report",
            text: "I add content, links and profile updates every month.",
            get: "A plain-English report on rankings, calls and leads.",
          },
        ]}
      />
      <Timeline
        label="What to expect"
        title="How long does local SEO take?"
        intro="Every town and trade is different. This is the usual pattern, not a guarantee."
        items={[
          { when: "Weeks 1 to 2", title: "Audit and plan", text: "The review, the priorities and access to your profile and website." },
          { when: "Weeks 3 to 8", title: "First moves", text: "Profile and technical fixes are often picked up in this window." },
          { when: "Months 3 to 6", title: "Pages settle", text: "New service and area pages usually need this long in competitive towns." },
          { when: "Month 6 onwards", title: "Steady growth", text: "Reviews, links and content add up, and your reach on the map can widen." },
        ]}
      />
      <Explain
        white
        flip
        label="Monthly reporting"
        title="A report you can read in five minutes."
        visual={
          <TickPanel
            title="What every report covers"
            items={[
              "Map pack rankings on a grid across your service area",
              "Calls, direction requests and website clicks from your profile",
              "Form leads and tracked calls from the website",
              "New reviews, rating and review replies",
              "Pages, citations and links added this month",
              "The priorities for next month, in order",
            ]}
          />
        }
      >
        <p>
          No vanity charts. Every month you get a short report that answers three questions: are we more visible, is the
          phone ringing more, and what happens next.
        </p>
        <p>
          Rankings are checked across your whole service area, not just from your office. You see which towns you win and
          which ones still need work.
        </p>
      </Explain>
      <Compare
        label="Compare"
        title="Local SEO or paying for every call?"
        intro="Ads and SEO are not rivals. But only one keeps working after you stop paying."
        link={{ href: "/blog/local-services-ads-vs-seo-for-contractors", text: "Full comparison" }}
        cols={["", "Local SEO", "Google Ads", "Local Services Ads"]}
        best={1}
        rows={[
          ["How you pay", "Flat monthly fee", "Per click", "Per lead"],
          ["Speed", "Builds over 3 to 6 months", "Same day", "Days, after screening"],
          ["When you stop", "Rankings and pages can keep working", "Calls stop", "Calls stop"],
          ["Map pack and AI answers", "Yes, organic", "Sponsored slots only", "Sponsored slots only"],
          ["Best for", "Steady, lower-cost calls long term", "Filling the calendar quickly", "Trades eligible for Local Services Ads"],
        ]}
      />
      <section className="sec hm-white" id="trades">
        <div className="wrap">
          <Head
            label="By trade"
            title="Local SEO built around your trade."
            link={{ href: "/industries", text: `See all ${TRADE_COUNT} niches` }}
          >
            Every trade has its own searches, seasons and competitors. Pick yours to see how I approach it.
          </Head>
          <div className="hm-three">
            {TRADES.map((t) => (
              <Link className="hm-card hm-niche rv" href={`/industries/${t.slug}`} key={t.slug}>
                <h3>{t.name}</h3>
                <p>{t.text}</p>
                <span aria-hidden="true">→</span>
              </Link>
            ))}
            <Link className="hm-card hm-niche rv" href="/?book">
              <h3>Another trade?</h3>
              <p>Book a free call. I will tell you honestly whether local SEO fits your business.</p>
              <span aria-hidden="true">→</span>
            </Link>
          </div>
        </div>
      </section>
      <Quote />
      <Specialist white>
        Your profile, pages, reviews and reports are all handled by one person who knows your business. When you have a
        question, you ask me directly and I reply within 24 hours.
      </Specialist>
      <Fit
        title="Who local SEO works best for."
        intro="I would rather say no up front than take on a market I cannot win for you."
        good={[
          "You serve customers in a defined area and want more calls from it",
          "You have a real address that can be verified on Google",
          "You can answer or return calls quickly",
          "You will ask happy customers for reviews",
        ]}
        bad={[
          "You want guaranteed #1 rankings in a few weeks",
          "You want virtual offices, fake listings or bought reviews",
          "You need every lead this week and cannot wait for organic growth",
        ]}
      />
      <WorksWith
        white
        title="What works well with local SEO."
        intro="These can be part of the same plan when your market needs them."
        items={[
          { slug: "ai-visibility", why: "ChatGPT, Gemini and AI Overviews use the same profile, reviews and pages to choose who to name." },
          { slug: "technical-seo", why: "Make sure the page behind your Google profile loads fast and can be found." },
          { slug: "link-building", why: "Local links build the prominence that helps you rank further from your office." },
        ]}
      />
      <ServiceEnd
        faq={FAQ}
        faqTitle="Local SEO questions."
        guides={["how-to-rank-in-google-map-pack", "how-long-does-local-seo-take", "how-much-does-local-seo-cost"]}
        guidesTitle="Learn how local SEO works."
        guidesIntro="Free guides on rankings, timing and cost, so you know what you are paying for."
        cta="Find out what is keeping you off the map."
      />
    </>
  );
}
