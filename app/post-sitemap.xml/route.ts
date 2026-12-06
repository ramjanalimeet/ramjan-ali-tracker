import { publishedBlogs } from "@/lib/published-blogs";
import { POSTS } from "@/lib/posts";
import { sitemap } from "@/lib/sitemaps";

export const dynamic = "force-dynamic";

export async function GET() {
  const builtIn = new Set(POSTS.map((p) => p.slug));
  const posts = (await publishedBlogs()).filter((post) => !builtIn.has(post.slug));
  return sitemap("post", posts.map((post) => ({
    path: `/blog/${post.slug}`,
    lastmod: new Date(post.publish_at ?? 0).toISOString().slice(0, 10),
  })));
}
