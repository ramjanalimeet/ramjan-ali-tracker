import Link from "next/link";
import type { ReactNode } from "react";
import { CtaBand } from "@/components/CtaBand";
import { GuideCards } from "@/components/HomeSections";
import { MainCta } from "@/components/MainCta";
import { Section } from "@/components/ServiceSections";
import { relatedPosts, seedOf, someIndustries } from "@/lib/links";
import type { topicOf } from "@/lib/posts";
import { AVATAR, PROFILE_IMAGE, SITE_NAME } from "@/lib/site";
import "./article.css";

type Cover = { url: string; thumbnail: string; alt: string };

/** The page around every blog article: header with cover, contents list, author, related reading and call to action. */
export function ArticleFrame({ slug, title, lead, topic, minutes, date, cover, toc, service, children }: {
  slug: string;
  title: string;
  lead?: string | null;
  topic: ReturnType<typeof topicOf>;
  minutes: number;
  /** The date line, with its `<time>`. */
  date?: ReactNode;
  cover?: Cover | null;
  /** The list of sections, shown beside the article. */
  toc?: ReactNode;
  service: { href: string; name: string };
  children: ReactNode;
}) {
  const seed = seedOf(`/blog/${slug}`);
  return (
    <>
      <section className="phero art-hero">
        <div className="wrap">
          <nav aria-label="Breadcrumb">
            <ol className="crumbs">
              <li>
                <Link href="/">Home</Link>
              </li>
              <li>
                <Link href="/blog">Blog</Link>
              </li>
              <li aria-current="page">{title}</li>
            </ol>
          </nav>
          <div className={cover ? "art-hero-grid" : undefined}>
            <div>
              <Link className="art-topic" href={`/blog#topic-${topic.id}`}>
                {topic.name}
              </Link>
              <h1>{title}</h1>
              {lead && <p className="lead">{lead}</p>}
              <div className="art-by">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={AVATAR} alt="" width={44} height={44} />
                <div>
                  <Link href="/about" rel="author">
                    {SITE_NAME}
                  </Link>
                  <span>
                    {minutes} min read{date && <> · {date}</>}
                  </span>
                </div>
              </div>
            </div>
            {cover && (
              <figure className="art-cover">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img
                  src={cover.url}
                  srcSet={`${cover.thumbnail} 640w, ${cover.url} 1600w`}
                  sizes="(max-width: 960px) 100vw, 520px"
                  width={1600}
                  height={900}
                  alt={cover.alt}
                  fetchPriority="high"
                  decoding="async"
                />
              </figure>
            )}
          </div>
        </div>
      </section>

      <section className="sec hm-white art-main">
        <div className="wrap art-cols">
          <aside className="art-side">
            {toc}
            <div className="art-call">
              <h2>Want a second opinion?</h2>
              <p>Get a free look at your Google profile, website and top competitors.</p>
              <MainCta />
            </div>
          </aside>
          <article className="prose art-body">
            {children}
            <div className="art-service">
              <div>
                <h2>Rather have it done for you?</h2>
                <p>See what is included, how it works and what you get.</p>
              </div>
              <Link className="btn btn-dark btn-sm" href={service.href}>
                {service.name} <span className="arr">→</span>
              </Link>
            </div>
            <div className="author-box" role="complementary" aria-label="About the author">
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
                <p className="author-name">
                  <Link href="/about" rel="author">
                    {SITE_NAME}
                  </Link>
                </p>
                <p className="author-role">Local SEO &amp; AI Visibility Specialist · Dhaka, Bangladesh</p>
                <p>
                  I help local businesses get found on Google, Google Maps and in AI search. My{" "}
                  <Link href="/editorial-policy">editorial policy</Link> explains how each guide is researched, checked
                  and corrected.
                </p>
                <Link className="author-more" href="/about">
                  More about me <span aria-hidden="true">→</span>
                </Link>
              </div>
            </div>
          </article>
        </div>
      </section>

      <GuideCards white={false} title="Keep reading." posts={relatedPosts([topic.id], 3, seed, slug)}>
        More plain-English guides on the same subject.
      </GuideCards>
      <Section
        white
        label="By industry"
        title="See how it works for your trade."
        link={{ href: "/industries", text: "All industries" }}
      >
        <div className="chips sv-chips rv">
          {someIndustries(12, seed).map((i) => (
            <Link className="chip" href={`/industries/${i.slug}`} key={i.slug}>
              {i.name}
            </Link>
          ))}
        </div>
      </Section>
      <div className="hm-cta art-cta">
        <CtaBand title="Want this done for your business?" />
      </div>
    </>
  );
}
