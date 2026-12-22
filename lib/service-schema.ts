import { GLOBAL_COUNTRIES } from "./global-locations";
import { type FaqItem, SITE_URL, faqSchema, fitTitle } from "./site";

/** The structured data of one service page: the page, its breadcrumb, the service with what it includes, and the questions. */
export function serviceSchema({ path, title, description, name, serviceType = name, includes, faq, image }: {
  path: string;
  title: string;
  description: string;
  name: string;
  serviceType?: string;
  /** Names of the parts of the service, as shown on the page. */
  includes: string[];
  faq: readonly FaqItem[];
  image?: string;
}) {
  const url = SITE_URL + path;
  return {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "WebPage",
        "@id": `${url}#webpage`,
        url,
        name: fitTitle(title),
        description,
        inLanguage: "en",
        isPartOf: { "@id": `${SITE_URL}/#website` },
        about: { "@id": `${url}#service` },
        author: { "@id": `${SITE_URL}/#person` },
        ...(image ? { primaryImageOfPage: SITE_URL + image } : {}),
      },
      {
        "@type": "BreadcrumbList",
        itemListElement: [
          { "@type": "ListItem", position: 1, name: "Home", item: `${SITE_URL}/` },
          { "@type": "ListItem", position: 2, name: "SEO Services", item: `${SITE_URL}/seo-services` },
          { "@type": "ListItem", position: 3, name, item: url },
        ],
      },
      {
        "@type": "Service",
        "@id": `${url}#service`,
        name,
        serviceType,
        description,
        url,
        provider: { "@id": `${SITE_URL}/#business` },
        areaServed: GLOBAL_COUNTRIES.map((c) => ({ "@type": "Country", name: c.name })),
        hasOfferCatalog: {
          "@type": "OfferCatalog",
          name: `What ${name} includes`,
          itemListElement: includes.map((item) => ({
            "@type": "Offer",
            itemOffered: { "@type": "Service", name: item },
          })),
        },
      },
      faqSchema(faq),
    ],
  };
}
