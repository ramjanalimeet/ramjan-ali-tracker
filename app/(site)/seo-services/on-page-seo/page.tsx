import { ClientResults } from "@/components/HomeSections";
import { JsonLd } from "@/components/JsonLd";
import { SnippetMock } from "@/components/Mocks";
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

const PATH = "/seo-services/on-page-seo";
const TITLE = "On-Page SEO Services for Service Businesses | Ramjan Ali Akash";
const DESCRIPTION =
  "On-page SEO for local businesses: page titles, headings, service page copy, internal links and local signals that help each page rank for the right search.";

export const metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: PATH });

const SIGNS: SvCard[] = [
  {
    icon: "list",
    title: "One page lists every service",
    text: "Twenty jobs in one bullet list. Google has no strong page to show for any single one of them.",
  },
  {
    icon: "page",
    title: "Your pages all sound the same",
    text: "The same text with a different town name gives Google and customers no reason to choose any of the pages.",
  },
  {
    icon: "call",
    title: "People visit but do not call",
    text: "The page never answers what customers want to know first: the price, the wait and whether you cover their area.",
  },
];

const WORK: SvCard[] = [
  {
    icon: "search",
    title: "Keyword mapping",
    text: "Every search you want to win is matched to one page, so your own pages stop competing with each other.",
    get: "A simple map: this search, this page.",
  },
  {
    icon: "page",
    title: "Titles and headings",
    text: "Rewritten to match what people type, and to earn the click when your page appears in the results.",
    get: "New titles and descriptions for each key page.",
  },
  {
    icon: "chat",
    title: "Service page copy",
    text: "Clear text on what you do, where you do it, how long it takes and what to expect, plus the questions customers ask.",
    get: "Drafts to approve before anything goes live.",
  },
  {
    icon: "pin",
    title: "Local signals",
    text: "The towns you serve, consistent business details and proof from local jobs, on the pages where they help.",
    get: "Pages that show where you really work.",
  },
  {
    icon: "link",
    title: "Internal links",
    text: "Links that guide visitors and Google from your strongest pages to the services that earn you money.",
    get: "No important page left without a link.",
  },
  {
    icon: "phone",
    title: "Easy to contact",
    text: "Click-to-call, short forms and real reviews placed at the moment a visitor is deciding.",
    get: "A clear next step on every page.",
  },
];

const FAQ: FaqItem[] = [
  {
    q: "What is on-page SEO?",
    a: "On-page SEO is everything you can improve on the page itself: the title, headings, text, images, internal links and calls to action. The aim is one clear page for each search you want to win.",
  },
  {
    q: "Will you rewrite my whole website?",
    a: "Only the pages that matter for rankings and leads. Many pages need edits rather than full rewrites.",
  },
  {
    q: "Do I get to approve changes?",
    a: "Yes. You see and approve new copy before it goes live, especially anything about pricing, warranties or licensing.",
  },
  {
    q: "What do you need from me to write the pages?",
    a: "A short call or a few answers about how you do each job, the areas you cover and what customers usually ask. Real photos and details from your own jobs make the pages much stronger.",
  },
  {
    q: "Is keyword stuffing still a thing?",
    a: "No, and it can hurt you. Modern on-page SEO is about clear, helpful pages that match what people search for.",
  },
  {
    q: "How fast does on-page SEO work?",
    a: "Changes are often reflected within a few weeks as Google recrawls the pages. Competitive searches usually need more time, along with reviews and links.",
  },
  {
    q: "How much does on-page SEO cost?",
    a: "The price depends on how many pages need work and whether they need edits or new copy. I quote after a free review and put the page list in writing. No setup fees and no long contract.",
  },
];

const SCHEMA = serviceSchema({
  path: PATH,
  title: TITLE,
  description: DESCRIPTION,
  name: "On-Page SEO",
  includes: WORK.map((w) => w.title),
  faq: FAQ,
});

