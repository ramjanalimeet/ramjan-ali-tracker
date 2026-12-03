import Image from "next/image";
import Link from "next/link";
import { JsonLd } from "@/components/JsonLd";
import { WEBSITE_DESIGN } from "@/lib/services";
import { usd } from "@/lib/pricing";
import { SITE_URL, pageMeta } from "@/lib/site";

const description = "Website design for local businesses. Choose a custom-coded website, WordPress, Shopify or another platform. $600 USD as a one-time project.";
const url = SITE_URL + WEBSITE_DESIGN.href;

export const metadata = pageMeta({
  title: "Website Design | Ramjan Ali Akash",
  description,
  path: WEBSITE_DESIGN.href,
});

const platforms = [
  { name: "Custom code", use: "For a service site with a tailored design, a simple enquiry flow and control over how it is built." },
  { name: "WordPress", use: "For a site your team can edit and expand as you add services, pages or articles." },
  { name: "Shopify", use: "For a store that needs product collections, a clear shopping journey and an easy way to manage orders." },
  { name: "Other platforms", use: "Have an existing platform in mind? We can check whether it fits how you want to run the site." },
];

export default function WebsiteDesignPage() {
  return (
    <>
      <JsonLd data={{
        "@context": "https://schema.org",
        "@type": "Service",
        "@id": `${url}#service`,
        name: WEBSITE_DESIGN.name,
        description,
        url,
        provider: { "@id": `${SITE_URL}/#business` },
        offers: { "@type": "Offer", price: WEBSITE_DESIGN.price, priceCurrency: "USD", url },
      }} />
      <section className="phero">
        <div className="wrap">
          <nav aria-label="Breadcrumb">
            <ol className="crumbs">
              <li><Link href="/">Home</Link></li>
              <li><Link href="/seo-services">Services</Link></li>
              <li aria-current="page">Website Design</li>
            </ol>
          </nav>
          <div className="phero-grid about-grid">
            <div>
              <p className="eyebrow">Website Design</p>
              <h1>A website that makes it easy to <span className="hl">choose you.</span></h1>
              <p className="lead">Make your services clear and give visitors an easy way to request a quote, book or buy. Choose a custom-coded website, WordPress, Shopify or the platform that suits your business.</p>
              <p className="design-price"><strong>{usd(WEBSITE_DESIGN.price)}</strong> <span>USD · one-time</span></p>
              <div className="cta-row">
                <a className="btn btn-hire" href="?hire=website-design" data-hire="website-design">Request website design →</a>
                <Link className="btn btn-ghost" href="#platforms">Compare platforms</Link>
              </div>
            </div>
            <figure className="design-preview">
              <Image src="/assets/case-studies/ecoverde-site-thumbnail.webp" alt="Ecoverde’s mobile valeting website showing quote, call and WhatsApp options" width={960} height={540} sizes="(max-width: 960px) 100vw, 480px" priority />
              <figcaption><Link href="/case-studies/ecoverde-valeting-local-seo-ai-visibility">See the Ecoverde case study →</Link></figcaption>
            </figure>
          </div>
        </div>
      </section>
      <section className="sec tight" id="platforms" aria-labelledby="design-platform-title">
        <div className="wrap">
          <div className="sec-head"><h2 id="design-platform-title">Find the right platform</h2></div>
          <div className="grid g2">
            {platforms.map(({ name, use }) => (
              <article className="card" key={name}><h3>{name}</h3><p>{use}</p></article>
            ))}
          </div>
        </div>
      </section>
      <section className="sec tight" aria-labelledby="design-scope-title">
        <div className="wrap">
          <div className="card design-offer">
            <div>
              <h2 id="design-scope-title">What we’ll scope together</h2>
              <p>We’ll agree on page count, content, contact or checkout flow and launch needs before work starts. Platform subscriptions, hosting, paid themes and apps are separate if your project needs them.</p>
            </div>
            <a className="btn btn-dark" href="?hire=website-design" data-hire="website-design">Tell me about your website →</a>
          </div>
        </div>
      </section>
    </>
  );
}
