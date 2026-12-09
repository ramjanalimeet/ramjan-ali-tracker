"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import type { ArticleSummary } from "@/lib/blog-articles";
import { TOPICS, type TopicId, formatDate, topicOf } from "@/lib/posts";

type Filter = TopicId | "all";

function ArticleCard({ article }: { article: ArticleSummary }) {
  return (
    <Link className="card post-card" href={`/blog/${article.slug}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        className="post-cover"
        src={article.thumbnail}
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

/** Article grid with topic filters. All articles are in the HTML; filtering only hides cards. */
export function BlogExplorer({ articles }: { articles: ArticleSummary[] }) {
  const [filter, setFilter] = useState<Filter>("all");

  // Topic links elsewhere on the page use #topic-<id>.
  useEffect(() => {
    const fromHash = () => {
      const id = location.hash.replace("#topic-", "") as TopicId;
      if (TOPICS.some((t) => t.id === id)) {
        setFilter(id);
        document.getElementById("articles")?.scrollIntoView({ behavior: "smooth" });
      }
    };
    fromHash();
    addEventListener("hashchange", fromHash);
    return () => removeEventListener("hashchange", fromHash);
  }, []);

  const count = (id: Filter) => (id === "all" ? articles.length : articles.filter((a) => a.topic === id).length);
  const shown = filter === "all" ? articles : articles.filter((a) => a.topic === filter);
  const topic = filter === "all" ? null : topicOf(filter);
  // Topics with no published articles yet stay hidden until their first post goes live.
  const filters = (["all", ...TOPICS.map((t) => t.id)] as Filter[]).filter((id) => count(id) > 0);

  return (
    <>
      <div className="blog-filter" role="toolbar" aria-label="Filter articles by topic">
        {filters.map((id) => (
          <button
            type="button"
            key={id}
            className={filter === id ? "chip on" : "chip"}
            aria-pressed={filter === id}
            onClick={() => setFilter(id)}
          >
            {id === "all" ? "All articles" : topicOf(id).name}
            <span className="n">{count(id)}</span>
          </button>
        ))}
      </div>
      {topic && (
        <p className="blog-topic-note">
          {topic.blurb} Related service: <Link href={topic.service.href}>{topic.service.name} →</Link>
        </p>
      )}
      <div className="grid g3" aria-live="polite">
        {shown.map((a) => (
          <ArticleCard article={a} key={a.slug} />
        ))}
      </div>
      {shown.length === 0 && <p className="muted">New articles on this topic are on the way.</p>}
    </>
  );
}