export default function OnPageSeoPage() {
  return (
    <>
      <JsonLd data={SCHEMA} />
      <ServiceHero
        name="On-Page SEO"
        title={
          <>
            On-page SEO that makes every page <span className="hl">count</span>.
          </>
        }
        lead="Each service page should target one clear search and answer it better than anyone else in your area. I improve titles, headings, copy and local signals so your pages rank and bring in calls."
        facts={[
          { label: "For", value: "Service, location and home pages" },
          { label: "Focus", value: "Relevance, clarity and enquiries" },
          { label: "Typical timing", value: "Core pages in the first 60 days" },
          { label: "Contract", value: "Month to month, with a week of notice" },
        ]}
      >
        <SnippetMock />
      </ServiceHero>
      <CardGrid
        white
        label="Sound familiar?"
        title="Signs your pages are not doing their job."
        intro="Good businesses lose customers to weaker ones simply because the other page is clearer."
        items={SIGNS}
      />
      <Explain
        label="In plain words"
        title="What is on-page SEO?"
        visual={
          <TickPanel
            title="What I improve on each page"
            items={[
              "Title tag and meta description",
              "Main heading and heading structure",
              "Service copy and customer questions",
              "Towns, service area and business details",
              "Internal links to and from the page",
              "Images, alt text and file names",
              "Calls to action and click-to-call",
              "Schema for the page type",
            ]}
          />
        }
      >
        <p>
          <strong>On-page SEO is everything you can improve on the page itself</strong>: the title, headings, text,
          images, links and calls to action.
        </p>
        <p>
          One page trying to rank for everything ranks for nothing. So each important service gets its own page, with a
          title that matches how people search and text that answers their real questions.
        </p>
        <p>
          It helps visitors as much as Google. A page that explains cost, timing and trust gets more calls from the same
          traffic.
        </p>
      </Explain>
      <CardGrid
        white
        label="What is included"
        title="What I do, and what you get."
        intro="The same six checks on every page that matters to your business."
        items={WORK}
      />
      <Compare
        label="Before and after"
        title="What a stronger service page looks like."
        intro="An example for a plumber's water heater page. The change is not about more words. It is about better answers."
        cols={["Part of the page", "Typical page", "After on-page work"]}
        best={2}
        rows={[
          ["Title", "Services | Home", "Water Heater Repair in Your Town"],
          ["Main heading", "Welcome to our website", "Water heater repair, often the same day"],
          ["Text", "“We offer quality service at great prices.”", "Common faults, repair or replace, how long it takes"],
          ["Local proof", "A list of 40 towns at the bottom", "Photos and short notes from real local jobs"],
          ["Next step", "A contact page in the menu", "A call button and a short form on the page"],
        ]}
        note="Every fact on the page comes from you. I never invent prices, licences, guarantees or reviews."
      />
      <ServiceSteps
        white
        label="How it works"
        title="From keyword list to finished pages."
        intro="Most of your time goes into one short call and approving the drafts."
        items={[
          {
            title: "Map",
            text: "I check what customers search for and which of your pages should answer it.",
            get: "A page plan, most valuable pages first.",
          },
          {
            title: "Write",
            text: "I turn your answers, photos and job details into clear page copy.",
            get: "A draft of each page to read and correct.",
          },
          {
            title: "Publish",
            text: "I add the approved copy with titles, links, images and schema.",
            get: "Live pages, tested on a phone.",
          },
          {
            title: "Improve",
            text: "I watch which searches bring people in and adjust the page.",
            get: "A report on clicks, rankings and enquiries.",
          },
        ]}
      />
      <ClientResults title="Clear pages, measured results.">
        Ecoverde&apos;s work included a clear service structure and on-page copy. Read how each project was done and
        measured.
      </ClientResults>
      <Specialist white title="Written with you, not generated in bulk.">
        I ask how you do the job, what customers worry about and what makes you different, then write it in plain words.
        You read every page before it goes live.
      </Specialist>
      <Fit
        intro="On-page work pays off most when there is a real business behind the page."
        good={[
          "You offer several services and want each one to be found",
          "You can share real details, photos and answers",
          "Your site can be edited, or your developer can help",
          "You want more enquiries, not only more visitors",
        ]}
        bad={[
          "You want hundreds of town pages with the same text",
          "You want claims or reviews that are not true",
          "Your site has major technical errors that need fixing first",
        ]}
      />
      <WorksWith
        white
        title="What works well with on-page SEO."
        intro="Strong pages go further with these beside them."
        items={[
          { slug: "technical-seo", why: "Make sure Google can reach and load the pages you are improving." },
          { slug: "local-seo", why: "Your Google profile links to these pages, so they lift each other in Maps." },
          { slug: "ai-visibility", why: "Clear answers on your pages are what AI tools quote when they recommend a business." },
        ]}
      />
      <ServiceEnd
        faq={FAQ}
        faqTitle="On-page SEO questions."
        guides={["service-area-pages-that-rank", "high-value-plumbing-keywords", "local-seo-checklist-for-contractors"]}
        guidesTitle="Learn how to build better pages."
        guidesIntro="Free guides on service pages, keywords and local checks."
        cta="Find out which of your pages should be ranking higher."
      />
    </>
  );
}
