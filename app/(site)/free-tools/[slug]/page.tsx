import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import type { ComponentType } from "react";
import { Icon } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { Explain, Section, ServiceEnd, TickPanel } from "@/components/ServiceSections";
import { ToolCards } from "@/components/ToolCards";
import { AiQuestions, KeywordGenerator, RoiCalculator } from "@/components/tools/planning";
import { DescriptionChecker, NapChecker, UtmBuilder } from "@/components/tools/profile";
import { ProfileChecker, QrCode, ReviewCalculator, ReviewLink, ReviewReply } from "@/components/tools/reviews";
import { ToolStage } from "@/components/tools/ui";
import { BusinessSchema, FaqSchema, RobotsTxt, SnippetPreview } from "@/components/tools/website";
import { SITE_URL, faqSchema, pageMeta } from "@/lib/site";
import { TOOL_CONTENT } from "@/lib/tool-content";
import { TOOLS, TOOLS_PATH, TOOL_GROUPS, type ToolSlug, toolPath } from "@/lib/tools";

const APPS: Record<ToolSlug, ComponentType> = {
  "google-review-link-generator": ReviewLink,
  "qr-code-generator": QrCode,
  "review-reply-generator": ReviewReply,
  "review-calculator": ReviewCalculator,
  "google-business-profile-checker": ProfileChecker,
  "business-description-checker": DescriptionChecker,
  "nap-consistency-checker": NapChecker,
  "utm-link-builder": UtmBuilder,
  "serp-snippet-preview": SnippetPreview,
  "local-business-schema-generator": BusinessSchema,
  "faq-schema-generator": FaqSchema,
  "robots-txt-generator": RobotsTxt,
  "local-keyword-generator": KeywordGenerator,
  "ai-visibility-questions": AiQuestions,
  "local-seo-roi-calculator": RoiCalculator,
};

export const dynamicParams = false;
export const generateStaticParams = () => TOOLS.map(({ slug }) => ({ slug }));

type Props = { params: Promise<{ slug: string }> };
const find = async (params: Props["params"]) => {
  const { slug } = await params;
  return TOOLS.find((t) => t.slug === slug);
};

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const tool = await find(params);
  if (!tool) return {};
  const { title, description } = TOOL_CONTENT[tool.slug];
  return pageMeta({ title, description, path: toolPath(tool.slug) });
}

export default async function ToolPage({ params }: Props) {
  const tool = await find(params);
  if (!tool) notFound();
  const c = TOOL_CONTENT[tool.slug];
  const App = APPS[tool.slug];
  const url = SITE_URL + toolPath(tool.slug);
  const group = TOOL_GROUPS.find((g) => g.id === tool.group)!;
  const [before, marked, after] = c.heading.split("*");
  // The rest of the same group first, then the next tools in the list.
  const at = TOOLS.indexOf(tool);
  const others = [...TOOLS.slice(at + 1), ...TOOLS.slice(0, at)];
  const related = [...others.filter((t) => t.group === tool.group), ...others.filter((t) => t.group !== tool.group)].slice(0, 6);

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebApplication",
        "@id": `${url}#app`,
        name: tool.name,
        url,
        description: c.description,
        applicationCategory: "BusinessApplication",
        operatingSystem: "Any",
        browserRequirements: "Requires JavaScript",
        inLanguage: "en",
        isAccessibleForFree: true,
        offers: { "@type": "Offer", price: "0", priceCurrency: "USD" },
        creator: { "@id": `${SITE_URL}/#person` },
        publisher: { "@id": `${SITE_URL}/#business` },
        isPartOf: { "@id": `${SITE_URL}/#website` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Free Tools", item: SITE_URL + TOOLS_PATH },
          { "@type": "ListItem", position: 3, name: tool.name, item: url },
        ],
      },
      faqSchema(c.faq),
    ],
  };

  return (
    <>
      <JsonLd data={schema} />
      <section className="phero tl-hero">
        <div className="wrap">
          <nav aria-label="Breadcrumb">
            <ol className="crumbs">
              <li>
                <Link href="/">Home</Link>
              </li>
              <li>
                <Link href={TOOLS_PATH}>Free Tools</Link>
              </li>
              <li aria-current="page">{tool.name}</li>
            </ol>
          </nav>
          <h1>
            {before}
            <span className="hl">{marked}</span>
            {after}
          </h1>
          <p className="lead">{c.lead}</p>
          <ToolStage>
            <App />
          </ToolStage>
          <ul className="tl-trust">
            {["Free to use", "No sign-up", "Your text stays in your browser"].map((x) => (
              <li key={x}>
                <Icon name="check" />
                {x}
              </li>
            ))}
          </ul>
          <noscript>
            <p className="tl-note">This tool needs JavaScript. Please turn it on in your browser.</p>
          </noscript>
        </div>
      </section>

      <Section white label="How to use it" title={c.how}>
        <ol className="hm-steps tl-steps">
          {c.steps.map(([title, text]) => (
            <li className="hm-card rv" key={title}>
              <h3>{title}</h3>
              <p>{text}</p>
            </li>
          ))}
        </ol>
      </Section>

      <Explain label={group.name} title={c.about.title} visual={<TickPanel title={c.tips.title} items={c.tips.items} />}>
        {c.about.text.map((p) => (
          <p key={p.slice(0, 24)}>{p}</p>
        ))}
        <div className="cta-row">
          <Link className="btn btn-ghost btn-sm" href={c.service.href}>
            {c.service.text} <span className="arr">→</span>
          </Link>
        </div>
      </Explain>

      <ServiceEnd
        whiteFaq
        faq={c.faq}
        faqTitle={c.asked}
        guides={c.guides}
        guidesTitle="Read next."
        guidesIntro="Free guides on the same subject."
        cta="Want me to look at it for you?"
        ctaText="Book a free call. I will review your Google profile, website and top competitors, and tell you what to fix first."
      >
        <Section
          white
          label="Free tools"
          title="More tools you can use now."
          link={{ href: TOOLS_PATH, text: `All ${TOOLS.length} tools` }}
        >
          <ToolCards tools={related} />
        </Section>
      </ServiceEnd>
    </>
  );
}
