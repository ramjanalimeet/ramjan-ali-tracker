"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { ArticleSummary } from "@/lib/blog-articles";
import { TOPICS, TOPIC_ALIASES, type TopicId, formatDate, topicOf } from "@/lib/posts";

type Filter = TopicId | "all";

/** Cards shown before "Show more"; the rest stay in the HTML but hidden, so their images never load. */
const PAGE = 12;

const ICONS: Record<Filter, React.ReactNode> = {
  all: <path d="M4 5h7v6H4zM13 5h7v6h-7zM4 13h7v6H4zM13 13h7v6h-7z" />,
  "google-maps": (
    <>
      <path d="M12 21s-6-5.6-6-10.5a6 6 0 0 1 12 0C18 15.4 12 21 12 21z" />
      <circle cx="12" cy="10.5" r="2.2" />
    </>
  ),
  "local-seo": <path d="M4 19h16M6 16l4-5 3 3 5-7M15 7h3v3" />,
  website: (
    <>
      <rect x="3.5" y="5" width="17" height="14" rx="2" />
      <path d="M3.5 9h17M9.5 13l-2 2 2 2M14.5 13l2 2-2 2" />
    </>
  ),
  "ai-search": <path d="M12 3l1.8 4.6L18.5 9l-4.7 1.6L12 15l-1.8-4.4L5.5 9l4.7-1.4zM18 15l.8 2 2 .8-2 .7-.8 2-.8-2-2-.7 2-.8z" />,
  industries: (
    <>
      <path d="M4 11l8-6.5 8 6.5V20H4z" />
      <path d="M10 20v-5h4v5" />
    </>
  ),
  locations: (
    <>
      <circle cx="12" cy="12" r="8.5" />
      <path d="M3.5 12h17M12 3.5c2.5 2.6 3.5 5.4 3.5 8.5s-1 5.9-3.5 8.5c-2.5-2.6-3.5-5.4-3.5-8.5s1-5.9 3.5-8.5z" />
    </>
  ),
};

const small = (thumbnail: string) => (thumbnail.endsWith("-640.webp") ? thumbnail.replace("-640.webp", "-384.webp") : null);

function ArticleCard({ article, hidden }: { article: ArticleSummary; hidden: boolean }) {
  const thumb384 = small(article.thumbnail);
  return (
    <Link className="card post-card" href={`/blog/${article.slug}`} hidden={hidden}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="post-cover"
        src={article.thumbnail}
        srcSet={thumb384 ? `${thumb384} 384w, ${article.thumbnail} 640w` : undefined}
        sizes={thumb384 ? "(max-width: 760px) calc(100vw - 40px), 360px" : undefined}
        width={640}
        height={360}
        alt=""
        loading="lazy"
        decoding="async"
      />
      <span className="tag">
        {topicOf(article.topic).name}
        {article.minutes ? ` · ${article.minutes} min read` : ""}
      </span>
      <h3>{article.title}</h3>
      {article.excerpt && <p>{article.excerpt}</p>}
      <span className="post-foot">
        {article.date && <time dateTime={article.date}>{formatDate(article.date)}</time>}
        <span className="go">
          Read article <span>→</span>
        </span>
      </span>
    </Link>
  );
}

/** Article grid with category tiles. All articles are in the HTML; filtering only hides cards. */
export function BlogExplorer({ articles }: { articles: ArticleSummary[] }) {
  const [filter, setFilter] = useState<Filter>("all");
  const [limit, setLimit] = useState(PAGE);

  const choose = (id: Filter) => {
    setFilter(id);
    setLimit(PAGE);
  };

  // Topic links elsewhere on the page use #topic-<id>; old ids still work.
  useEffect(() => {
    const fromHash = () => {
      const raw = location.hash.replace("#topic-", "");
      const id = (TOPIC_ALIASES[raw] ?? raw) as TopicId;
      if (TOPICS.some((t) => t.id === id)) {
        choose(id);
        document.getElementById("articles")?.scrollIntoView({ behavior: "smooth" });
      }
    };
    fromHash();
    addEventListener("hashchange", fromHash);
    return () => removeEventListener("hashchange", fromHash);
  }, []);

  const count = (id: Filter) => (id === "all" ? articles.length : articles.filter((a) => a.topic === id).length);
  const matching = filter === "all" ? articles : articles.filter((a) => a.topic === filter);
  const topic = filter === "all" ? null : topicOf(filter);
  // Categories with no published articles yet stay hidden until their first post goes live.
  const filters = (["all", ...TOPICS.map((t) => t.id)] as Filter[]).filter((id) => count(id) > 0);
  const left = matching.length - limit;

  return (
    <>
      <div className="blog-cats" role="toolbar" aria-label="Filter articles by category">
        {filters.map((id) => (
          <button
            type="button"
            key={id}
            className={filter === id ? "blog-cat on" : "blog-cat"}
            aria-pressed={filter === id}
            onClick={() => choose(id)}
          >
            <span className="blog-cat-ic" aria-hidden="true">
              <svg viewBox="0 0 24 24" width="20" height="20">
                {ICONS[id]}
              </svg>
            </span>
            <span className="blog-cat-name">{id === "all" ? "All articles" : topicOf(id).name}</span>
            <span className="blog-cat-n">{count(id)}</span>
          </button>
        ))}
      </div>
      {topic && (
        <p className="blog-topic-note">
          {topic.blurb} <Link href={topic.service.href}>{topic.service.name} →</Link>
        </p>
      )}
      <div className="grid g3" aria-live="polite">
        {articles.map((a) => {
          const index = matching.indexOf(a);
          return <ArticleCard article={a} key={a.slug} hidden={index === -1 || index >= limit} />;
        })}
      </div>
      {left > 0 && (
        <div className="blog-more">
          <button type="button" className="btn btn-ghost" onClick={() => setLimit((n) => n + PAGE)}>
            Show more articles <span className="blog-more-n">{left} more</span>
          </button>
        </div>
      )}
      {matching.length === 0 && <p className="muted">New articles in this category are on the way.</p>}
    </>
  );
}
