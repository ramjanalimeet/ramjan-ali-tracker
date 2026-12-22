import { ClientResults } from "@/components/HomeSections";
import { JsonLd } from "@/components/JsonLd";
import { ListMock } from "@/components/Mocks";
import {
  CardGrid,
  Compare,
  Explain,
  Fit,
  ServiceEnd,
  ServiceHero,
  ServiceSteps,
  Specialist,
  type SvCard,
  TickPanel,
  Timeline,
  WorksWith,
} from "@/components/ServiceSections";
import { serviceSchema } from "@/lib/service-schema";
import { type FaqItem, pageMeta } from "@/lib/site";

const PATH = "/seo-services/link-building";
const TITLE = "Local Link Building for Local Businesses | Ramjan Ali Akash";
const DESCRIPTION =
  "Local link building for local businesses: relevant links from associations, sponsorships, press, partners and citations. No spam or private blog networks.";

export const metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: PATH });

const WORK: SvCard[] = [
  {
    icon: "search",
    title: "Link audit",
    text: "A review of the links you have, the links your competitors have, and any risky ones that need attention.",
    get: "A list of realistic link opportunities near you.",
  },
  {
    icon: "list",
    title: "Citations",
    text: "Accurate listings of your name, address and phone on the main directories for your trade and area.",
    get: "The same correct details wherever people find you.",
  },
  {
    icon: "people",
    title: "Relationship links",
    text: "Links you already deserve, from the suppliers you buy from, your partners and your trade associations.",
    get: "Ready-to-send messages for the people you know.",
  },
  {
    icon: "mail",
    title: "Local outreach",
    text: "I pitch local news, community sites and partners with stories and resources that are useful to their readers.",
    get: "Outreach done for you, approved by you first.",
  },
  {
    icon: "page",
    title: "Content worth linking to",
    text: "Guides and local resources that give other websites a real reason to mention you.",
    get: "Helpful pages that you own and keep.",
  },
  {
    icon: "chart",
    title: "Reporting",
    text: "Nothing is hidden behind a number. You can open and check each link yourself.",
    get: "Every link listed, with where it came from and why it matters.",
  },
];

const FAQ: FaqItem[] = [
  {
    q: "What is local link building?",
    a: "It is the work of earning links and mentions from other websites that make sense for your business, such as suppliers, trade associations, local news, event pages and community groups. They help Google see that your business is known and trusted in your area.",
  },
  {
    q: "How many links will I get per month?",
    a: "I do not sell links by the hundred. A few relevant local links a month are worth more than many spammy ones. Your report lists every link earned.",
  },
  {
    q: "Do you buy links?",
    a: "No. Buying links to improve rankings breaks Google's spam policies and puts your site at risk. Sponsorships and memberships are fine when they are real and properly marked.",
  },
  {
    q: "What are citations?",
    a: "Listings of your business name, address and phone on directories and data sources. Consistent citations help Google trust your business details.",
  },
  {
    q: "I bought cheap links in the past. Can you help?",
    a: "Yes. I start with a link audit to see what is there. Google ignores a lot of spam on its own, so I only recommend a clean-up when there is a real risk, such as a manual action in Search Console.",
  },
  {
    q: "How long until links make a difference?",
    a: "Links build up over time. They usually support rankings over months rather than weeks.",
  },
  {
    q: "How much does link building cost?",
    a: "It depends on your market and how strong your competitors' links are, so I quote after a free review. It works best inside a monthly plan. Any sponsorship or membership fee is optional and paid directly by you.",
  },
];

const SCHEMA = serviceSchema({
  path: PATH,
  title: TITLE,
  description: DESCRIPTION,
  name: "Link Building",
  serviceType: "Local link building",
  includes: WORK.map((w) => w.title),
  faq: FAQ,
});

