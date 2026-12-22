import { PROFILE_IMAGE, SITE_URL } from "@/lib/site";
import { preload } from "react-dom";
import Link from "next/link";
import { CtaBand } from "@/components/CtaBand";
import { Faq } from "@/components/Faq";
import {
  HomeFit,
  HomeNiches,
  HomePosts,
  HomePromises,
  HomeResults,
  HomeServices,
  HomeSteps,
  HomeSystem,
} from "@/components/HomeSections";
import { Icon } from "@/components/Icon";
import "./home.css";
import { TRADE_COUNT } from "@/lib/industries";
import { JsonLd } from "@/components/JsonLd";
import { type FaqItem, faqSchema, pageMeta } from "@/lib/site";

const PORTRAIT_SRCSET = "/assets/ramjan-ali-akash-portrait-600.webp 600w, /assets/ramjan-ali-akash-portrait.webp 800w";
const PORTRAIT_SIZES = "(max-width: 960px) 300px, 400px";
import { MainCta } from "@/components/MainCta";
import { TrustRow } from "@/components/TrustRow";

export const metadata = pageMeta({
  title: "Local SEO & AI Visibility for Local Businesses | Ramjan Ali",
  description:
    "Local SEO and AI visibility for local businesses, from home services to clinics, law firms and restaurants. Rank in the Google map pack and get named by AI.",
  path: "/",
  image: PROFILE_IMAGE,
});

const FAQ: FaqItem[] = [
  {
    q: "What is local SEO?",
    a: 'Local SEO is the work of getting a business to show up in Google Maps and local search results for searches near it, like "plumber near me" or "roof repair in Tampa". It covers your Google Business Profile, website, reviews, citations and local links.',
  },
  {
    q: "What is AI search visibility?",
    a: "It is how often, and how accurately, AI tools like ChatGPT, Gemini, Perplexity and Google's AI Overviews mention your business when someone asks them for a local service. Those answers are built from your Google Business Profile, reviews, directory listings and what your website and the wider web say about you.",
  },
  {
    q: "Do I need both?",
    a: "They are one job. The signals that put you in the map pack, a complete profile, consistent listings, real reviews and clear service pages, are the same ones AI tools rely on. I work on both together in one plan.",
  },
  {
    q: "How long does it take?",
    a: "Profile and technical fixes often show movement in 4 to 8 weeks. Competitive terms in large metros usually take 4 to 9 months of consistent work. AI answers tend to follow as your profile, reviews and listings get stronger.",
  },
  {
    q: "What does it cost?",
    a: "Every plan is quoted for your business after a free review of your market, because a small town and a large metro need very different amounts of work. You get the plan and monthly price in writing within 24 hours. Month to month, no setup fees.",
  },
  {
    q: "Can you guarantee #1 on Google or in ChatGPT?",
    a: "No honest SEO can. Google and the AI companies control their results. What I can promise is clear work, clear reporting, and a focus on calls and jobs.",
  },
  {
    q: "Is there a long-term contract?",
    a: "No. Plans are month to month and can be paused or cancelled with a week of notice.",
  },
];

const SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      "@type": "WebPage",
      "@id": `${SITE_URL}/#webpage`,
      url: `${SITE_URL}/`,
      name: "Local SEO & AI Visibility for Local Businesses | Ramjan Ali",
      description:
        "Local SEO and AI visibility for local businesses, from home services to clinics, law firms and restaurants. Rank in the Google map pack and get named by AI.",
      isPartOf: {
        "@id": `${SITE_URL}/#website`,
      },
      mainEntity: { "@id": `${SITE_URL}/#person` },
      primaryImageOfPage: { "@id": `${SITE_URL}/#portrait` },
      thumbnailUrl: `${SITE_URL}${PROFILE_IMAGE.url}`,
      about: {
        "@id": `${SITE_URL}/#business`,
      },
    },
    faqSchema(FAQ),
  ],
};

export default function HomePage() {
  // Start the hero portrait download early, picking the same size the img will use.
  preload(PROFILE_IMAGE.url, { as: "image", imageSrcSet: PORTRAIT_SRCSET, imageSizes: PORTRAIT_SIZES, fetchPriority: "high" });
  return (
    <>
      <JsonLd data={SCHEMA} />
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <span className="pill">
              <span className="dot"></span>Local SEO &amp; AI Visibility for Local Businesses
            </span>
            <h1>
              Get found first on <span className="hl">Google + Maps</span> and in AI search.
            </h1>
            <p className="lead">
              I&apos;m <strong>Ramjan Ali Akash</strong>, a Local SEO and AI visibility specialist for local
              businesses. I help home service companies, clinics, law firms, restaurants and other local brands rank in
              the <strong>Google map pack</strong> and get recommended by <strong>ChatGPT, Gemini and AI
              Overviews</strong>, so more local searches become qualified enquiries.
            </p>
            <div className="cta-row">
              <MainCta />
            </div>
            <p className="fine">Free, no pitch, and you keep the action plan either way.</p>
            <TrustRow />
            <div className="chips">
              <Link className="chip" href="/seo-services/local-seo">
                Local SEO
              </Link>
              <Link className="chip" href="/seo-services/ai-visibility">
                AI Search Visibility
              </Link>
              <Link className="chip" href="/industries">
                {TRADE_COUNT} local business niches
              </Link>
            </div>
          </div>
          <div className="portrait">
            <div className="frame">
              {/* A plain img with srcSet: phones download the 600px file instead of the 800px one. */}
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={PROFILE_IMAGE.url}
                srcSet={PORTRAIT_SRCSET}
                sizes={PORTRAIT_SIZES}
                alt={PROFILE_IMAGE.alt}
                width={400}
                height={432}
                fetchPriority="high"
              />
            </div>
            <div className="badge b1">
              <span className="spark">↗</span>
              <span>
                Maps, organic + AI<small>Ranking for jobs, not vanity terms</small>
              </span>
            </div>
            <div className="badge b2">
              <span className="spark">
                <Icon name="store" />
              </span>
              <span>
                Local businesses only<small>One market, one measurable goal</small>
              </span>
            </div>
          </div>
        </div>
      </section>
      <section className="marquee" aria-label="Searches and AI questions I help local businesses win">
        <p>Searches and AI questions I help you win</p>
        <div className="track">
          <ul>
            <li>roofer near me</li>
            <li>emergency plumber</li>
            <li>best dentist near me?</li>
            <li>personal injury lawyer near me</li>
            <li>best local restaurant for dinner?</li>
            <li>auto repair near me</li>
            <li>family lawyer consultation</li>
            <li>top-rated salon in my area</li>
            <li>veterinarian near me</li>
            <li>wedding venue near me</li>
          </ul>
          <ul aria-hidden="true">
            <li>roofer near me</li>
            <li>emergency plumber</li>
            <li>best dentist near me?</li>
            <li>personal injury lawyer near me</li>
            <li>best local restaurant for dinner?</li>
            <li>auto repair near me</li>
            <li>family lawyer consultation</li>
            <li>top-rated salon in my area</li>
            <li>veterinarian near me</li>
            <li>wedding venue near me</li>
          </ul>
        </div>
      </section>
      <HomeResults />
      <HomeSystem />
      <HomeServices />
      <HomeSteps />
      <HomePromises />
      <HomeFit />
      <HomeNiches />
      <HomePosts />
      <div className="hm-faq">
        <Faq items={FAQ} />
      </div>
      <div className="hm-cta">
        <CtaBand title="Find out what is keeping you off the map and out of AI answers." />
      </div>
    </>
  );
}
