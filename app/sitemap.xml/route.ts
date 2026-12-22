import { blogCover } from "@/lib/blog-covers";
import { POSTS } from "@/lib/posts";
import { publishedBlogs } from "@/lib/published-blogs";
import { SITE_URL } from "@/lib/site";
import { sitemap } from "@/lib/sitemaps";

// Articles published from the dashboard appear without a new deploy.
export const dynamic = "force-dynamic";

export async function GET() {
  const builtIn = new Set(POSTS.map((p) => p.slug));
  const posts = (await publishedBlogs()).filter((post) => !builtIn.has(post.slug));
  return sitemap(
    posts.map((post) => ({
      path: `/blog/${post.slug}`,
      lastmod: new Date(post.publish_at ?? 0).toISOString().slice(0, 10),
      images: blogCover(post.slug) ? [SITE_URL + blogCover(post.slug)!.url] : undefined,
    })),
  );
}
