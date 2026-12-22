import Link from "next/link";
import { BlogExplorer } from "@/components/BlogExplorer";
import { CtaBand } from "@/components/CtaBand";
import type { IconName } from "@/components/Icon";
import { JsonLd } from "@/components/JsonLd";
import { CardGrid, Explain, Section, ServiceHero, TickPanel } from "@/components/ServiceSections";
import { ALL_INDUSTRIES } from "@/lib/industries";
import { POSTS, TOPICS, type TopicId, formatDate, topicOf } from "@/lib/posts";
import { blogArticles } from "@/lib/blog-articles";
import { SITE_URL, pageMeta } from "@/lib/site";

const TITLE = "Local SEO & AI Search Blog for Home Service Businesses";
const DESCRIPTION =
  "Plain-English guides on local SEO, Google Maps, GEO & AI search, technical SEO and content for roofers, plumbers, HVAC and other home service businesses.";

export const metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: "/blog" });

const featured = POSTS.find((p) => p.featured) ?? POSTS[0];
const latest = POSTS.reduce((a, b) => (a.date > b.date ? a : b)).date;
const popularTrades = ALL_INDUSTRIES.slice(0, 12);

const TOPIC_ICONS: Record<TopicId, IconName> = {
  "google-maps": "pin",
  "local-seo": "chart",
  website: "code",
  "ai-search": "chat",
  industries: "store",
  locations: "globe",
};

const SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "Blog",
      "@id": `${SITE_URL}/blog#blog`,
      url: `${SITE_URL}/blog`,
      name: TITLE,
      description: DESCRIPTION,
      inLanguage: "en",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      author: { "@id": `${SITE_URL}/#person` },
      publisher: { "@id": `${SITE_URL}/#business` },
      blogPost: POSTS.map((p) => ({
        "@type": "BlogPosting",
        "@id": `${SITE_URL}/blog/${p.slug}#article`,
        headline: p.title,
        url: `${SITE_URL}/blog/${p.slug}`,
        datePublished: p.date,
        dateModified: p.updated ?? p.date,
        articleSection: topicOf(p.topic).name,
        author: { "@id": `${SITE_URL}/#person` },
        publisher: { "@id": `${SITE_URL}/#business` },
        image: `${SITE_URL}${p.cover.url}`,
      })),
    },
    {
      "@type": "BreadcrumbList",
      "@id": `${SITE_URL}/blog#breadcrumb`,
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
      ],
    },
  ],
};

export const dynamic = "force-dynamic";

export default async function BlogPage() {
  const articles = await blogArticles();
  const activeTopics = TOPICS.filter((t) => articles.some((a) => a.topic === t.id));
  const newest = articles.find((a) => a.date)?.date ?? latest;
  const topic = topicOf(featured.topic);
  return (
    <>
      <JsonLd data={SCHEMA} />
      <ServiceHero
        top
        name="Blog"
        title={
          <>
            Local SEO &amp; AI search, <span className="hl">explained plainly</span>.
          </>
        }
        lead="Practical guides for local business owners on Google Maps, reviews, websites and AI search. No jargon, just what actually helps the phone ring."
        cta={
          <>
            <a className="btn btn-dark" href="#articles">
              Browse articles <span className="arr">→</span>
            </a>
            <Link className="btn btn-ghost" href="/?book">
              Book a free call
            </Link>
          </>
        }
        facts={[
          { label: "Articles", value: `${articles.length} in-depth guides` },
          { label: "Topics", value: activeTopics.map((t) => t.name).join(", ") },
          { label: "Written by", value: <Link href="/about">Ramjan Ali Akash</Link> },
          { label: "Latest article", value: formatDate(newest) },
        ]}
      >
        <Link className="sv-feature" href={`/blog/${featured.slug}`}>
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={featured.cover.url}
            srcSet={`${featured.cover.thumbnail} 640w, ${featured.cover.url} 1600w`}
            sizes="(max-width: 960px) 100vw, 480px"
            width={1600}
            height={900}
            alt=""
          />
          <small>
            Start here · {topic.name} · {featured.minutes} min read
          </small>
          <h2>{featured.title}</h2>
          <p>{featured.excerpt}</p>
        </Link>
      </ServiceHero>

      <Section
        white
        id="articles"
        label="All articles"
        title="Browse by topic."
        intro="Pick what you want to fix first. Every guide can be used without hiring anyone."
      >
        <div className="sv-blog">
          <BlogExplorer articles={articles} />
        </div>
      </Section>

      <div className="sv-four">
        <CardGrid
          label="Learn by service"
          title="From reading to results."
          intro="Each topic links to the service behind it, for when you would rather have it done for you."
          items={activeTopics.map((t) => {
            const n = articles.filter((a) => a.topic === t.id).length;
            return {
              icon: TOPIC_ICONS[t.id],
              title: t.name,
              text: (
                <>
                  {t.blurb}
                  <span className="topic-links">
                    <a href={`#topic-${t.id}`}>
                      {n} {n === 1 ? "article" : "articles"}
                    </a>
                    <Link href={t.service.href}>{t.service.name} →</Link>
                  </span>
                </>
              ),
            };
          })}
        />
      </div>

      <Explain
        white
        label="How I write"
        title="Why you can trust these guides."
        visual={
          <TickPanel
            title="The rules behind every article"
            items={[
              "Topics come from questions business owners really ask",
              "Facts are checked against Google and other official sources",
              "Examples are labelled as examples",
              "No sponsored posts, paid placements or affiliate links",
              "Mistakes are corrected, and the update date is shown",
            ]}
          />
        }
      >
        <p>
          I do this work for clients, so the guides come from real profiles and websites, not only from other blogs.
        </p>
        <p>
          When something is my opinion rather than a documented fact, the article says so. If you find a mistake, email me
          and I will check it.
        </p>
        <div className="cta-row">
          <Link className="btn btn-dark btn-sm" href="/editorial-policy">
            Editorial policy <span className="arr">→</span>
          </Link>
          <Link className="btn btn-ghost btn-sm" href="/about">
            About the author
          </Link>
        </div>
      </Explain>

      <Section
        label="By industry"
        title="See how it works for your trade."
        intro="The searches, AI questions and page plan for your kind of business."
        link={{ href: "/industries", text: `All ${ALL_INDUSTRIES.length} industries` }}
      >
        <div className="chips sv-chips rv">
          {popularTrades.map((t) => (
            <Link className="chip" href={`/industries/${t.slug}`} key={t.slug}>
              {t.name}
            </Link>
          ))}
        </div>
      </Section>

      <div className="hm-cta">
        <CtaBand title="Rather have it done for you?" />
      </div>
    </>
  );
}
