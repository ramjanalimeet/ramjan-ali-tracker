import Link from "next/link";
import { ClientResults } from "@/components/HomeSections";
import { JsonLd } from "@/components/JsonLd";
import { AiMock } from "@/components/Mocks";
import {
  CardGrid,
  Compare,
  CompareTable,
  Explain,
  Fit,
  Quote,
  ServiceEnd,
  ServiceHero,
  ServiceSteps,
  Specialist,
  type SvCard,
  WorksWith,
} from "@/components/ServiceSections";
import { serviceSchema } from "@/lib/service-schema";
import { type FaqItem, pageMeta } from "@/lib/site";

const PATH = "/seo-services/ai-visibility";
const TITLE = "GEO & AI Visibility Services for Local Businesses | Ramjan Ali Akash";
const DESCRIPTION =
  "GEO and AI visibility for local businesses: get recommended by ChatGPT, Gemini, Perplexity, Copilot and Google AI Overviews, with monthly prompt tracking.";

export const metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: PATH });

const REASONS: SvCard[] = [
  {
    icon: "list",
    title: "Facts that disagree",
    text: "A different phone number on Yelp, an old address on a directory, services missing on Bing. AI tools avoid naming businesses they are unsure about.",
  },
  {
    icon: "page",
    title: "Pages that never answer",
    text: "Slogans instead of specifics. No towns, no price ranges, no response times, so there is nothing worth quoting.",
  },
  {
    icon: "code",
    title: "Crawlers locked out",
    text: "A robots.txt rule, firewall setting or script-heavy site stops AI and search crawlers from reading your pages at all.",
  },
  {
    icon: "star",
    title: "Thin or generic reviews",
    text: "A handful of “great job” reviews gives AI nothing to repeat. Detailed reviews that mention services and towns do.",
  },
  {
    icon: "people",
    title: "Nobody else mentions you",
    text: "No local news, trade association or supplier page names you, so the only source vouching for you is you.",
  },
  {
    icon: "pin",
    title: "Missing from Bing and Apple",
    text: "Copilot leans on Bing, and Siri uses Apple Maps. Many businesses never claim either listing.",
  },
];

const WORK: SvCard[] = [
  {
    icon: "chat",
    title: "AI visibility audit",
    text: "I ask the main AI tools the questions your customers ask, in your towns, and record who gets named and what they say.",
    get: "Your starting point, tool by tool.",
  },
  {
    icon: "store",
    title: "Profiles and listings",
    text: "Google Business Profile, Bing Places, Apple Business Connect and key directories cleaned up so every source agrees.",
    get: "The same correct facts everywhere.",
  },
  {
    icon: "page",
    title: "Answer-ready pages",
    text: "Service and area pages rewritten to answer real questions directly, with price ranges and proof from local jobs.",
    get: "Pages that customers and AI tools both understand.",
  },
  {
    icon: "code",
    title: "Schema and crawl access",
    text: "Business and service schema, fast pages, and a robots.txt that lets search and AI crawlers read your site.",
    get: "Nothing technical blocking the crawlers.",
  },
  {
    icon: "star",
    title: "Reviews and mentions",
    text: "A simple review system and local mentions that give AI tools something specific and positive to repeat.",
    get: "Message templates and a list of places to be mentioned.",
  },
  {
    icon: "chart",
    title: "Prompt tracking",
    text: "A fixed set of real customer questions, checked every month across the same tools.",
    get: "A report on where you are named and what changed.",
  },
];

const FAQ: FaqItem[] = [
  {
    q: "Is AI search replacing Google?",
    a: "Not for local businesses. Google Maps and search still drive most direct enquiries. But more customers check an AI answer first, and those answers draw on the same signals, so I work on both together.",
  },
  {
    q: "Can you guarantee ChatGPT will recommend me?",
    a: "No. AI answers change by user, location and wording, and no one controls them. I track a fixed set of real questions every month and report how often, and how accurately, you are mentioned.",
  },
  {
    q: "How is this different from local SEO?",
    a: "It is built on local SEO. On top of that I make sure the facts about your business are consistent everywhere AI tools look, your pages answer questions clearly, and the AI crawlers can actually read your site.",
  },
  {
    q: "Which AI tools do you track?",
    a: 'Google\'s AI Overviews and AI Mode, ChatGPT, Gemini, Perplexity and Microsoft Copilot, using questions your customers really ask, like "best roofer in [city]" or "who can pump my septic tank this week".',
  },
  {
    q: "What is GEO?",
    a: "GEO stands for Generative Engine Optimization: making your business easy for AI tools to find, understand, trust and quote. For a local business it mostly means consistent facts across the web, strong reviews, clear answer-style pages and a site AI crawlers can read.",
  },
  {
    q: "How long does it take to show up in AI answers?",
    a: "Fixes to listings, pages and crawl access can show up within weeks for tools that search the web live, like Perplexity, ChatGPT search and AI Overviews. Answers that lean on older training data move slower. You see the trend in the monthly prompt report.",
  },
  {
    q: "What if an AI tool says something wrong about my business?",
    a: "That is usually a sign of a wrong or outdated source: an old listing, a closed location, a stale directory page. I trace where the wrong fact comes from, fix it at the source, and recheck the same question the next month.",
  },
  {
    q: "Can I buy GEO & AI Visibility without local SEO?",
    a: `No. AI tools lean on the same profile, reviews, listings and pages that local SEO builds, so selling one without the other would waste your money. It is quoted together with local SEO, in one plan.`,
  },
];

