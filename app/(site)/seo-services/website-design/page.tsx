import Image from "next/image";
import Link from "next/link";
import { ClientResults } from "@/components/HomeSections";
import { JsonLd } from "@/components/JsonLd";
import {
  CardGrid,
  Compare,
  Explain,
  Fit,
  ServiceEnd,
  ServiceHero,
  ServiceSteps,
  Specialist,
  type SvCard,
  TickPanel,
  WorksWith,
} from "@/components/ServiceSections";
import { serviceSchema } from "@/lib/service-schema";
import { WEBSITE_DESIGN } from "@/lib/services";
import { type FaqItem, pageMeta } from "@/lib/site";

const TITLE = "Website Design for Local Businesses | Ramjan Ali Akash";
const DESCRIPTION =
  "SEO-friendly website design for local businesses: custom-coded, WordPress or Shopify, built for calls, bookings and sales. Custom quote, ready in 7–15 days.";
const SCREEN = "/assets/case-studies/ecoverde-screen.webp";

export const metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: WEBSITE_DESIGN.href });

const SIGNS: SvCard[] = [
  {
    icon: "phone",
    title: "Hard to use on a phone",
    text: "Tiny text, buttons that are hard to tap and a phone number visitors have to hunt for.",
  },
  {
    icon: "search",
    title: "Google cannot tell what you do",
    text: "One page lists every service, so there is nothing strong to show for each job or each town.",
  },
  {
    icon: "image",
    title: "It does not look like your work",
    text: "Old design and stock photos make a good business look less careful than it really is.",
  },
];

