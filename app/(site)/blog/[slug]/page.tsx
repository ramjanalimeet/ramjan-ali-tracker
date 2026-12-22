import { type ReactNode, isValidElement } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { ArticleFrame } from "@/components/ArticleFrame";
import { JsonLd } from "@/components/JsonLd";
import { RETIRED_QUEUE_SLUGS } from "@/lib/editorial-queue";
import { blogCover } from "@/lib/blog-covers";
import { blogTopic } from "@/lib/blog-topics";
import { topicOf } from "@/lib/posts";
import { publishedBlog } from "@/lib/published-blogs";
import { liveHref } from "@/lib/retired-pages";
import { SITE_NAME, SITE_URL, pageMeta } from "@/lib/site";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

/** Plain-text description for posts saved without an excerpt. */
const describe = (body: string) =>
  body
    .replace(/[#*_`>|[\]()-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 155);

/** Posts from the retired first queue were removed from the dashboard; send their old URLs to the blog. */
function missing(slug: string): never {
  if (RETIRED_QUEUE_SLUGS.includes(slug)) permanentRedirect("/blog");
  notFound();
}

const words = (body: string) => body.split(/\s+/).filter(Boolean).length;

/** The service a post links to first, shown in the sidebar as the related service. */
const SERVICES: Record<string, string> = {
  "/seo-services/local-seo": "Local SEO",
  "/seo-services/ai-visibility": "GEO & AI Visibility",
  "/seo-services/technical-seo": "Technical SEO",
  "/seo-services/on-page-seo": "On-Page SEO",
  "/seo-services/seo-audits": "SEO Audit",
  "/seo-services/link-building": "Link Building",
  "/seo-services/website-design": "Website Design",
};
function relatedService(body: string) {
  const found = body.match(/\]\((\/seo-services\/[a-z-]+)\)/);
  const href = found && SERVICES[found[1]] ? found[1] : "/seo-services/local-seo";
  return { href, name: SERVICES[href] };
}

/** The text inside a heading, without its formatting. */
function plain(node: ReactNode): string {
  if (Array.isArray(node)) return node.map(plain).join("");
  if (isValidElement<{ children?: ReactNode }>(node)) return plain(node.props.children);
  return typeof node === "string" || typeof node === "number" ? String(node) : "";
}

const anchor = (heading: string) =>
  heading
    .toLowerCase()
    .replace(/['’]/g, "")
    .replace(/[^\p{L}\p{N}]+/gu, "-")
    .replace(/^-|-$/g, "");

/** The main headings of a post, for its contents list. Code samples are skipped. */
const sectionsOf = (body: string) => [
  ...new Set(
    [...body.replace(/^```[\s\S]*?^```/gm, "").matchAll(/^##?\s+(.+?)\s*#*$/gm)].map((m) =>
      m[1].replace(/\[([^\]]*)\]\([^)]*\)/g, "$1").replace(/[*_`]/g, "").trim(),
    ),
  ),
];

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const post = await publishedBlog(slug);
  if (!post) missing(slug);
  const cover = blogCover(post.slug);
  return pageMeta({
    title: post.title,
    description: post.excerpt || describe(post.body),
    path: `/blog/${post.slug}`,
    type: "article",
    ...(cover ? { image: { url: cover.url, width: 1600, height: 900, alt: cover.alt } } : {}),
  });
}

export default async function DashboardBlogPage({ params }: Props) {
  const { slug } = await params;
  const post = await publishedBlog(slug);
  if (!post) missing(slug);
  const date = post.publish_at === null ? null : new Date(post.publish_at);
  const url = `${SITE_URL}/blog/${post.slug}`;
  const minutes = Math.max(1, Math.round(words(post.body) / 230));
  const service = relatedService(post.body);
  const cover = blogCover(post.slug);
  const topic = topicOf(blogTopic(post.slug, post.title));

  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "BlogPosting",
        "@id": `${url}#article`,
        headline: post.title,
        description: post.excerpt || describe(post.body),
        url,
        mainEntityOfPage: url,
        inLanguage: "en",
        wordCount: words(post.body),
        articleSection: topic.name,
        datePublished: date?.toISOString(),
        dateModified: date?.toISOString(),
        image: cover
          ? {
              "@type": "ImageObject",
              url: `${SITE_URL}${cover.url}`,
              contentUrl: `${SITE_URL}${cover.url}`,
              width: 1600,
              height: 900,
              caption: cover.alt,
            }
          : `${SITE_URL}/assets/og-image.png`,
        ...(cover ? { thumbnailUrl: `${SITE_URL}${cover.thumbnail}` } : {}),
        author: { "@type": "Person", "@id": `${SITE_URL}/#person`, name: SITE_NAME, url: `${SITE_URL}/about` },
        publisher: { "@id": `${SITE_URL}/#business` },
        isPartOf: { "@id": `${SITE_URL}/#website` },
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
          { "@type": "ListItem", position: 3, name: post.title, item: url },
        ],
      },
    ],
  };

  const sections = sectionsOf(post.body);

  return (
    <>
      <JsonLd data={schema} />
      <ArticleFrame
        slug={post.slug}
        title={post.title}
        lead={post.excerpt}
        topic={topic}
        minutes={minutes}
        date={
          date && (
            <time dateTime={date.toISOString()}>
              {new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "Asia/Dhaka" }).format(date)}
            </time>
          )
        }
        cover={cover}
        toc={
          sections.length > 2 && (
            <nav className="toc" aria-label="In this article">
              <b>In this article</b>
              <ol>
                {sections.map((s) => (
                  <li key={s}>
                    <a href={`#${anchor(s)}`}>{s}</a>
                  </li>
                ))}
              </ol>
            </nav>
          )
        }
        service={service}
      >
      <Markdown
        skipHtml
        remarkPlugins={[remarkGfm]}
        components={{
          h1: ({ children }) => <h2 id={anchor(plain(children))}>{children}</h2>,
            h2: ({ children }) => <h2 id={anchor(plain(children))}>{children}</h2>,
          table: ({ children }) => (
            <div className="table-wrap">
              <table>{children}</table>
            </div>
          ),
          a: ({ href = "", children }) =>
            href.startsWith("/") ? (
              <Link href={liveHref(href)}>{children}</Link>
            ) : (
              <a href={href} target="_blank" rel="noopener">
                {children}
              </a>
            ),
        }}
      >
        {post.body}
      </Markdown>
      </ArticleFrame>
    </>
  );
}
