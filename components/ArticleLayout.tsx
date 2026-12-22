import { Children, type ReactNode, isValidElement } from "react";
import { ArticleFrame } from "./ArticleFrame";
import { JsonLd } from "./JsonLd";
import { type Post, formatDate, topicOf } from "@/lib/posts";
import { type FaqItem, SITE_URL, faqSchema } from "@/lib/site";

/** A built-in blog article: its structured data, first step and questions inside the shared article page. */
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
  children: ReactNode;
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

  // Each article writes its own contents list; it is shown beside the text instead of inside it.
  const parts = Children.toArray(children);
  const isToc = (part: ReactNode) =>
    isValidElement<{ className?: string }>(part) && part.type === "nav" && part.props.className === "toc";

  return (
    <>
      <JsonLd data={schema} />
      <ArticleFrame
        slug={post.slug}
        title={post.title}
        lead={lead}
        topic={topic}
        minutes={post.minutes}
        date={
          <>
            Updated <time dateTime={updated}>{formatDate(updated)}</time>
          </>
        }
        cover={post.cover}
        toc={parts.find(isToc)}
        service={topic.service}
      >
        <section className="art-first" aria-labelledby="article-takeaway">
          <h2 id="article-takeaway">What to do first</h2>
          <p>{post.takeaway}</p>
        </section>
        {parts.filter((part) => !isToc(part))}
        {faq.length > 0 && (
          <section className="paa" aria-labelledby="faq">
            <h2 id="faq">People also ask</h2>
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
      </ArticleFrame>
    </>
  );
}