const FEATURES: SvCard[] = [
  {
    icon: "page",
    title: "Service and location pages",
    text: "A page for each main service and the areas you cover, so customers and Google understand exactly what you do and where.",
  },
  {
    icon: "phone",
    title: "Mobile-first design",
    text: "Most local customers find you on a phone. Layouts, buttons and forms are designed for a thumb first, then scaled up.",
  },
  {
    icon: "search",
    title: "On-page SEO built in",
    text: "Clear titles and headings, meta descriptions, local business schema, a sitemap and clean URLs, set up before launch.",
  },
  {
    icon: "call",
    title: "Clear paths to enquire",
    text: "Call, quote, booking or WhatsApp buttons where visitors look for them, with short forms that say what happens next.",
  },
  {
    icon: "bolt",
    title: "Built to load fast",
    text: "Compressed images, lean code and only the plugins or apps the site needs, so pages open quickly on mobile data.",
  },
  {
    icon: "star",
    title: "Room for proof",
    text: "Reviews, photos, case studies and a blog, each guide linked to the service it supports.",
  },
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
    a: "Website Design is a one-time project, quoted after we agree on the pages, features and platform you need. You get the price and scope in writing before work starts. Any hosting, platform subscriptions, paid themes or apps are separate.",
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

const SCHEMA = serviceSchema({
  path: WEBSITE_DESIGN.href,
  title: TITLE,
  description: DESCRIPTION,
  name: WEBSITE_DESIGN.name,
  serviceType: "Website design",
  includes: FEATURES.map((x) => x.title),
  faq: FAQ,
  image: SCREEN,
});

export default function WebsiteDesignPage() {
  return (
    <>
      <JsonLd data={SCHEMA} />
      <ServiceHero
        name="Website Design"
        title={
          <>
            Websites that turn local searches into <span className="hl">calls</span>.
          </>
        }
        lead="A fast, mobile-first website that makes your services clear and gives visitors an easy way to call, request a quote, book or buy. SEO is set up from day one."
        cta={
          <>
            <a className="btn btn-hire" href="?hire=website-design" data-hire="website-design">
              Request website design <span className="arr">→</span>
            </a>
            <Link className="btn btn-ghost" href="#included">
              What&apos;s included
            </Link>
          </>
        }
        facts={[
          { label: "Price", value: "One-time custom quote, within 24 hours" },
          { label: "Ready in", value: "7–15 days from scope approval and content" },
          { label: "Platforms", value: "Custom code, WordPress, Shopify and more" },
          { label: "Ownership", value: "You own the site and every login" },
        ]}
      >
        <figure className="wd-browser">
          <div className="wd-bar" aria-hidden="true">
            <i />
            <i />
            <i />
            <span>ecoverdevaleting.co.uk</span>
          </div>
          <Image
            src={SCREEN}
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
      </ServiceHero>
      <CardGrid
        white
        label="Sound familiar?"
        title="Signs it is time for a new website."
        intro="Your website is often the last thing people check before they call you or go back to the list."
        items={SIGNS}
      />
      <CardGrid
        label="What you get"
        title="A website built for local customers."
        intro="Every page is planned around how people search for your service and how they decide to get in touch."
        items={FEATURES}
      />
      <Compare
        white
        id="platforms"
        label="Platforms"
        title="Which platform is right for you?"
        intro="The platform follows how you want to run the site after launch, not the other way round."
        cols={["Platform", "Best for", "Good to know"]}
        rows={[
          ["Custom-coded", "A service site with a tailored design and a simple enquiry flow", "Most control over speed and design"],
          ["WordPress", "A site your team can edit and expand with services, pages or articles", "Needs regular updates, and hosting you choose"],
          ["Shopify", "A store with product collections, checkout and orders to manage", "Has its own monthly subscription"],
          ["Other platforms", "Teams that already use something they like", "We check that it fits before we start"],
        ]}
      />
      <ServiceSteps
        label="How it works"
        title="From scope to launch in 7–15 days."
        intro="You always know what stage the project is at and what I need from you next."
        items={[
          {
            title: "Scope",
            text: "We agree on pages, features, platform and the enquiry or checkout flow.",
            get: "The price and scope in writing.",
          },
          {
            title: "Design",
            text: "I design the look and layout of the key pages, matched to your brand.",
            get: "A design to review before the build.",
          },
          {
            title: "Build",
            text: "I build the pages and forms, set up SEO and test everything on a phone.",
            get: "A working site to check before launch.",
          },
          {
            title: "Launch",
            text: "I go live, submit the sitemap and set up redirects if addresses change.",
            get: "A live site, and every login handed to you.",
          },
        ]}
      />
      <Explain
        white
        label="SEO-friendly"
        title="Web design that works for local search."
        visual={
          <TickPanel
            title="Designed to help visitors enquire"
            items={[
              "Phone number and quote button visible without scrolling",
              "Short forms that say what happens after sending",
              "Coverage check before a visit is arranged, where it helps",
              "Call, booking or checkout path tested on a phone",
              "Completed enquiries measured, where tracking is in scope",
            ]}
          />
        }
      >
        <p>
          <strong>A good-looking website still needs to be found.</strong> Each main service gets a page with a clear title,
          useful headings and links from the menu. Area pages explain what customers there can book.
        </p>
        <p>
          Before launch, I check which pages should appear in search, submit the sitemap and confirm the important pages work
          on mobile.
        </p>
        <p>Replacing an old site? Redirects are planned for any address that changes, so you keep the rankings you earned.</p>
        <div className="cta-row">
          <Link className="btn btn-ghost btn-sm" href="/seo-services/local-seo">
            Explore Local SEO <span className="arr">→</span>
          </Link>
        </div>
      </Explain>
      <ClientResults title="Websites that bring in work.">
        See how a clear website and local SEO worked together for these clients, with numbers from Google&apos;s own tools.
      </ClientResults>
      <section className="sec hm-white sv-offer" id="included" aria-labelledby="wd-price">
        <div className="wrap">
          <div className="wd-offer rv">
            <div className="wd-offer-body">
              <span className="pill">
                <span className="dot"></span>One project, one quote
              </span>
              <h2 id="wd-price">What a website project covers.</h2>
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
                <strong>Custom quote</strong>
                <span>one-time · within 24 hours</span>
              </p>
              <ul>
                <li>Ready in 7–15 days</li>
                <li>Scope agreed in writing</li>
                <li>You own the site and every login</li>
              </ul>
              <a className="btn btn-accent" href="?hire=website-design" data-hire="website-design">
                Request website design <span className="arr">→</span>
              </a>
              <Link className="wd-offer-link" href="/seo-services/local-seo">
                See Local SEO <span aria-hidden="true">→</span>
              </Link>
            </div>
          </div>
        </div>
      </section>
      <Specialist title="One person for the design, the build and the SEO.">
        Many websites are designed first and handed to an SEO later. I plan both together, so the pages, the words and the
        search setup fit from the start.
      </Specialist>
      <Fit
        white
        intro="A new website is a real investment. Here is when it makes sense."
        good={[
          "You run a real local business or store and want more enquiries",
          "You have a logo, photos of your work, or can take some",
          "You can review drafts quickly, so the project stays on time",
          "You want to own the site and control every login",
        ]}
        bad={[
          "You only need a few small fixes to a site that works",
          "You want a copy of another company's website",
          "You need a large custom app or marketplace",
        ]}
      />
      <WorksWith
        title="What helps a new website get found."
        intro="Launch day is the start. These bring people to the site."
        items={[
          { slug: "local-seo", why: "Get found on Google Maps and send more local customers to your new pages." },
          { slug: "on-page-seo", why: "Keep improving each page as you learn what customers search for." },
          { slug: "seo-audits", why: "Not sure you need a new site? Check the old one first." },
        ]}
      />
      <ServiceEnd
        whiteFaq
        faq={FAQ}
        faqTitle="Website design questions."
        guides={[
          "service-area-pages-that-rank",
          "technical-seo-for-service-business-websites",
          "local-business-schema-for-contractors",
        ]}
        guidesTitle="Plan a better website."
        guidesIntro="Free guides on the pages, setup and details that help a local website rank."
        cta="Ready for a website that brings in work?"
        ctaText="Tell me about your business and the website you need. I will reply within 24 hours with the scope, the right platform and a clear timeline."
      />
    </>
  );
}
