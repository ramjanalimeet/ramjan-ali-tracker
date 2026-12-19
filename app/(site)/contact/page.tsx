import Link from "next/link";
import { Faq } from "@/components/Faq";
import { JsonLd } from "@/components/JsonLd";
import { QuoteForm } from "@/components/QuoteForm";
import { Testimonials } from "@/components/Testimonials";
import { EMAIL, type FaqItem, SITE_URL, faqSchema, pageMeta } from "@/lib/site";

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
    q: "Am I committing to anything by sending the form?",
    a: "No. You get a quote and my honest view of your market. If it isn't the right fit, you keep the findings anyway.",
  },
];

const NEXT = [
  { t: "Send your details", d: "Two minutes. Tell me your trade, service area and goals." },
  { t: "I review your market", d: "Your profile, website, reviews and top competitors." },
  { t: "Get your quote", d: "A clear plan and monthly price in writing within 24 hours." },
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
      <section className="phero">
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
            <div>
              <span className="eyebrow">Free quote</span>
              <h1>
                Get a quote built for <span className="hl">your market</span>.
              </h1>
              <p className="lead">
                Tell me about your business. I&apos;ll review your Google Business Profile, website and top competitors,
                then send a custom plan and monthly price within 24 hours.
              </p>
            </div>
            <div className="hire contact-form">
              <QuoteForm formName="Quote request" />
            </div>
            <div className="contact-more">
              <ol className="contact-steps">
                {NEXT.map((s, i) => (
                  <li key={s.t}>
                    <span aria-hidden="true">{i + 1}</span>
                    <div>
                      <b>{s.t}</b>
                      <small>{s.d}</small>
                    </div>
                  </li>
                ))}
              </ol>
              <p className="muted contact-alt">
                Prefer to talk? <Link href="/?book">Book a free call</Link> or email{" "}
                <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
              </p>
            </div>
          </div>
        </div>
      </section>
      <Testimonials />
      <Faq items={FAQ} />
    </>
  );
}
