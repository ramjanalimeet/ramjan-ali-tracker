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

const PATH = "/seo-services/technical-seo";
const TITLE = "Technical SEO Services for Local Businesses | Ramjan Ali Akash";
const DESCRIPTION =
  "Technical SEO for local service businesses: site speed, Core Web Vitals, indexing, site structure and local business schema. Fixes that help rankings.";

export const metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: PATH });

const SIGNS: SvCard[] = [
  {
    icon: "search",
    title: "Pages missing from Google",
    text: "You published a service page weeks ago, but it does not show up, even when you search for its exact title.",
  },
  {
    icon: "bolt",
    title: "The site is slow on a phone",
    text: "Large photos, heavy themes and too many plugins make people wait, and many of them go back to the search results.",
  },
  {
    icon: "chart",
    title: "Traffic fell after a redesign",
    text: "Old addresses changed without redirects, so Google and your visitors now land on error pages.",
  },
];

const WORK: SvCard[] = [
  {
    icon: "search",
    title: "Full crawl",
    text: "I scan every page the way a search engine does, to find errors, duplicates, broken links and pages Google cannot reach.",
    get: "One list of every problem, sorted by how much it matters.",
  },
  {
    icon: "bolt",
    title: "Speed work",
    text: "Image compression, caching, script cleanup and theme fixes, aimed at passing Core Web Vitals on mobile.",
    get: "Before and after speed scores for your main pages.",
  },
  {
    icon: "list",
    title: "Indexing cleanup",
    text: "The pages that bring customers get indexed. Thin, duplicate and leftover pages are improved, merged or removed.",
    get: "A clean sitemap, submitted in your own Search Console.",
  },
  {
    icon: "link",
    title: "Site structure",
    text: "A clear layout of service and location pages, with internal links and redirects that point to the right place.",
    get: "Every key page within a few clicks of the home page.",
  },
  {
    icon: "code",
    title: "Schema markup",
    text: "Structured data for your business, services and questions, so Google can read who you are and where you work.",
    get: "Valid markup, checked in Google's own testing tool.",
  },
  {
    icon: "shield",
    title: "Monitoring",
    text: "Regular checks in Search Console during a monthly plan, so new errors are caught early.",
    get: "A short note on what was found and what was fixed.",
  },
];

const FAQ: FaqItem[] = [
  {
    q: "What is technical SEO in simple words?",
    a: "It is the work that lets Google open, understand and store your website, and lets visitors use it quickly on a phone. It covers speed, indexing, site structure, redirects, security and schema markup.",
  },
  {
    q: "Do I need technical SEO if my site looks fine?",
    a: "A site can look fine and still have indexing, speed or duplicate content problems. The audit shows whether there is anything worth fixing. If there is not, I will tell you.",
  },
  {
    q: "Will you need access to my website?",
    a: "Yes, admin access to the site and Search Console. Everything stays in your name and you can remove my access anytime.",
  },
  {
    q: "Could the fixes break my website?",
    a: "I take a backup before any change, work on one type of fix at a time and test the main pages and forms afterwards, so a change can be reversed if something looks wrong.",
  },
  {
    q: "Can you fix a Wix or Squarespace site?",
    a: "Yes, within what those platforms allow. Most important fixes are possible. If a platform is truly holding you back, I will tell you plainly.",
  },
  {
    q: "How fast will I see results?",
    a: "Technical fixes are often picked up within a few weeks, as Google recrawls the site. How much rankings move depends on your competition, content and reviews too.",
  },
  {
    q: "How much does technical SEO cost?",
    a: "It depends on the size and condition of the site, so I quote after a free review. You get the scope and price in writing before any work starts. It can be a one-time project or part of a monthly plan.",
  },
];

const SCHEMA = serviceSchema({
  path: PATH,
  title: TITLE,
  description: DESCRIPTION,
  name: "Technical SEO",
  includes: WORK.map((w) => w.title),
  faq: FAQ,
});

