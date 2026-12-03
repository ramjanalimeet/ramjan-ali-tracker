import { publishedBlogs } from "@/lib/published-blogs";
import { sitemap } from "@/lib/sitemaps";

export const dynamic = "force-dynamic";

export async function GET() {
  const posts = await publishedBlogs();
  return sitemap("post", posts.map((post) => ({
    path: `/blog/${post.slug}`,
    lastmod: new Date(post.publish_at ?? 0).toISOString().slice(0, 10),
  })));
}
