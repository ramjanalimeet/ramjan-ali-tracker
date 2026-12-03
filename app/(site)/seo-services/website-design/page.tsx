import Image from "next/image";
import Link from "next/link";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { WEBSITE_DESIGN } from "@/lib/services";
import { usd } from "@/lib/pricing";
import { SITE_URL, pageMeta, type FaqItem } from "@/lib/site";

const description = "Website design for local businesses, from SEO-friendly service pages to WordPress and Shopify builds. Mobile-ready design for calls, bookings and sales. $600 USD one-time.";
const url = SITE_URL + WEBSITE_DESIGN.href;

export const metadata = pageMeta({
  title: "Website Design for Local Businesses | Ramjan Ali Akash",
  description,
  path: WEBSITE_DESIGN.href,
});

const platforms = [
  { name: "Custom-coded websites", use: "For a service site with a tailored design, a simple enquiry flow and control over how it is built." },
  { name: "WordPress website design", use: "For a site your team can edit and expand as you add services, pages or articles." },
  { name: "Shopify store design", use: "For a store that needs product collections, a clear shopping journey and an easy way to manage orders." },
  { name: "Other platforms", use: "Have an existing platform in mind? We can check whether it fits how you want to run the site." },
];

const FAQ: FaqItem[] = [
  {
    q: "How much does Website Design cost?",
    a: "Website Design is $600 USD as a one-time project. We agree on the pages, features and launch work in writing. Any hosting, platform subscriptions, paid themes or apps are separate.",
  },
  {
    q: "Can you redesign my existing business website?",
    a: "Yes. We can review what should carry over, including service pages, photos and existing URLs. If URLs change, we can plan where the old addresses should redirect.",
  },
  {
    q: "Can I update pages and publish blog posts myself?",
    a: "Tell me what you want to edit after launch. WordPress is a good fit for editing pages and articles, while Shopify gives store owners tools to update products and collections. We’ll agree on the editing workflow before choosing a platform.",
  },
  {
    q: "Can I get a custom dashboard?",
    a: "Yes, if it fits the agreed scope. A dashboard for enquiries, bookings or content needs its own requirements, including who can sign in and which tasks they need to perform.",
  },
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
              <h1>Website design for <span className="hl">local businesses.</span></h1>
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
          <div className="sec-head"><h2 id="design-platform-title">Custom websites, WordPress and Shopify</h2></div>
          <div className="grid g2">
            {platforms.map(({ name, use }) => (
              <article className="card" key={name}><h3>{name}</h3><p>{use}</p></article>
            ))}
          </div>
        </div>
      </section>
      <section className="sec alt" aria-labelledby="design-local-seo">
        <div className="wrap split">
          <div className="body">
            <h2 id="design-local-seo">SEO-friendly web design for local search</h2>
            <p>Give each main service a page with a clear title, useful headings and links from the site navigation. Add service-area pages where you can explain what customers in that area can book, including coverage, availability and local work you have permission to show.</p>
            <p>Before launch, check which pages should appear in search, submit the sitemap and confirm important pages work on mobile. If you are replacing a site, plan redirects for pages whose URLs change.</p>
            <Link href="/seo-services/local-seo">Explore Local SEO →</Link>
          </div>
          <div className="body">
            <h2>Mobile web design that helps visitors enquire</h2>
            <p>Put the phone number and quote button where a visitor can use them without hunting. Keep forms short and tell customers what happens after they send a request. For a mobile contractor, a postcode field can confirm coverage before anyone spends time arranging a visit.</p>
            <p>Test the call, booking or checkout path on a phone before launch. Where tracking is in scope, measure completed enquiries or purchases so you can identify which pages bring in business.</p>
          </div>
        </div>
      </section>
      <section className="sec tight" aria-labelledby="design-features">
        <div className="wrap">
          <div className="sec-head"><h2 id="design-features">Service pages, blogs and custom dashboards</h2></div>
          <div className="grid g2">
            <article className="card"><h3>Service and location pages</h3><p>Show what you do, who it is for, where you work and how to book. Add photos and project details where they help customers compare options.</p></article>
            <article className="card"><h3>Blogs and case studies</h3><p>Answer questions people ask before buying, and link each guide to the relevant service. Use case studies to explain real work and the results you can document.</p></article>
            <article className="card"><h3>Custom dashboards</h3><p>If your team needs one place to review leads or update content, we can scope the screens, data and access your workflow requires.</p></article>
            <article className="card"><h3>Online store pages</h3><p>Organize products into useful collections, explain delivery and returns, and test the journey from a product page through checkout.</p></article>
          </div>
        </div>
      </section>
      <section className="sec tight" aria-labelledby="design-scope-title">
        <div className="wrap">
          <div className="card design-offer">
            <div>
              <h2 id="design-scope-title">What the $600 website design project covers</h2>
              <p>We’ll agree on page count, content, contact or checkout flow and launch needs before work starts. Platform subscriptions, hosting, paid themes and apps are separate if your project needs them.</p>
            </div>
            <a className="btn btn-dark" href="?hire=website-design" data-hire="website-design">Tell me about your website →</a>
          </div>
        </div>
      </section>
      <Faq items={FAQ} title="Small business website design FAQs" />
    </>
  );
}