export default function TechnicalSeoPage() {
  return (
    <>
      <JsonLd data={SCHEMA} />
      <ServiceHero
        name="Technical SEO"
        title={
          <>
            Technical SEO that clears the <span className="hl">roadblocks</span>.
          </>
        }
        lead="Great content cannot rank if Google cannot reach it, or if the page takes eight seconds to load on a phone. I find and fix the technical problems holding your site back."
        facts={[
          { label: "Works with", value: "WordPress, Webflow, Wix, Squarespace and custom sites" },
          { label: "Focus", value: "Speed, indexing, structure and schema" },
          { label: "Typical timing", value: "Most fixes in the first 30 days" },
          { label: "Contract", value: "Month to month, or a one-time project" },
        ]}
      >
        <ListMock
          title="Website health check"
          rows={[
            { name: "Loading speed (LCP)", detail: "5.8 s before, 2.1 s now", tag: "Fixed" },
            { name: "Service pages in Google", detail: "All 12 pages indexed", tag: "Fixed" },
            { name: "Broken links", detail: "None left", tag: "Fixed" },
            { name: "Business schema", detail: "Valid, no errors", tag: "Fixed" },
            { name: "Duplicate town pages", detail: "4 pages to merge", tag: "Next", tone: "warn" },
          ]}
        />
      </ServiceHero>
      <CardGrid
        white
        label="Sound familiar?"
        title="Signs your website has a technical problem."
        intro="Most of these are invisible from the front of the site. You only notice that the phone is quieter than it should be."
        items={SIGNS}
      />
      <Explain
        label="In plain words"
        title="What is technical SEO?"
        visual={
          <TickPanel
            title="What I check and fix"
            items={[
              "Indexing and crawl errors in Search Console",
              "Core Web Vitals and loading speed",
              "Mobile layout and tap targets",
              "Site structure and internal links",
              "Duplicate and thin pages",
              "Redirects, broken links and 404s",
              "XML sitemap and robots.txt",
              "LocalBusiness and service schema",
              "HTTPS and security basics",
            ]}
          />
        }
      >
        <p>
          <strong>Technical SEO is the work that lets Google open, understand and store your website</strong>, and lets
          customers use it quickly on a phone.
        </p>
        <p>
          Think of your website as a shop. Content is what is on the shelves. Technical SEO makes sure the door opens, the
          lights work and people can find the right aisle.
        </p>
        <p>
          For local businesses it is often the fastest win, because a few fixes can unlock pages Google was already close
          to ranking.
        </p>
      </Explain>
      <CardGrid
        white
        label="What is included"
        title="What I do, and what you get."
        intro="Six parts, each with something you can see and check."
        items={WORK}
      />
      <Compare
        label="Core Web Vitals"
        title="The three speed scores Google measures."
        intro="Google collects these from real visitors using your site. I work until your main pages reach the good range, or tell you what is stopping them."
        cols={["Score", "What it means for a visitor", "Good", "Poor"]}
        best={2}
        rows={[
          ["LCP", "How long until the main part of the page shows", "2.5 seconds or less", "More than 4 seconds"],
          ["INP", "How quickly the page reacts to a tap", "200 milliseconds or less", "More than 500 milliseconds"],
          ["CLS", "How much the page jumps while it loads", "0.1 or less", "More than 0.25"],
        ]}
        note="Speed alone will not put you first. Google also looks at relevance, reviews and links. A fast site makes sure nothing is holding those back."
      />
      <ServiceSteps
        white
        label="How it works"
        title="From first scan to clean website."
        intro="You approve the plan before I touch the site."
        items={[
          {
            title: "Scan",
            text: "I crawl the site and check Search Console, speed and mobile layout.",
            get: "A plain-English list of what is wrong.",
          },
          {
            title: "Prioritize",
            text: "I sort the fixes by how much they affect rankings and enquiries.",
            get: "A fix order you approve, with a clear scope.",
          },
          {
            title: "Fix",
            text: "I back up the site, make the changes and test pages and forms.",
            get: "A log of every change, page by page.",
          },
          {
            title: "Check",
            text: "I ask Google to recrawl the site and measure everything again.",
            get: "A before and after comparison.",
          },
        ]}
      />
      <ClientResults title="Work that shows up in the numbers.">
        A client hired me on Upwork for a technical SEO audit. Their review is here, next to two projects measured in
        Google&apos;s own tools.
      </ClientResults>
      <Specialist white>
        I do the audit, the fixes and the reporting myself, so nothing gets lost between a salesperson, a developer and an
        SEO team. If your developer prefers to make the changes, I give them clear instructions and check the result.
      </Specialist>
      <Fit
        intro="A quick, honest check before you spend money on technical work."
        good={[
          "Your site is live and brings in fewer enquiries than it should",
          "You are planning a redesign or a move to a new platform",
          "Search Console shows errors or pages that are not indexed",
          "You can give admin access, or your developer can work with me",
        ]}
        bad={[
          "You expect speed fixes alone to beat every competitor",
          "The site is about to be replaced and nothing will be kept",
          "You want automated reports without anyone doing the fixes",
        ]}
      />
      <WorksWith
        white
        title="What works well with technical SEO."
        intro="A healthy website is the base. These build on it."
        items={[
          { slug: "on-page-seo", why: "Once Google can read your pages, make each one the best answer for its search." },
          { slug: "seo-audits", why: "Not sure the problem is technical? Start with a review of everything." },
          { slug: "website-design", why: "If the old site costs more to repair than to rebuild, start fresh with SEO built in." },
        ]}
      />
      <ServiceEnd
        faq={FAQ}
        faqTitle="Technical SEO questions."
        guides={[
          "technical-seo-for-service-business-websites",
          "local-business-schema-for-contractors",
          "local-seo-audit",
        ]}
        guidesTitle="Learn more about technical SEO."
        guidesIntro="Free guides you can use with or without me."
        cta="Find out what is slowing your website down."
      />
    </>
  );
}
