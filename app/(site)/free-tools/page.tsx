import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { Icon } from "@/components/Icon";
import { Explain, Section, ServiceEnd, ServiceHero, TickPanel } from "@/components/ServiceSections";
import { ToolCards } from "@/components/ToolCards";
import { type FaqItem, SITE_URL, faqSchema, pageMeta } from "@/lib/site";
import { TOOLS, TOOLS_PATH, TOOL_GROUPS, toolPath } from "@/lib/tools";

const TITLE = "Free Local SEO Tools for Small Businesses";
const DESCRIPTION = `${TOOLS.length} free local SEO tools: Google review links, QR codes, schema, keywords, profile and AI visibility checks. No sign-up, nothing to install.`;
const URL_ = `${SITE_URL}${TOOLS_PATH}`;

export const metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: TOOLS_PATH });

const FAQ: FaqItem[] = [
  {
    q: "Are these tools really free?",
    a: "Yes. There is no trial, no account and no limit on how often you use them. I built them because clients kept asking for the same small jobs.",
  },
  {
    q: "What happens to the details I type in?",
    a: "They stay in your browser. The tools do their work on your own device and do not send your text to me or save it. When you close the page, it is gone.",
  },
  {
    q: "Do I need to know SEO to use them?",
    a: "No. Each tool starts with an example, so you can see a result before you type anything. Below it you find short steps and answers in plain English.",
  },
  {
    q: "Which tool should I start with?",
    a: "Start with the Google Business Profile Checker. It takes a few minutes and shows what to fix first. If reviews are your weak point, make your review link next.",
  },
  {
    q: "Can I use the results for my clients or my shop?",
    a: "Yes. The links, codes, texts and lists you create are yours to use, also for business.",
  },
];

const SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      "@id": `${URL_}#webpage`,
      url: URL_,
      name: TITLE,
      description: DESCRIPTION,
      inLanguage: "en",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@id": `${SITE_URL}/#business` },
      mainEntity: {
        "@type": "ItemList",
        numberOfItems: TOOLS.length,
        itemListElement: TOOLS.map((t, i) => ({
          "@type": "ListItem",
          position: i + 1,
          name: t.name,
          url: SITE_URL + toolPath(t.slug),
        })),
      },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Free Tools", item: URL_ },
      ],
    },
    faqSchema(FAQ),
  ],
};

export default function FreeToolsPage() {
  const start = TOOLS.filter((t) => t.menu).slice(0, 4);
  return (
    <>
      <JsonLd data={SCHEMA} />
      <ServiceHero
        top
        name="Free Tools"
        title={
          <>
            Free <span className="hl">local SEO tools</span> for small businesses.
          </>
        }
        lead="Small jobs that help customers find and trust you: review links, QR codes, schema, keywords and profile checks. Open a tool and use it, no account needed."
        cta={
          <>
            <a className="btn btn-dark" href="#tools">
              See all {TOOLS.length} tools <span className="arr">↓</span>
            </a>
            <Link className="btn btn-ghost" href="/?book">
              Book a free call
            </Link>
          </>
        }
        facts={[
          { label: "Tools", value: `${TOOLS.length} and all free` },
          { label: "Sign-up", value: "None, just open and use" },
          { label: "Privacy", value: "Your text stays in your browser" },
          { label: "Made by", value: <Link href="/about">Ramjan Ali Akash</Link> },
        ]}
      >
        <div className="hm-card tl-start">
          <h2>Good places to start</h2>
          <ul>
            {start.map((t) => (
              <li key={t.slug}>
                <Link href={toolPath(t.slug)}>
                  <span className="hm-icon">
                    <Icon name={t.icon} />
                  </span>
                  <span>
                    <b>{t.name}</b>
                    <small>{t.blurb}</small>
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      </ServiceHero>

      <div id="tools">
        {TOOL_GROUPS.map((g, i) => {
          const tools = TOOLS.filter((t) => t.group === g.id);
          return (
            <Section white={i % 2 === 0} label={`${tools.length} free tools`} title={`${g.name}.`} intro={g.text} id={g.id} key={g.id}>
              <ToolCards tools={tools} />
            </Section>
          );
        })}
      </div>

      <Explain
        white
        label="Why free"
        title="Why I give these away."
        visual={
          <TickPanel
            title="What you can expect"
            items={[
              "No sign-up and no email needed",
              "Your text is not sent or saved",
              "An example in every tool, so you see how it works",
              "Honest limits: each page says what the tool cannot do",
            ]}
          />
        }
      >
        <p>
          Many local businesses need a review link or a clean piece of schema, not a monthly contract. You can do these
          jobs yourself in a few minutes.
        </p>
        <p>
          If you find that the bigger work takes too much time, you know where I am. Until then, use the tools as often as
          you like.
        </p>
        <div className="cta-row">
          <Link className="btn btn-dark btn-sm" href="/blog">
            Read the guides <span className="arr">→</span>
          </Link>
          <Link className="btn btn-ghost btn-sm" href="/seo-services">
            See my services
          </Link>
        </div>
      </Explain>

      <ServiceEnd
        faq={FAQ}
        faqTitle="Questions about the tools."
        guides={["local-seo-checklist-for-contractors", "how-to-rank-in-google-map-pack", "how-to-get-more-google-reviews"]}
        guidesTitle="Guides to go with the tools."
        guidesIntro="What to do with the results, step by step."
        cta="Want me to look at it for you?"
        ctaText="Book a free call. I will review your Google profile, website and top competitors, and tell you what to fix first."
      />
    </>
  );
}
