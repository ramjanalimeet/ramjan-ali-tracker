import covers from "./blog-covers.json";

export type BlogCover = { url: string; thumbnail: string; alt: string };

const COVERS = covers as Record<string, BlogCover>;

/** Fallback for dashboard posts that have no generated cover yet. */
export const DEFAULT_BLOG_COVER: BlogCover = {
  url: "/assets/og-image.png",
  thumbnail: "/assets/og-image.png",
  alt: "",
};

/**
 * Cover image for a dashboard blog post, drawn by scripts/blog-covers.mjs into
 * public/assets/blog/queue. Returns undefined when the post has no cover.
 */
export const blogCover = (slug: string): BlogCover | undefined => COVERS[slug];
