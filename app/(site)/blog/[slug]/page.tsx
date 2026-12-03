import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { publishedBlog } from "@/lib/published-blogs";
import { JsonLd } from "@/components/JsonLd";
import { SITE_NAME, SITE_URL, pageMeta } from "@/lib/site";

export const dynamic = "force-dynamic";
type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props) {
  const { slug } = await params;
  const post = await publishedBlog(slug);
  if (!post) notFound();
  return pageMeta({ title: post.title, description: post.excerpt || post.body.slice(0, 155), path: `/blog/${post.slug}`, type: "article" });
}

export default async function DashboardBlogPage({ params }: Props) {
  const post = await publishedBlog((await params).slug);
  if (!post) notFound();
  const date = post.publish_at === null ? null : new Date(post.publish_at);
  return (
    <article className="sec">
      <div className="wrap">
        <JsonLd data={{
          "@context": "https://schema.org",
          "@type": "BlogPosting",
          headline: post.title,
          description: post.excerpt,
          url: `${SITE_URL}/blog/${post.slug}`,
          datePublished: date?.toISOString(),
          author: { "@type": "Person", "@id": `${SITE_URL}/#person`, name: SITE_NAME },
        }} />
        <Link href="/blog">All articles</Link>
        <h1>{post.title}</h1>
        {post.excerpt && <p className="lead">{post.excerpt}</p>}
        {date && (
          <p className="fine">
            <Link href="/about">{SITE_NAME}</Link> · <time dateTime={date.toISOString()}>{new Intl.DateTimeFormat("en", {
              dateStyle: "medium",
              timeZone: "Asia/Dhaka",
            }).format(date)}</time>
          </p>
        )}
        <div className="prose" style={{ maxWidth: "72ch" }}>
          <Markdown skipHtml remarkPlugins={[remarkGfm]} components={{
            table: ({ children }) => <div className="table-wrap"><table>{children}</table></div>,
            p: ({ children }) => <p style={{ whiteSpace: "pre-line" }}>{children}</p>,
          }}>{post.body}</Markdown>
        </div>
      </div>
    </article>
  );
}
