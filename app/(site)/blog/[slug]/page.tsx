import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Link from "next/link";
import { notFound, permanentRedirect } from "next/navigation";
import { CtaBand } from "@/components/CtaBand";
import { JsonLd } from "@/components/JsonLd";
import { MainCta } from "@/components/MainCta";
import { PostCards } from "@/components/PostCards";
import { RETIRED_QUEUE_SLUGS } from "@/lib/editorial-queue";
import { blogCover } from "@/lib/blog-covers";
import { blogTopic } from "@/lib/blog-topics";
import { topicOf } from "@/lib/posts";
import { publishedBlog } from "@/lib/published-blogs";
import { liveHref } from "@/lib/retired-pages";
import { AVATAR, PROFILE_IMAGE, SITE_NAME, SITE_URL, pageMeta } from "@/lib/site";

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

  return (
    <>
      <JsonLd data={schema} />
      <section className="phero">
        <div className="wrap">
          <nav aria-label="Breadcrumb">
            <ol className="crumbs">
              <li>
                <Link href="/">Home</Link>
              </li>
              <li>
                <Link href="/blog">Blog</Link>
              </li>
              <li aria-current="page">{post.title}</li>
            </ol>
          </nav>
          <Link className="eyebrow" href={`/blog#topic-${topic.id}`} style={{ textDecoration: "none" }}>
            {topic.name}
          </Link>
          <h1 style={{ maxWidth: "22ch", fontSize: "clamp(34px,4.6vw,60px)" }}>{post.title}</h1>
          {post.excerpt && <p className="lead">{post.excerpt}</p>}
          <div className="ameta">
            <Link className="ameta-by" href="/about" rel="author">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={AVATAR} alt="" width={28} height={28} />
              By {SITE_NAME}
            </Link>
            <span>{minutes} min read</span>
            {date && (
              <span>
                <time dateTime={date.toISOString()}>
                  {new Intl.DateTimeFormat("en", { dateStyle: "long", timeZone: "Asia/Dhaka" }).format(date)}
                </time>
              </span>
            )}
          </div>
        </div>
      </section>
      <section className="sec tight" style={{ paddingTop: 20 }}>
        <div className="wrap art-grid">
          <article className="prose">
            {cover && (
              <figure className="article-cover">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cover.url}
                  srcSet={`${cover.thumbnail} 640w, ${cover.url} 1600w`}
                  sizes="(max-width: 760px) 100vw, 760px"
                  width={1600}
                  height={900}
                  alt={cover.alt}
                  fetchPriority="high"
                  decoding="async"
                />
              </figure>
            )}
            <Markdown
              skipHtml
              remarkPlugins={[remarkGfm]}
              components={{
                h1: ({ children }) => <h2>{children}</h2>,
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
            <aside className="author-box" aria-label="About the author">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={PROFILE_IMAGE.url}
                alt={PROFILE_IMAGE.alt}
                width={PROFILE_IMAGE.width}
                height={PROFILE_IMAGE.height}
                loading="lazy"
                decoding="async"
              />
              <div>
                <p className="author-kicker">Written by</p>
                <p className="author-name">
                  <Link href="/about" rel="author">
                    {SITE_NAME}
                  </Link>
                </p>
                <p className="author-role">Local SEO &amp; AI Visibility Specialist · Dhaka, Bangladesh</p>
                <p>
                  I help local businesses get found on Google, Google Maps and in AI search. Every guide here comes from
                  work on real Business Profiles and websites.
                </p>
                <Link className="author-more" href="/about">
                  More about me <span aria-hidden="true">→</span>
                </Link>
              </div>
            </aside>
          </article>
          <aside className="aside">
            <div className="panel">
              <h3>Free strategy call</h3>
              <p>
                I&apos;ll review your Google Business Profile, website, AI search presence and top competitors, and show
                you what to fix first.
              </p>
              <div className="article-cta">
                <MainCta />
              </div>
            </div>
            <div className="panel">
              <h3>Related service</h3>
              <p>See how I handle this for clients, what is included and what it costs.</p>
              <Link className="btn btn-ghost btn-sm" href={service.href}>
                {service.name} →
              </Link>
            </div>
          </aside>
        </div>
      </section>
      <section className="sec tight">
        <div className="wrap">
          <span className="eyebrow">Keep reading</span>
          <PostCards limit={3} style={{ marginTop: 6 }} />
        </div>
      </section>
      <CtaBand title="Want this done for your business?" />
    </>
  );
}