export default function LinkBuildingPage() {
  return (
    <>
      <JsonLd data={SCHEMA} />
      <ServiceHero
        name="Link Building"
        title={
          <>
            Local links that build <span className="hl">real trust</span>.
          </>
        }
        lead="Links from other websites still tell Google who is known and trusted. For local businesses, the best ones come from real local relationships, and I help you earn them."
        facts={[
          { label: "For", value: "Local service businesses" },
          { label: "Focus", value: "Local, relevant, earned links and citations" },
          { label: "Never", value: "Private blog networks, link farms or paid spam" },
          { label: "Contract", value: "Month to month, with a week of notice" },
        ]}
      >
        <ListMock
          title="Links earned this month"
          rows={[
            { name: "Supplier's dealer page", detail: "Lists you as a local installer", tag: "Live" },
            { name: "Trade association", detail: "Member profile with your website", tag: "Live" },
            { name: "Youth team sponsor page", detail: "Your logo and link", tag: "Live" },
            { name: "Local news story", detail: "Storm safety tips, quoting you", tag: "Live" },
            { name: "Chamber of commerce", detail: "Application sent", tag: "Waiting", tone: "warn" },
          ]}
        />
      </ServiceHero>
      <Explain
        white
        label="In plain words"
        title="Why do links matter for a local business?"
        visual={
          <TickPanel
            title="Where good local links come from"
            items={[
              "Supplier and manufacturer dealer pages",
              "Trade associations and licensing bodies",
              "Chamber of commerce and business groups",
              "Local sponsorships and events",
              "Local news and community sites",
              "Industry directories and citations",
              "Partners such as realtors, builders and insurers",
              "Helpful content others want to share",
            ]}
          />
        }
      >
        <p>
          <strong>A link is like a recommendation.</strong> When a known local website points to yours, it helps Google see
          that your business is real, active and trusted.
        </p>
        <p>
          Google says local rankings depend on relevance, distance and prominence. Prominence comes partly from links and
          mentions across the web. You cannot change your distance from a customer, but you can build prominence.
        </p>
        <p>
          The trap is the cheap package: hundreds of links from sites nobody reads. At best they do nothing. At worst they
          put your website at risk.
        </p>
      </Explain>
      <Compare
        label="Know the difference"
        title="A good link or a risky one?"
        intro="Use this to check any link offer you receive, including mine."
        cols={["Question to ask", "A link worth having", "A link to avoid"]}
        best={1}
        rows={[
          ["Who runs the site?", "A real business, group or publication", "Nobody you can identify"],
          ["Does it fit your business?", "Same area, trade or customers", "Unrelated topics from around the world"],
          ["Would a customer click it?", "Yes, it could bring a visitor on its own", "No, it exists only for Google"],
          ["How was it earned?", "Membership, partnership, story or useful content", "Bought in a bundle of hundreds"],
        ]}
      />
      <CardGrid
        white
        label="What is included"
        title="What I do, and what you get."
        intro="Slow, honest work that your competitors cannot copy with a credit card."
        items={WORK}
      />
      <ServiceSteps
        label="How it works"
        title="How we earn your links."
        intro="You already know people who would link to you. I find them, write the message and follow up."
        items={[
          {
            title: "Review",
            text: "I check your links and citations, and compare them with your top three competitors.",
            get: "A clear picture of the gap.",
          },
          {
            title: "List",
            text: "We go through your suppliers, memberships, partners and local events.",
            get: "A list of links within reach, easiest first.",
          },
          {
            title: "Reach out",
            text: "I write the messages, prepare the stories and follow up politely.",
            get: "Outreach in your name, approved by you.",
          },
          {
            title: "Report",
            text: "I check that each link is live, correct and pointing to the right page.",
            get: "A monthly list you can click and verify.",
          },
        ]}
      />
      <Timeline
        white
        label="What to expect"
        title="A realistic timeline."
        intro="Every market is different, but this is how the work usually unfolds."
        items={[
          { when: "Month 1", title: "Clean base", text: "Link audit, wrong listings corrected and the first list of opportunities." },
          { when: "Months 1 to 2", title: "Easy wins", text: "Suppliers, memberships and partners who already know you." },
          { when: "Months 2 to 4", title: "Local outreach", text: "Community sites, events and local stories, a few good ones at a time." },
          { when: "Month 4 onwards", title: "Steady growth", text: "New links add up and support your rankings for the long term." },
        ]}
      />
      <ClientResults title="Results from real local clients.">
        Links are one part of the wider local SEO work. These projects show the whole picture, with the numbers and how
        they were measured.
      </ClientResults>
      <Specialist white title="Your name is on every message, so I treat it with care.">
        Outreach represents your business in your own town. I write each message for the person receiving it, you
        approve it, and I never use link sellers.
      </Specialist>
      <Fit
        intro="Links work best once the basics are in place."
        good={[
          "You are active locally, with suppliers, partners or memberships",
          "Your website and Google profile are already in decent shape",
          "You are competing in a town where others have strong links",
          "You are happy to see progress over months",
        ]}
        bad={[
          "You want a fixed number of links for a fixed price",
          "You want links from networks or bought guest posts",
          "Your website still needs basic pages or technical fixes",
        ]}
      />
      <WorksWith
        white
        title="What works well with link building."
        intro="A link is only as useful as the page it points to."
        items={[
          { slug: "local-seo", why: "Profile, reviews, pages and links together are what win the map pack." },
          { slug: "on-page-seo", why: "Give every new link a strong service page to point to." },
          { slug: "ai-visibility", why: "AI tools also look at what other websites say about you." },
        ]}
      />
      <ServiceEnd
        faq={FAQ}
        faqTitle="Link building questions."
        guides={["local-link-building-for-contractors", "how-to-rank-in-google-map-pack", "local-seo-checklist-for-contractors"]}
        guidesTitle="Build links yourself, or see how I do it."
        guidesIntro="Free guides with ideas you can start using this week."
        cta="Find out which local links are within your reach."
      />
    </>
  );
}