const SCHEMA = serviceSchema({
  path: PATH,
  title: TITLE,
  description: DESCRIPTION,
  name: "GEO & AI Visibility",
  serviceType: "Generative Engine Optimization",
  includes: WORK.map((w) => w.title),
  faq: FAQ,
});

export default function AiVisibilityPage() {
  return (
    <>
      <JsonLd data={SCHEMA} />
      <ServiceHero
        name="GEO & AI Visibility"
        title={
          <>
            Get recommended by <span className="hl">AI search</span>.
          </>
        }
        lead="When customers ask ChatGPT, Gemini, Perplexity or Google's AI Overviews who to call, your business should be one of the names they hear, with the right services, towns and reviews attached."
        facts={[
          { label: "Where", value: "AI Overviews, AI Mode, ChatGPT, Gemini, Perplexity and Copilot" },
          { label: "Built on", value: "Strong local SEO: profile, reviews, listings and pages" },
          {
            label: "Price",
            value: (
              <>
                Quoted with Local SEO in one plan. <Link href="/contact">Get a quote</Link>
              </>
            ),
          },
          { label: "Contract", value: "Month to month, with a week of notice" },
        ]}
      >
        <AiMock prompt="Which HVAC company near me has the best reviews?" name="Your Business" />
      </ServiceHero>
      <Explain
        white
        label="In plain words"
        title="What is GEO, and why does it matter?"
        visual={
          <div className="hm-card good sv-panel rv">
            <h3>What makes AI name a business</h3>
            <p>
              <strong>Clear facts.</strong> The same name, address, phone, services and hours on every listing.
            </p>
            <p>
              <strong>Real proof.</strong> Steady, genuine reviews, plus mentions from local news, suppliers and trade
              groups.
            </p>
            <p>
              <strong>Easy answers.</strong> Pages that say plainly what you do, where, how fast and roughly what it costs.
            </p>
          </div>
        }
      >
        <p>
          <strong>
            GEO, or Generative Engine Optimization, makes your business easy for AI tools to find, understand, trust and
            recommend.
          </strong>
        </p>
        <p>
          Customers now ask AI the same things they used to type into Google: “Who is the best roofer in Tampa?” The answer
          is a short list of names. If you are not on it, that customer never sees you.
        </p>
        <p>
          AI tools build the list from your Google profile and other listings, your reviews, your website and what other
          sites say about you. My job is to make sure all of them tell the same clear, true story.
        </p>
      </Explain>
      <CardGrid
        label="Why AI skips you"
        title="Why good businesses go unmentioned."
        intro="The cause is usually one of these. All of them can be worked on."
        items={REASONS}
      />
      <Compare
        white
        label="Where the answers come from"
        title="Each AI tool reads different sources."
        intro="There is no single AI index to submit to. Your facts have to be right in all of these places."
        cols={["AI tool", "Leans on", "What matters most"]}
        rows={[
          ["Google AI Overviews and AI Mode", "Google Search and Google Business Profile", "Profile, reviews, rankings and clear pages"],
          ["Gemini", "Google Search and Google Maps data", "Profile accuracy, reviews and service details"],
          ["ChatGPT", "Live web search plus training data", "Consistent listings, crawlable pages and mentions"],
          ["Microsoft Copilot", "Bing search and Bing Places", "A claimed, complete Bing Places listing"],
          ["Perplexity", "Its own live web search, with cited sources", "Answer-style pages, directories and reviews"],
        ]}
      />
      <CardGrid
        label="What is included"
        title="Everything that helps you get named."
        intro="Delivered alongside local SEO in one monthly plan, scoped to your market after the free audit."
        items={WORK}
      />
      <ClientResults white title="Named by ChatGPT and Gemini.">
        In our checks, Ecoverde was named by ChatGPT and Gemini for relevant West London car-detailing searches. The case
        study shows the work behind it.
      </ClientResults>
      <ServiceSteps
        label="How it works"
        title="From your first AI check to a monthly report."
        intro="The same questions are asked before and after the work, so you can see what changed."
        items={[
          {
            title: "Baseline",
            text: "I ask the main AI tools your customers' questions and note who is named and which sources they cite.",
            get: "A record of where you stand today.",
          },
          {
            title: "Fix the sources",
            text: "Wrong or missing facts are corrected where they live: Google, Bing, Apple, directories and your website.",
            get: "Matching details on every key listing.",
          },
          {
            title: "Build proof",
            text: "I write pages that answer questions, add schema, and help you earn detailed reviews and mentions.",
            get: "Content and proof AI tools can quote.",
          },
          {
            title: "Track",
            text: "The same fixed set of questions is checked again every month.",
            get: "A plain-English report on mentions and accuracy.",
          },
        ]}
      />
      <Explain
        white
        flip
        label="Prompt tracking"
        title="See exactly what AI says about you."
        visual={
          <div className="sv-sample rv">
            <CompareTable
              cols={["Question", "Tool", "Named?"]}
              rows={[
                ["Best septic company in [county]", "ChatGPT", "Yes, #2"],
                ["Emergency plumber open now near [town]", "AI Overviews", "Yes, #1"],
                ["Who installs heat pumps in [city]?", "Perplexity", "No"],
                ["Roofer with good reviews in [town]", "Gemini", "Yes, wrong hours"],
              ]}
            />
            <p className="sv-note">Example layout only, not client data.</p>
          </div>
        }
      >
        <p>
          Every month the same set of real customer questions is asked across the main AI tools, in the towns you serve. You
          see whether you are named, how you are described, and who is named instead.
        </p>
        <p>
          The report checks accuracy too. Being mentioned with the wrong hours, or for a service you do not offer, is a
          problem to fix, not a win.
        </p>
      </Explain>
      <Compare
        label="GEO vs SEO"
        title="Local SEO gets you ranked. GEO gets you named."
        intro="They share the same foundations. You need the first to win the second."
        link={{ href: "/blog/geo-vs-seo-home-services", text: "Read the guide" }}
        cols={["", "Local SEO", "GEO & AI Visibility"]}
        best={2}
        rows={[
          ["Goal", "Rank in the map pack and local results", "Be named and described correctly in AI answers"],
          ["Where it shows", "Google Search and Google Maps", "ChatGPT, Gemini, Perplexity, Copilot, AI Overviews"],
          ["Key signals", "Relevance, distance and prominence", "Matching facts, quotable answers, outside proof"],
          ["Measured by", "Map rankings, calls and form leads", "Mentions, accuracy and share of AI answers"],
        ]}
      />
      <Quote white />
      <Specialist title="Honest about what AI can and cannot promise.">
        Nobody controls what ChatGPT or Gemini will say, so I never sell a guaranteed mention. I check the answers, fix the
        sources behind them, and show you the result every month, good or bad.
      </Specialist>
      <Fit
        white
        intro="AI visibility is worth paying for when the basics are real."
        good={[
          "Customers compare you with others before they choose",
          "You have real reviews, or happy customers who would write one",
          "You want your business described correctly everywhere",
          "You also want to grow on Google and Maps",
        ]}
        bad={[
          "You want a guaranteed spot in ChatGPT",
          "You want AI-written pages by the hundred",
          "You want AI visibility without fixing your profile or website",
        ]}
      />
      <WorksWith
        title="What AI visibility is built on."
        intro="AI tools trust businesses with strong basics."
        items={[
          { slug: "local-seo", why: "Your Google profile, reviews and listings are the main facts AI tools rely on." },
          { slug: "on-page-seo", why: "Clear service pages give AI tools something accurate to quote." },
          { slug: "technical-seo", why: "Pages must load and be open to crawlers before any AI tool can read them." },
        ]}
      />
      <ServiceEnd
        whiteFaq
        faq={FAQ}
        faqTitle="GEO and AI visibility questions."
        guides={["check-if-ai-recommends-your-business", "get-recommended-by-chatgpt", "geo-vs-seo-home-services"]}
        guidesTitle="Learn how AI chooses who to recommend."
        guidesIntro="Free guides, including a check you can do yourself today."
        cta="Find out what AI says about your business."
      />
    </>
  );
}
