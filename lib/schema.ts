import { PROFILE_IMAGE, SITE_NAME, SITE_URL, SOCIAL } from "./site";

const SOCIAL_PROFILES = [
  ...SOCIAL.map(({ href }) => href),
  "https://www.tiktok.com/@ramjanali_akash",
  "https://x.com/RamjanaliMeet",
];

const EXPERTISE = [
  "Local SEO",
  "Google Business Profile",
  "Google Maps SEO",
  "AI search visibility",
  "Generative engine optimization",
  "Google AI Overviews",
  "Local business marketing",
];

const PORTRAIT_SCHEMA = {
  "@type": "ImageObject",
  "@id": `${SITE_URL}/#portrait`,
  url: `${SITE_URL}${PROFILE_IMAGE.url}`,
  contentUrl: `${SITE_URL}${PROFILE_IMAGE.url}`,
  width: PROFILE_IMAGE.width,
  height: PROFILE_IMAGE.height,
  caption: PROFILE_IMAGE.alt,
};

export const PERSON_SCHEMA = {
  "@type": "Person",
  "@id": `${SITE_URL}/#person`,
  name: SITE_NAME,
  givenName: "Ramjan Ali",
  familyName: "Akash",
  alternateName: ["Ramjan Ali", "রমজান আলী আকাশ"],
  jobTitle: "Local SEO & AI Visibility Specialist",
  description:
    "Ramjan Ali Akash is a Local SEO and AI visibility specialist based in Dhaka, Bangladesh, helping local businesses get found on Google, Google Maps and in AI search tools like ChatGPT, Gemini and AI Overviews.",
  image: PORTRAIT_SCHEMA,
  url: `${SITE_URL}/about`,
  mainEntityOfPage: { "@id": `${SITE_URL}/about#webpage` },
  email: "mailto:raakash.meet@gmail.com",
  nationality: { "@type": "Country", name: "Bangladesh" },
  homeLocation: { "@type": "Place", name: "Dhaka, Bangladesh" },
  workLocation: { "@type": "Place", name: "Dhaka, Bangladesh" },
  knowsLanguage: ["English", "Bengali"],
  hasOccupation: {
    "@type": "Occupation",
    name: "Local SEO & AI Visibility Specialist",
    occupationLocation: { "@type": "Country", name: "Bangladesh" },
    skills: EXPERTISE.join(", "),
  },
  worksFor: { "@id": `${SITE_URL}/#business` },
  knowsAbout: EXPERTISE,
  sameAs: SOCIAL_PROFILES,
};

/** Site-wide structured data: the business, the person behind it and the website. Rendered on every page by the layout. */
export const SITE_SCHEMA = {
  "@context": "https://schema.org",
  "@graph": [
    {
      // ProfessionalService (a LocalBusiness) rather than plain Organization, so priceRange is a valid property.
      "@type": "ProfessionalService",
      "@id": `${SITE_URL}/#business`,
      name: "Ramjan Ali Akash",
      slogan: "Local SEO & AI Visibility for Home Service Businesses",
      alternateName: "Ramjan Ali",
      url: `${SITE_URL}/`,
      image: { "@id": PORTRAIT_SCHEMA["@id"] },
      logo: {
        "@type": "ImageObject",
        "@id": `${SITE_URL}/#logo`,
        // The brand mark is the portrait (also the favicon); use the full-size file, not the 192px icon.
        url: `${SITE_URL}${PROFILE_IMAGE.url}`,
        contentUrl: `${SITE_URL}${PROFILE_IMAGE.url}`,
        width: PROFILE_IMAGE.width,
        height: PROFILE_IMAGE.height,
        caption: "Ramjan Ali Akash",
      },
      email: "mailto:raakash.meet@gmail.com",
      description: "Local SEO and AI visibility for home service businesses and other local businesses.",
      address: {
        "@type": "PostalAddress",
        addressLocality: "Dhaka",
        addressCountry: "BD",
      },
      priceRange: "$349 - $1,250 per month",
      founder: {
        "@id": `${SITE_URL}/#person`,
      },
      potentialAction: {
        "@type": "ReserveAction",
        name: "Book a call",
        target: "https://cal.com/ramjanalimeet/book-a-call",
      },
      knowsAbout: EXPERTISE,
      sameAs: SOCIAL_PROFILES,
      publishingPrinciples: `${SITE_URL}/editorial-policy`,
    },
    PERSON_SCHEMA,
    {
      "@type": "WebSite",
      "@id": `${SITE_URL}/#website`,
      url: `${SITE_URL}/`,
      name: "Ramjan Ali Akash",
      alternateName: "Ramjan Ali",
      inLanguage: "en",
      about: { "@id": `${SITE_URL}/#business` },
      publisher: {
        "@id": `${SITE_URL}/#business`,
      },
    },
  ],
};
