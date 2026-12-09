import { DEFAULT_BLOG_COVER, blogCover } from "./blog-covers";
import { blogTopic } from "./blog-topics";
import { EDITORIAL_QUEUE } from "./editorial-queue";
import { POSTS, type TopicId } from "./posts";
import { publishedBlogs } from "./published-blogs";

/** One article card on /blog: a built-in post or a published dashboard post. */
export type ArticleSummary = {
  slug: string;
  title: string;
  excerpt: string;
  topic: TopicId;
  minutes: number | null;
  /** YYYY-MM-DD, or null when unknown. */
  date: string | null;
  thumbnail: string;
};

const words = (text: string) => text.split(/\s+/).filter(Boolean).length;
const queueMinutes = new Map(EDITORIAL_QUEUE.map((p) => [p.slug, Math.max(1, Math.round(words(p.body) / 230))]));

/**
 * Every article on the blog, newest first. Dashboard posts appear once their scheduled
 * time has passed and are filed under a topic from their title (lib/blog-topics.ts).
 */
export async function blogArticles(): Promise<ArticleSummary[]> {
  const builtIn: ArticleSummary[] = POSTS.map((p) => ({
    slug: p.slug,
    title: p.title,
    excerpt: p.excerpt,
    topic: p.topic,
    minutes: p.minutes,
    date: p.date,
    thumbnail: p.cover.thumbnail,
  }));
  const builtInSlugs = new Set(POSTS.map((p) => p.slug));
  const dashboard: ArticleSummary[] = (await publishedBlogs())
    .filter((p) => !builtInSlugs.has(p.slug))
    .map((p) => ({
      slug: p.slug,
      title: p.title,
      excerpt: p.excerpt ?? "",
      topic: blogTopic(p.slug, p.title),
      minutes: queueMinutes.get(p.slug) ?? null,
      date: p.publish_at ? new Date(p.publish_at).toISOString().slice(0, 10) : null,
      thumbnail: (blogCover(p.slug) ?? DEFAULT_BLOG_COVER).thumbnail,
    }));
  return [...dashboard, ...builtIn].sort((a, b) => (b.date ?? "").localeCompare(a.date ?? ""));
}
