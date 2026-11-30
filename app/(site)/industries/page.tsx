import Link from "next/link";
import { CtaBand } from "@/components/CtaBand";
import { JsonLd } from "@/components/JsonLd";
import { ServedGlobe } from "@/components/ServedGlobe";
import { ALL_INDUSTRIES, ALSO_SERVED, CATEGORIES, TRADE_COUNT } from "@/lib/industries";
import { SITE_URL, pageMeta } from "@/lib/site";
import { MainCta } from "@/components/MainCta";

const TITLE = "Local SEO & AI Visibility by Industry";
const DESCRIPTION = `Local SEO and AI visibility for ${TRADE_COUNT} local business industries. Improve Google Maps rankings, qualified leads and recommendations in AI search.`;

export const metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: "/industries" });

const SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "CollectionPage",
      "@id": `${SITE_URL}/industries#webpage`,
      url: `${SITE_URL}/industries`,
      name: TITLE,
      description: DESCRIPTION,
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@id": `${SITE_URL}/#business` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Industries", item: `${SITE_URL}/industries` },
      ],
    },
    {
      "@type": "ItemList",
      itemListElement: ALL_INDUSTRIES.map((i, n) => ({
        "@type": "ListItem",
        position: n + 1,
        name: i.name,
        url: `${SITE_URL}/industries/${i.slug}`,
      })),
    },
    {
      "@type": "Service",
      "@id": `${SITE_URL}/industries#service`,
      name: "Local SEO and AI visibility for local businesses",
      serviceType: ["Local SEO", "Google Maps SEO", "AI visibility"],
      description: DESCRIPTION,
      url: `${SITE_URL}/industries`,
      provider: { "@id": `${SITE_URL}/#business` },
      audience: { "@type": "BusinessAudience", audienceType: "Local businesses" },
    },
  ],
};

export default function IndustriesPage() {
  return (
    <>
      <JsonLd data={SCHEMA} />
      <section className="phero">
        <div className="wrap">
          <nav aria-label="Breadcrumb">
            <ol className="crumbs">
              <li>
                <Link href="/">Home</Link>
              </li>
              <li aria-current="page">Industries</li>
            </ol>
          </nav>
          <div className="phero-grid globe-grid">
            <div>
              <span className="eyebrow">Local business industries</span>
              <h1>
                Local SEO &amp; AI visibility for <span className="hl">local business industries</span>.
              </h1>
              <p className="lead">
                I help local businesses improve Google Maps rankings, win qualified local leads and earn recommendations
                in AI search. Choose your industry to see a strategy built around how its customers actually search.
              </p>
              <div className="cta-row">
                <MainCta />
              </div>
            </div>
            <ServedGlobe />
          </div>
          <nav className="chips ind-jump" aria-label="Industry categories">
            {CATEGORIES.map((c) => (
              <a className="chip" href={`#${c.id}`} key={c.id}>
                {c.name}
              </a>
            ))}
          </nav>
        </div>
      </section>

      {CATEGORIES.map((c, ci) => {
        const items = ALL_INDUSTRIES.filter((i) => i.category === c.id);
        const also = ALSO_SERVED.filter((i) => i.category === c.id);
        return (
          <section className={ci % 2 ? "sec tight alt" : "sec tight"} id={c.id} key={c.id}>
            <div className="wrap">
              <div className="ind-head rv">
                <h2>{c.name}</h2>
                <span className="muted">{items.length + also.length} niches</span>
              </div>
              <div className="ind-grid">
                {items.map((i) => (
                  <Link className="ind-card rv" href={`/industries/${i.slug}`} key={i.slug}>
                    <b>{i.name}</b>
                    <small>{i.blurb}</small>
                    <span className="arr" aria-hidden="true">
                      →
                    </span>
                  </Link>
                ))}
              </div>
              {also.length > 0 && (
                <p className="muted rv" style={{ marginTop: 18 }}>
                  Also: {also.map((i) => i.name).join(", ")}.{" "}
                  <Link href="/industries/home-services-seo">How I work with these trades →</Link>
                </p>
              )}
            </div>
          </section>
        );
      })}

      <CtaBand
        title="Don't see your niche?"
        text="The same framework works for any location-based business. Book a free audit and I will show you how customers search for your niche, and where you stand."
      />
    </>
  );
}
