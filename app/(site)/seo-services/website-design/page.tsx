import Image from "next/image";
import Link from "next/link";
import { CtaBand } from "@/components/CtaBand";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { WEBSITE_DESIGN } from "@/lib/services";
import { usd } from "@/lib/pricing";
import { SITE_URL, faqSchema, pageMeta, type FaqItem } from "@/lib/site";

const TITLE = "Website Design for Local Businesses | Ramjan Ali Akash";
const description =
  "SEO-friendly website design for local businesses: custom-coded, WordPress or Shopify, built for calls, bookings and sales. $600 one-time, ready in 7–15 days.";
const url = SITE_URL + WEBSITE_DESIGN.href;

export const metadata = pageMeta({ title: TITLE, description, path: WEBSITE_DESIGN.href });

const FEATURES = [
  {
    t: "Service and location pages",
    d: "A page for each main service and the areas you cover, so customers and Google understand exactly what you do and where.",
  },
  {
    t: "Mobile-first design",
    d: "Most local customers find you on a phone. Layouts, buttons and forms are designed for a thumb first, then scaled up.",
  },
  {
    t: "On-page SEO built in",
    d: "Clear titles and headings, meta descriptions, local business schema, a sitemap and clean URLs, set up before launch.",
  },
  {
    t: "Clear paths to enquire",
    d: "Call, quote, booking or WhatsApp buttons where visitors look for them, with short forms that say what happens next.",
  },
  {
    t: "Built to load fast",
    d: "Compressed images, lean code and only the plugins or apps the site needs, so pages open quickly on mobile data.",
  },
  {
    t: "Blog and case studies",
    d: "Room to answer customer questions and show real work, each guide linked to the service it supports.",
  },
];

const PLATFORMS = [
  {
    name: "Custom-coded",
    tag: "Most control",
    use: "For a service site with a tailored design, a simple enquiry flow and full control over how it is built.",
  },
  {
    name: "WordPress",
    tag: "Easy to edit",
    use: "For a site your team can edit and expand as you add services, pages or articles.",
  },
  {
    name: "Shopify",
    tag: "Online stores",
    use: "For a store that needs product collections, a clear shopping journey and an easy way to manage orders.",
  },
  {
    name: "Other platforms",
    tag: "Ask me",
    use: "Have a platform in mind already? We can check whether it fits how you want to run the site.",
  },
];

const STEPS = [
  { t: "Scope", d: "We agree on pages, features, platform and the enquiry or checkout flow in writing." },
  { t: "Design", d: "Layout and look for the key pages, matched to your brand, reviewed with you before the build." },
  { t: "Build", d: "Pages, forms, SEO setup and mobile testing on the platform you chose." },
  { t: "Launch", d: "Go live, submit the sitemap, set up redirects if URLs change, and hand over access." },
];

const INCLUDED = [
  "Design and build on custom code, WordPress or Shopify",
  "Service, location and contact pages, as scoped",
  "Mobile-friendly layout tested on real phones",
  "On-page SEO: titles, headings, schema and sitemap",
  "Call, quote, booking or checkout path",
  "Launch support and handover of every login",
];

const NOT_INCLUDED = ["Hosting and domain", "Platform subscriptions", "Paid themes, plugins or apps"];

const FAQ: FaqItem[] = [
  {
    q: "How much does Website Design cost?",
    a: `Website Design is ${usd(WEBSITE_DESIGN.price)} USD as a one-time project. We agree on the pages, features and launch work in writing. Any hosting, platform subscriptions, paid themes or apps are separate.`,
  },
  {
    q: "How long does a website take?",
    a: "Most projects are ready in 7 to 15 days, counted from when the scope is approved and the content (text, photos and logo) is handed over.",
  },
  {
    q: "What do you need from me?",
    a: "Your logo, the services and areas you want to show, any photos of your work, and access to your domain. If you do not have written content yet, tell me and we can plan it together.",
  },
  {
    q: "Can you redesign my existing business website?",
    a: "Yes. We can review what should carry over, including service pages, photos and existing URLs. If URLs change, we can plan where the old addresses should redirect so you keep your rankings.",
  },
  {
    q: "Can I update pages and publish blog posts myself?",
    a: "Tell me what you want to edit after launch. WordPress is a good fit for editing pages and articles, while Shopify gives store owners tools to update products and collections. We will agree on the editing workflow before choosing a platform.",
  },
  {
    q: "Can I get a custom dashboard?",
    a: "Yes, if it fits the agreed scope. A dashboard for enquiries, bookings or content needs its own requirements, including who can sign in and which tasks they need to perform.",
  },
];

const SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${url}#webpage`,
      url,
      name: TITLE,
      description,
      inLanguage: "en",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@id": `${url}#service` },
      primaryImageOfPage: `${SITE_URL}/assets/case-studies/ecoverde-site-thumbnail.webp`,
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Services", item: `${SITE_URL}/seo-services` },
        { "@type": "ListItem", position: 3, name: WEBSITE_DESIGN.name, item: url },
      ],
    },
    {
      "@type": "Service",
      "@id": `${url}#service`,
      name: WEBSITE_DESIGN.name,
      serviceType: "Website design",
      description,
      url,
      provider: { "@id": `${SITE_URL}/#business` },
      areaServed: "Worldwide",
      offers: {
        "@type": "Offer",
        price: WEBSITE_DESIGN.price,
        priceCurrency: "USD",
        url,
        seller: { "@id": `${SITE_URL}/#business` },
      },
    },
    faqSchema(FAQ),
  ],
};

export default function WebsiteDesignPage() {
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
              <li>
                <Link href="/seo-services">Services</Link>
              </li>
              <li aria-current="page">Website Design</li>
            </ol>
          </nav>
          <div className="phero-grid wd-hero">
            <div>
              <span className="eyebrow">Website Design</span>
              <h1>
                Websites that turn local searches into <span className="hl">calls</span>.
              </h1>
              <p className="lead">
                A fast, mobile-first website that makes your services clear and gives visitors an easy way to call, request
                a quote, book or buy. Built on custom code, WordPress or Shopify, with SEO set up from day one.
              </p>
              <ul className="wd-meta" aria-label="Project at a glance">
                <li>
                  <b>{usd(WEBSITE_DESIGN.price)}</b>
                  <span>USD · one-time</span>
                </li>
                <li>
                  <b>7–15 days</b>
                  <span>from scope approval</span>
                </li>
                <li>
                  <b>SEO-ready</b>
                  <span>at launch</span>
                </li>
              </ul>
              <div className="cta-row">
                <a className="btn btn-hire" href="?hire=website-design" data-hire="website-design">
                  Request website design <span className="arr">→</span>
                </a>
                <Link className="btn btn-ghost" href="#included">
                  What&apos;s included
                </Link>
              </div>
            </div>
            <figure className="wd-browser">
              <div className="wd-bar" aria-hidden="true">
                <i />
                <i />
                <i />
                <span>ecoverdevaleting.co.uk</span>
              </div>
              <Image
                src="/assets/case-studies/ecoverde-site-thumbnail.webp"
                alt="Ecoverde’s mobile valeting website, designed by Ramjan Ali Akash, showing quote, call and WhatsApp options"
                width={960}
                height={540}
                sizes="(max-width: 960px) 100vw, 520px"
                priority
              />
              <figcaption>
                <Link href="/case-studies/ecoverde-valeting-local-seo-ai-visibility">
                  See the Ecoverde case study <span aria-hidden="true">→</span>
                </Link>
              </figcaption>
            </figure>
          </div>
        </div>
      </section>

      <section className="sec" aria-labelledby="wd-features">
        <div className="wrap">
          <div className="sec-head rv">
            <div>
              <span className="eyebrow">What you get</span>
              <h2 id="wd-features">A website built for local customers.</h2>
            </div>
            <p>
              Not just a nice-looking site. Every page is planned around how people search for your service and how
              they decide to get in touch.
            </p>
          </div>
          <div className="grid g3">
            {FEATURES.map((f, i) => (
              <article className="card rv" key={f.t}>
                <span className="ic" aria-hidden="true">
                  {String(i + 1).padStart(2, "0")}
                </span>
                <h3>{f.t}</h3>
                <p>{f.d}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="sec alt" id="platforms" aria-labelledby="wd-platforms">
        <div className="wrap">
          <div className="sec-head rv">
            <div>
              <span className="eyebrow">Platforms</span>
              <h2 id="wd-platforms">Custom websites, WordPress and Shopify.</h2>
            </div>
            <p>The platform follows how you want to run the site after launch, not the other way round.</p>
          </div>
          <div className="grid g4">
            {PLATFORMS.map((p) => (
              <article className="card wd-platform rv" key={p.name}>
                <span className="tag">{p.tag}</span>
                <h3>{p.name}</h3>
                <p>{p.use}</p>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="sec" aria-labelledby="wd-process">
        <div className="wrap">
          <div className="sec-head rv">
            <div>
              <span className="eyebrow">How it works</span>
              <h2 id="wd-process">From scope to launch in 7–15 days.</h2>
            </div>
            <p>You always know what stage the project is at and what I need from you next.</p>
          </div>
          <ol className="steps">
            {STEPS.map((s) => (
              <li className="step rv" key={s.t}>
                <h3>{s.t}</h3>
                <p>{s.d}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="sec alt" aria-labelledby="wd-seo">
        <div className="wrap split">
          <div className="body rv">
            <span className="eyebrow">SEO-friendly</span>
            <h2 id="wd-seo">Web design that works for local search.</h2>
            <p>
              Each main service gets a page with a clear title, useful headings and links from the navigation.
              Service-area pages explain what customers in each area can book, including coverage, availability and
              local work you have permission to show.
            </p>
            <p>
              Before launch, we check which pages should appear in search, submit the sitemap and confirm important pages
              work on mobile. If you are replacing a site, redirects are planned for any URLs that change.
            </p>
            <div className="cta-row">
              <Link className="btn btn-ghost" href="/seo-services/local-seo">
                Explore Local SEO <span className="arr">→</span>
              </Link>
            </div>
          </div>
          <div className="panel rv">
            <h3>Mobile web design that helps visitors enquire</h3>
            <ul className="ticks">
              <li>Phone number and quote button visible without scrolling</li>
              <li>Short forms that say what happens after sending</li>
              <li>Coverage check before a visit is arranged, where it helps</li>
              <li>Call, booking or checkout path tested on a phone</li>
              <li>Completed enquiries measured, where tracking is in scope</li>
            </ul>
          </div>
        </div>
      </section>

      <section className="sec" id="included" aria-labelledby="wd-price">
        <div className="wrap">
          <div className="wd-offer rv">
            <div className="wd-offer-body">
              <span className="eyebrow">One project, one price</span>
              <h2 id="wd-price">What the {usd(WEBSITE_DESIGN.price)} website project covers.</h2>
              <ul className="ticks two">
                {INCLUDED.map((x) => (
                  <li key={x}>{x}</li>
                ))}
              </ul>
              <p className="wd-extra">
                <b>Not included:</b> {NOT_INCLUDED.join(", ").toLowerCase()}. These are paid to the provider only if your
                project needs them.
              </p>
            </div>
            <div className="wd-offer-card">
              <p className="wd-offer-price">
                <strong>{usd(WEBSITE_DESIGN.price)}</strong>
                <span>USD · one-time</span>
              </p>
              <ul>
                <li>Ready in 7–15 days</li>
                <li>Scope agreed in writing</li>
                <li>You own the site and every login</li>
              </ul>
              <a className="btn btn-accent" href="?hire=website-design" data-hire="website-design">
                Request website design <span className="arr">→</span>
              </a>
              <Link className="wd-offer-link" href="/pricing">
                See SEO plans <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>

      <Faq items={FAQ} title="Website design questions." />
      <CtaBand
        title="Ready for a website that brings in work?"
        text="Tell me about your business and the website you need. I will reply within 24 hours with the scope, the right platform and a clear timeline."
      />
    </>
  );
}
