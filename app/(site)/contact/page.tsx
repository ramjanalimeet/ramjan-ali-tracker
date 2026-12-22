import Link from "next/link";
import { Faq } from "@/components/Faq";
import { ClientResults } from "@/components/HomeSections";
import { JsonLd } from "@/components/JsonLd";
import { QuoteForm } from "@/components/QuoteForm";
import { CardGrid, Compare, Fit, type SvCard } from "@/components/ServiceSections";
import { AVATAR, EMAIL, type FaqItem, SITE_URL, faqSchema, pageMeta } from "@/lib/site";

const TITLE = "Get a Free Local SEO Quote | Ramjan Ali Akash";
const DESCRIPTION =
  "Tell me about your business and get a custom Local SEO and AI visibility quote within 24 hours, based on a free review of your market. No obligation.";

export const metadata = pageMeta({ title: TITLE, description: DESCRIPTION, path: "/contact" });

const FAQ: FaqItem[] = [
  {
    q: "Why don't you publish prices?",
    a: "Because the right amount of work depends on your trade, how competitive your market is and how many services and towns you want to rank for. A fixed price list would mean overcharging small markets or under-delivering in big ones. A quote based on your actual competitors is fairer.",
  },
  {
    q: "How quickly will I get a quote?",
    a: "Within 24 hours. I review your Google Business Profile, website, reviews and top three map competitors first, so the quote comes with a short explanation of what needs doing and why.",
  },
  {
    q: "Is there a long-term contract or setup fee?",
    a: "No. Every plan is month to month with no setup fees, and you can pause or cancel with a week of notice.",
  },
  {
    q: "Is GEO & AI Visibility included?",
    a: "It can be. AI tools like ChatGPT, Gemini and Google's AI Overviews build their answers from the same profile, reviews, listings and pages that Local SEO works on, so the two are usually quoted together.",
  },
  {
    q: "What if I do not have a website yet?",
    a: "That is fine. Leave the website field empty and tell me about your business. I can work on your Google Business Profile first, or quote a new website.",
  },
  {
    q: "What happens to the details I send?",
    a: "I use them to review your business and reply to you. The privacy policy explains how they are stored and how to have them removed.",
  },
  {
    q: "Am I committing to anything by sending the form?",
    a: "No. You get a quote and my honest view of your market. If it isn't the right fit, you keep the findings anyway.",
  },
];

const NEXT = [
  { t: "Send your details", d: "Two minutes. Your trade, service area and goals." },
  { t: "I review your market", d: "Your profile, website, reviews and top three competitors." },
  { t: "Get your quote", d: "A clear plan and monthly price in writing within 24 hours." },
];

/** What every quote contains. Kept to what the quote actually includes. */
const IN_QUOTE: SvCard[] = [
  {
    icon: "search",
    title: "Where you stand",
    text: "How your Google Business Profile, website and reviews compare with the businesses ranking above you.",
  },
  {
    icon: "list",
    title: "The plan that fits",
    text: "Which services, towns and pages to work on first, and whether AI visibility is worth adding now.",
  },
  {
    icon: "page",
    title: "A price in writing",
    text: "One monthly fee for that plan. Month to month, no setup fees, cancel with a week of notice.",
  },
];

const SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "ContactPage",
      "@id": `${SITE_URL}/contact#webpage`,
      url: `${SITE_URL}/contact`,
      name: TITLE,
      description: DESCRIPTION,
      inLanguage: "en",
      isPartOf: { "@id": `${SITE_URL}/#website` },
      about: { "@id": `${SITE_URL}/#business` },
    },
    {
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
        { "@type": "ListItem", position: 2, name: "Contact", item: `${SITE_URL}/contact` },
      ],
    },
    faqSchema(FAQ),
  ],
};

