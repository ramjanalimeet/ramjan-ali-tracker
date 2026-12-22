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
  WorksWith,
} from "@/components/ServiceSections";
import { serviceSchema } from "@/lib/service-schema";
import { type FaqItem, pageMeta } from "@/lib/site";

const PATH = "/seo-services/seo-audits";
const TITLE = "Local SEO Audits for Service Businesses | Ramjan Ali Akash";
const DESCRIPTION =
  "SEO and AI visibility audits for local businesses: Google Business Profile, website, citations, reviews and competitor gaps, with a prioritized fix list.";

export const metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: PATH });

const WORK: SvCard[] = [
  {
    icon: "people",
    title: "Competitor comparison",
    text: "A side-by-side look at you and the top three businesses in your map pack.",
    get: "The exact gaps between you and them.",
  },
  {
    icon: "store",
    title: "Google profile review",
    text: "Categories, services, areas, photos, posts and reviews, checked one by one.",
    get: "A list of what is wrong, missing or out of date.",
  },
  {
    icon: "globe",
    title: "Website review",
    text: "Technical health, speed, structure and how well each service page matches its search.",
    get: "The pages to fix first, and the ones to add.",
  },
  {
    icon: "pin",
    title: "Citation check",
    text: "Your name, address and phone on the directories that matter for your trade.",
    get: "Every listing that shows the wrong details.",
  },
  {
    icon: "list",
    title: "Priority fix list",
    text: "Not a hundred warnings from a tool. A short list, in the order that makes sense for your business.",
    get: "What to do, why, and what each fix involves.",
  },
  {
    icon: "chat",
    title: "Walkthrough",
    text: "I explain the findings on a call or in a recorded video, and answer your questions.",
    get: "A clear plan, even if you never hire me.",
  },
];

const FAQ: FaqItem[] = [
  {
    q: "What is an SEO audit?",
    a: "An SEO audit is a health check of everything that affects how customers find you online: your Google Business Profile, website, reviews, listings and links, compared with the competitors who rank above you. It ends with a list of fixes in order of priority.",
  },
  {
    q: "Is the free audit really free?",
    a: "Yes. It is a 30-minute review and call with no obligation. You keep the findings either way.",
  },
  {
    q: "What is the difference between the free audit and a deep audit?",
    a: "The free audit covers the biggest issues and quick wins. A deep audit is a full review of every page, link and citation, usually done at the start of a monthly plan.",
  },
  {
    q: "Can I use the audit with another SEO or my own team?",
    a: "Yes. The fix list is yours to use however you like.",
  },
  {
    q: "What do you need from me?",
    a: "Your business name, website and the main service area. Profile and Search Console access helps for a deep audit.",
  },
  {
    q: "Does the audit cover ChatGPT and other AI tools?",
    a: "Yes. I check whether AI tools name your business for the searches that matter, whether the details they give are right, and what may be stopping them from finding you.",
  },
  {
    q: "How often should I get an SEO audit?",
    a: "Once a year is enough for most small local businesses. It is also worth doing before a redesign, after a sudden drop in calls or rankings, or when you change SEO provider.",
  },
];

const SCHEMA = serviceSchema({
  path: PATH,
  title: TITLE,
  description: DESCRIPTION,
  name: "SEO Audit",
  includes: WORK.map((w) => w.title),
  faq: FAQ,
});

