import Link from "next/link";
import { CtaBand } from "./CtaBand";
import { JsonLd } from "./JsonLd";
import { PostCards } from "./PostCards";
import { RelatedLinks } from "./RelatedLinks";
import { MainCta } from "./MainCta";
import { type Post, formatDate, topicOf } from "@/lib/posts";
import { AVATAR, type FaqItem, PROFILE_IMAGE, SITE_NAME, SITE_URL, faqSchema } from "@/lib/site";

/** Page frame for a blog article: header, body, sidebar, related posts and CTA. */
export function ArticleLayout({
  post,
  lead,
  faq = [],
  children,
}: {
  post: Post;
  lead: string;
  /** Rendered at the end of the article and added as FAQPage structured data. */
  faq?: FaqItem[];
  children: React.ReactNode;
}) {
  const updated = post.updated ?? post.date;
  const url = `${SITE_URL}/blog/${post.slug}`;
  const topic = topicOf(post.topic);
  const schema = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: post.title,
        description: post.excerpt,
        inLanguage: "en",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        breadcrumb: { "@id": `${url}#breadcrumb` },
        primaryImageOfPage: { "@id": `${url}#primaryimage` },
        mainEntity: { "@id": `${url}#article` },
      },
      {
        "@type": "BreadcrumbList",
        "@id": `${url}#breadcrumb`,
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "Blog", item: `${SITE_URL}/blog` },
          { "@type": "ListItem", position: 3, name: post.title, item: url },
        ],
      },
      {
        "@type": "BlogPosting",
        "@id": `${url}#article`,
        headline: post.title,
        description: post.excerpt,
        url,
        inLanguage: "en",
        mainEntityOfPage: { "@id": `${url}#webpage` },
        isPartOf: { "@id": `${SITE_URL}/blog#blog` },
        datePublished: post.date,
        dateModified: updated,
        articleSection: topic.name,
        author: { "@id": `${SITE_URL}/#person` },
        creator: { "@id": `${SITE_URL}/#person` },
        publisher: { "@id": `${SITE_URL}/#business` },
        image: {
          "@type": "ImageObject",
          "@id": `${url}#primaryimage`,
          url: `${SITE_URL}${post.cover.url}`,
          contentUrl: `${SITE_URL}${post.cover.url}`,
          width: 1600,
          height: 900,
          caption: post.cover.alt,
        },
        thumbnailUrl: `${SITE_URL}${post.cover.thumbnail}`,
      },
      ...(faq.length ? [faqSchema(faq)] : []),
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
          <p className="lead">{lead}</p>
          <div className="ameta">
            <Link className="ameta-by" href="/about" rel="author">
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img src={AVATAR} alt="" width={28} height={28} />
              By {SITE_NAME}
            </Link>
            <span>{post.minutes} min read</span>
            <span>
              Updated <time dateTime={updated}>{formatDate(updated)}</time>
            </span>
          </div>
        </div>
      </section>
      <section className="sec tight" style={{ paddingTop: 20 }}>
        <div className="wrap art-grid">
          <article className="prose">
            <figure className="article-cover">
              <img
                src={post.cover.url}
                srcSet={`${post.cover.thumbnail} 640w, ${post.cover.url} 1600w`}
                sizes="(max-width: 760px) 100vw, 760px"
                width={1600}
                height={900}
                alt={post.cover.alt}
                fetchPriority="high"
                decoding="async"
              />
            </figure>
            <section aria-labelledby="article-takeaway">
              <h2 id="article-takeaway">What to do first</h2>
              <p>{post.takeaway}</p>
            </section>
            {children}
            {faq.length > 0 && (
              <section className="paa" aria-labelledby="faq">
                <h2 id="faq">People also ask</h2>
                <p>Real questions people search about {topic.name}, answered plainly.</p>
                <div className="faq">
                  {faq.map((f, i) => (
                    <details name="post-faq" key={f.q} open={i === 0}>
                      <summary>
                        <h3>{f.q}</h3>
                      </summary>
                      <p>{f.a}</p>
                    </details>
                  ))}
                </div>
              </section>
            )}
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
              <p>{topic.blurb}</p>
              <Link className="btn btn-ghost btn-sm" href={topic.service.href}>
                {topic.service.name} →
              </Link>
            </div>
          </aside>
        </div>
      </section>
      <section className="sec tight">
        <div className="wrap">
          <span className="eyebrow">Keep reading</span>
          <PostCards exclude={post.slug} limit={3} style={{ marginTop: 6 }} />
        </div>
      </section>
      <RelatedLinks
        page={`/blog/${post.slug}`}
        topics={[post.topic]}
        posts={0}
        industriesTitle="Guides for your trade"
      />
      <CtaBand title="Want this done for your business?" />
    </>
  );
}