export default function ContactPage() {
  return (
    <>
      <JsonLd data={SCHEMA} />
      <section className="phero ct-hero">
        <div className="wrap">
          <nav aria-label="Breadcrumb">
            <ol className="crumbs">
              <li>
                <Link href="/">Home</Link>
              </li>
              <li aria-current="page">Contact</li>
            </ol>
          </nav>
          <div className="contact-grid">
            <div className="ct-intro">
              <span className="eyebrow">Free quote</span>
              <h1>
                Get a quote built for <span className="hl">your market</span>.
              </h1>
              <p className="lead">
                Tell me about your business. I&apos;ll review your Google Business Profile, website and top competitors,
                then send a custom plan and monthly price within 24 hours.
              </p>
              <div className="ct-person">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={AVATAR} alt="" width={52} height={52} />
                <div>
                  <b>You&apos;ll talk to me, Ramjan Ali Akash</b>
                  <span>No account managers, no handoffs.</span>
                </div>
                <span className="ct-live">
                  <i aria-hidden="true" /> Replies within 24h
                </span>
              </div>
            </div>

            <div className="hire contact-form">
              <div className="ct-form-head">
                <div>
                  <b>Get your free quote</b>
                  <span>Takes about two minutes</span>
                </div>
                <span className="ct-badge">No obligation</span>
              </div>
              <QuoteForm formName="Quote request" />
            </div>

            <div className="contact-more">
              <ol className="ct-steps">
                {NEXT.map((s, i) => (
                  <li key={s.t}>
                    <span className="ct-step-n" aria-hidden="true">
                      {i + 1}
                    </span>
                    <div>
                      <b>{s.t}</b>
                      <small>{s.d}</small>
                    </div>
                  </li>
                ))}
              </ol>
              <div className="ct-alts">
                <Link className="ct-alt" href="/?book">
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M4 6.5h16v13H4zM4 10.5h16M8 3.5v4M16 3.5v4" />
                  </svg>
                  <span>
                    <b>Prefer to talk?</b>
                    <small>Book a free strategy call</small>
                  </span>
                  <span className="arr" aria-hidden="true">
                    →
                  </span>
                </Link>
                <a className="ct-alt" href={`mailto:${EMAIL}`}>
                  <svg viewBox="0 0 24 24" aria-hidden="true">
                    <path d="M3.5 6h17v12h-17zM3.5 6.5l8.5 7 8.5-7" />
                  </svg>
                  <span>
                    <b>Email me directly</b>
                    <small>{EMAIL}</small>
                  </span>
                  <span className="arr" aria-hidden="true">
                    →
                  </span>
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>

      <CardGrid
        white
        label="Your quote"
        title="What you get back within 24 hours."
        intro="Every quote comes from a real look at your market, so you keep the findings even if we never work together."
        items={IN_QUOTE}
      />
      <ClientResults title="What local clients got.">
        Two measured projects and a client review, so you can judge the work before you write to me.
      </ClientResults>
      <Compare
        white
        label="Form, call or email?"
        title="Choose the easiest way to reach me."
        intro="All three come straight to me, and all three are free."
        cols={["", "Quote form", "Free call", "Email"]}
        best={1}
        rows={[
          ["Best for", "Getting a plan and price", "Talking it through first", "A quick question"],
          ["Your time", "About two minutes", "About 30 minutes", "As long as you like"],
          ["You receive", "A written quote within 24 hours", "A live review and honest advice", "A personal reply within 24 hours"],
        ]}
      />
      <Fit
        title="Should you send the form?"
        intro="A quick check, so nobody's time is wasted."
        good={[
          "You run a real business with local customers",
          "You want more calls, bookings or visits",
          "You know which services and towns matter most, or want help choosing",
          "You want a clear price before you decide",
        ]}
        bad={[
          "You need a guaranteed #1 ranking",
          "You want fake reviews, fake listings or bought links",
          "You are selling SEO, links or outsourcing services",
        ]}
      />
      <div className="hm-faq hm-white">
        <Faq items={FAQ} title="Before you send the form." />
      </div>
    </>
  );
}