export default function SeoAuditsPage() {
  return (
    <>
      <JsonLd data={SCHEMA} />
      <ServiceHero
        name="SEO Audits"
        title={
          <>
            An SEO audit that tells you <span className="hl">what to fix first</span>.
          </>
        }
        lead="Not a 90-page automated PDF. A clear, human review of why competitors outrank you, and a short list of fixes in the order most likely to bring more calls."
        facts={[
          { label: "Free audit", value: "A 30-minute review of your profile, site and top competitors" },
          { label: "Deep audit", value: "Full technical, content, citation and link review" },
          { label: "Delivered as", value: "A video or call, plus a written fix list" },
          { label: "You keep", value: "The findings, whether you hire me or not" },
        ]}
      >
        <ListMock
          title="Your fix list"
          rows={[
            { name: "1. Wrong primary category", detail: "Google profile · 10 minutes", tag: "High", tone: "bad" },
            { name: "2. No page for drain cleaning", detail: "Website · new page", tag: "High", tone: "bad" },
            { name: "3. Old phone number on listings", detail: "Citations · 6 to correct", tag: "Medium", tone: "warn" },
            { name: "4. Reviews without a reply", detail: "Google profile · 14 waiting", tag: "Medium", tone: "warn" },
            { name: "5. Large photos", detail: "Website · compress", tag: "Quick win" },
          ]}
        />
      </ServiceHero>
      <Explain
        white
        label="Why it matters"
        title="Most businesses fix the wrong things first."
        visual={
          <TickPanel
            title="What the audit covers"
            items={[
              "Google Business Profile setup and activity",
              "Map pack rankings across your area",
              "Reviews: count, rating, how recent, replies",
              "Citations and matching business details",
              "Technical health and speed",
              "Service and area page coverage",
              "Backlinks compared with competitors",
              "How AI tools describe your business",
              "Tracking: calls, forms and analytics",
            ]}
          />
        }
      >
        <p>
          <strong>An SEO audit is a health check of everything that affects how customers find you online.</strong> It
          compares you with the businesses that already win the calls in your area.
        </p>
        <p>
          Without one, it is easy to spend months on blog posts when the real problem is a wrong category, or to pay for a
          new website when the old one only needed a few pages and smaller images.
        </p>
        <p>The audit puts the fixes in order: what matters most, what is a quick win, and what can wait.</p>
      </Explain>
      <CardGrid
        label="What is included"
        title="What I check, and what you get."
        intro="Six checks, written in words you can act on."
        items={WORK}
      />
      <Compare
        white
        label="Free or deep?"
        title="Which audit do you need?"
        intro="Start with the free one. It is often enough to know what to do next."
        cols={["", "Free audit", "Deep audit"]}
        best={1}
        rows={[
          ["Best for", "Finding out what is holding you back", "Planning the first months of serious work"],
          ["Google profile", "Main settings and reviews", "Every category, service, photo and review"],
          ["Website", "Key pages and speed", "Every page, plus indexing and structure"],
          ["Competitors", "Top three in your map pack", "Pages, reviews, links and citations compared"],
          ["You receive", "A 30-minute call and the main fixes", "A full written fix list and a walkthrough"],
          ["Price", "Free, no obligation", "Custom quote, or part of a monthly plan"],
        ]}
      />
      <ServiceSteps
        label="How it works"
        title="Four simple steps to your audit."
        intro="The free audit needs about 30 minutes of your time."
        items={[
          {
            title: "Book",
            text: "Pick a time and tell me your business name, website and service area.",
            get: "A confirmed call in your own time zone.",
          },
          {
            title: "Review",
            text: "I check your Google profile, website, reviews and top three competitors before we talk.",
            get: "A person looking, not only a tool.",
          },
          {
            title: "Walk through",
            text: "I show you what I found on screen and explain what it means.",
            get: "Answers to your questions in plain English.",
          },
          {
            title: "Decide",
            text: "Fix it yourself, give it to your team, or ask me for a quote.",
            get: "The fix list, yours to keep either way.",
          },
        ]}
      />
      <ClientResults white title="What a client said about my audit.">
        The Upwork review here is from a technical SEO audit. Beside it are two client projects, with numbers from
        Google&apos;s own tools.
      </ClientResults>
      <Specialist title="A person reads your website, not only a tool.">
        Tools find errors, but they do not know which jobs you want more of. I look at your business the way a customer
        would, then tell you what I would do if it were mine.
      </Specialist>
      <Fit
        white
        intro="The free audit is open to any real local business."
        good={[
          "Your calls or rankings dropped and you do not know why",
          "You are paying for SEO and want a second opinion",
          "You are planning a new website",
          "You want to do the work yourself and need a clear list",
        ]}
        bad={[
          "You want a score to print, not a list to act on",
          "You need results without changing anything",
          "You do not have a business name, website or profile yet",
        ]}
      />
      <WorksWith
        title="What usually comes after an audit."
        intro="The audit shows which of these you need. Often it is only one."
        items={[
          { slug: "local-seo", why: "When the gaps are in your Google profile, reviews and local pages." },
          { slug: "technical-seo", why: "When speed, errors or missing pages are holding the site back." },
          { slug: "on-page-seo", why: "When the pages exist but do not match what customers search for." },
        ]}
      />
      <ServiceEnd
        whiteFaq
        faq={FAQ}
        faqTitle="SEO audit questions."
        guides={["local-seo-audit", "check-if-ai-recommends-your-business", "local-seo-checklist-for-contractors"]}
        guidesTitle="Prefer to check it yourself?"
        guidesIntro="These free guides walk you through the same checks."
        cta="Get your free audit and see what to fix first."
      />
    </>
  );
}
