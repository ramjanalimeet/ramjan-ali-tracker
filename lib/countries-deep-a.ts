import type { CountryDeep } from "./cities/deep-types";

/**
 * Country-specific depth for North American and European markets.
 * Rendered on /locations/countries/<slug> and that country's city guides.
 */
export const COUNTRY_DEEP_A: Record<string, CountryDeep> = {
  "united-states": {
    overview: [
      "Google is the main way Americans find a local business, and the map pack usually sits above the organic results for service searches. Apple Maps matters more here than in most markets because so many people use iPhones, and Siri pulls from Apple's business data. Bing feeds Microsoft products and some AI assistants, so a verified Bing Places listing is worth the small effort.",
      "Search intent is layered: people search by state, by metro, by suburb and by neighborhood, and \"near me\" searches are common. Reviews on Google and Yelp carry real weight, and for trades many homeowners also check Angi, Nextdoor or the BBB before they call. A business that serves several cities in a metro usually needs a page for each one, not a single statewide page.",
    ],
    directories: [
      { name: "Yelp", why: "Strong for restaurants, salons and home services, and its data feeds other apps and maps." },
      { name: "Better Business Bureau (BBB)", why: "Still checked by many homeowners before hiring a contractor, and complaint handling is visible." },
      { name: "Angi", why: "A major marketplace and review site for home services and trades." },
      { name: "Nextdoor", why: "Neighborhood recommendations drive real word-of-mouth leads for local service businesses." },
      { name: "Healthgrades", why: "A widely used profile and review site for doctors and dentists." },
      { name: "Avvo", why: "A known lawyer directory with ratings, profiles and client reviews." },
    ],
    language:
      "Use American English spelling (color, center, neighborhood). Write addresses as street, city, two-letter state code and ZIP code (for example, 123 Main St, Austin, TX 78701), and use the same suite format everywhere. Phone numbers should follow one style, such as (512) 555-0100, with +1 only on international pages. In Texas, California, Florida and parts of the Southwest, a Spanish-language service page can reach a large local audience.",
    rules:
      "The FTC's rule on fake reviews and testimonials bans buying, selling or fabricating reviews, and it covers undisclosed insider reviews and suppressing negative ones. The Consumer Review Fairness Act limits contract clauses that stop customers posting honest reviews. Text and call campaigns fall under the TCPA, and email under CAN-SPAM. Several states, including California, have their own privacy laws. Healthcare providers must keep patient details out of public review replies under HIPAA, and lawyers must follow their state bar's advertising rules.",
    tips: [
      "Build one page per city or suburb you actually serve, with local proof such as jobs completed, photos and reviews from that area.",
      "Claim and verify Apple Business Connect, not just Google, because iPhone users often search through Apple Maps and Siri.",
      "For trades, keep your license number and insurance details visible on the site and listings, since many states require licensing and customers look for it.",
      "Match categories to each platform: Yelp, Angi and Healthgrades all use their own category lists, so map them carefully instead of guessing.",
    ],
    faqs: [
      {
        q: "Does Yelp still matter for local SEO in the United States?",
        a: "Yes, especially for restaurants, beauty and home services. Yelp ranks well in organic results for many local searches, and its business data is used by other services, so an accurate, well-reviewed Yelp page helps beyond Yelp itself.",
      },
      {
        q: "Can I rank in a city where my business has no address?",
        a: "In the map pack, distance from the searcher matters a lot, so ranking far from your address is hard. A service-area business can still win organic results in nearby cities with strong, genuinely local city pages and reviews that mention those areas.",
      },
      {
        q: "Should I create a page for every state I work in?",
        a: "Only if you have real operations or customers there. Most local businesses do better with metro and city pages. Thin pages for states or cities you do not serve tend to underperform and can weaken trust in the rest of the site.",
      },
    ],
  },

  canada: {
    overview: [
      "Google dominates local search across Canada, with Apple Maps and Bing as secondary but useful platforms. Search behaviour follows provinces and cities, and in big metros like Toronto, Vancouver and Montreal people also search by neighbourhood or borough. Many customers check Google reviews first, then look at directories such as YellowPages.ca or HomeStars for trades.",
      "Language is the biggest structural difference. Quebec searches are mostly in French, and Ottawa, parts of New Brunswick and Eastern Ontario have strong bilingual demand. A single English page will not compete in Montreal or Quebec City. Canadian searchers also notice US spelling and US-style pricing, so local signals need to read as Canadian.",
    ],
    directories: [
      { name: "YellowPages.ca", why: "Canada's best-known business directory, with a French version (PagesJaunes.ca) for Quebec." },
      { name: "HomeStars", why: "A major Canadian review platform for contractors and home services." },
      { name: "Yelp", why: "Used for restaurants and services in the larger cities and feeds data to other apps." },
      { name: "Better Business Bureau", why: "BBB operates in Canada and is still checked by many homeowners before hiring." },
      { name: "RateMDs", why: "A widely used site where patients rate doctors, dentists and clinics." },
      { name: "411.ca", why: "A long-running Canadian directory and phone lookup that helps keep NAP data consistent." },
    ],
    language:
      "Use Canadian spelling (colour, centre, neighbourhood, cheque). For Quebec, publish proper French pages written for Quebec readers, not machine translation, and use local terms (for example, plombier for plumber and déneigement for snow removal). Write postal codes as A1A 1A1 with a space, use two-letter province codes (ON, QC, BC), and keep phone numbers in one style such as (416) 555-0100. Quebec addresses often use French street types (rue, boulevard), so keep them identical across listings.",
    rules:
      "CASL (Canada's Anti-Spam Legislation) requires consent before sending commercial emails or texts, including review requests, and every message needs identification and an unsubscribe option. PIPEDA covers personal information in most provinces, and Quebec's Law 25 adds stricter privacy duties. The Competition Bureau treats fake or misleading reviews as deceptive marketing. In Quebec, the Charter of the French Language sets rules on French in commercial content and signage. Regulated professions such as dentists and lawyers also follow their provincial college or law society advertising rules.",
    tips: [
      "Create separate English and French versions of key pages for Quebec and bilingual markets, with hreflang and matching listing details.",
      "Never reuse US content with US spelling, pricing or regulations; Canadian customers notice and trust drops.",
      "Plan seasonal content for winter services such as snow removal, furnace repair and winter tires, which vary by province.",
      "Ask happy clients for reviews in the language they speak; French reviews help Quebec visibility as much as English ones help in Ontario.",
    ],
    faqs: [
      {
        q: "Do I need French pages if my business is outside Quebec?",
        a: "Not always. If you serve Ottawa, Gatineau, Eastern Ontario, New Brunswick or francophone communities elsewhere, French pages can bring real enquiries. If your customers are almost all English speaking, focus on English first.",
      },
      {
        q: "Is HomeStars worth it for a Canadian contractor?",
        a: "For many home service businesses, yes. HomeStars profiles often rank for trade searches in Canadian cities, and customers use them to compare contractors. Keep your details consistent with Google and respond to reviews there too.",
      },
      {
        q: "Can I send review request texts to customers in Canada?",
        a: "Yes, but CASL applies. You generally need consent or an existing business relationship, the message must identify your business, and it must include a simple way to opt out.",
      },
    ],
  },

  "united-kingdom": {
    overview: [
      "Google dominates local search in the UK, and the map pack is the main battleground for trades, dentists and solicitors. Apple Maps is widely used on iPhones and Bing powers some voice and AI results, so both are worth claiming. People search by town, city, borough and often by postcode district, especially in London.",
      "Trust is driven heavily by reviews. Beyond Google, many homeowners check trade platforms such as Checkatrade or TrustATrader before calling, and Trustpilot is widely recognised. The UK is made up of England, Scotland, Wales and Northern Ireland, with counties and local authorities inside them, so local pages should use the place names people actually search, not just the official ones.",
    ],
    directories: [
      { name: "Yell", why: "The UK's best-known business directory and a long-standing citation source." },
      { name: "Checkatrade", why: "A leading vetted trades platform where homeowners compare reviews before hiring." },
      { name: "TrustATrader", why: "Another vetted trades directory with verified customer reviews." },
      { name: "Trustpilot", why: "Widely recognised by UK consumers, and its ratings often appear in search results." },
      { name: "MyBuilder", why: "A job marketplace used by homeowners to find local tradespeople." },
      { name: "Tripadvisor", why: "Important for pubs, restaurants, hotels and attractions." },
    ],
    language:
      "Use British English (colour, organise, centre) and local trade terms such as plumber, joiner (common in the North and Scotland), electrician, solicitor and estate agent. Write postcodes in full with the space (for example, SW1A 1AA) and keep the same format on every listing. Show phone numbers in UK format, such as 020 7946 0000 for London or 0161 for Manchester, and use +44 only on international pages. In Wales, a Welsh-language version of key pages can help with trust, especially for public-facing services.",
    rules:
      "UK GDPR and the Data Protection Act 2018 cover customer data, and PECR governs marketing emails, texts and cookies. The Digital Markets, Competition and Consumers Act 2024 makes fake reviews and concealed incentivised reviews banned practices, enforced by the CMA. The ASA's CAP Code covers advertising claims on websites and social media. Regulated sectors have extra rules, for example the SRA for solicitors and the GDC for dentists, including how fees and reviews are presented.",
    tips: [
      "Target postcode districts and boroughs, not just city names, because Londoners and suburban customers often search that way.",
      "Join one or two vetted trades platforms and link them from your site so customers can verify your reviews.",
      "Keep Companies House details, trading name and listing names consistent, since mismatched names confuse both customers and search engines.",
      "For Scotland and Wales, write pages that reflect local differences in services, place names and, where relevant, regulations.",
    ],
    faqs: [
      {
        q: "Is Checkatrade or Trustpilot better for a UK trades business?",
        a: "They do different jobs. Checkatrade and TrustATrader are where homeowners compare tradespeople, while Trustpilot builds broader brand trust. Most trades businesses get more direct leads from trade platforms plus Google reviews.",
      },
      {
        q: "Can I offer a discount in exchange for reviews in the UK?",
        a: "Incentivised reviews must not be hidden, and under the DMCC Act concealed incentivised reviews and fake reviews are banned. Google's policies also prohibit offering incentives for reviews, so it is safer to simply ask every customer for honest feedback.",
      },
      {
        q: "Should I target London as one area?",
        a: "Usually not. London is huge, and the map pack depends on distance. Pages for the boroughs and districts you actually serve, such as Croydon or Islington, work much better than a single London page.",
      },
    ],
  },

  ireland: {
    overview: [
      "Google is the default search engine in Ireland, and local results are heavily shaped by reviews and proximity. Apple Maps and Bing are smaller but still worth claiming. Outside Dublin, people often search by county and by town, and many businesses serve a wide rural area around a main town.",
      "Word of mouth is powerful in Ireland, and online reviews act as its digital version. Customers often ask for recommendations in local Facebook groups and then check Google reviews before calling. Ireland has 26 counties, and Eircodes are now widely used for addresses, which helps map accuracy in rural areas where addresses can be vague.",
    ],
    directories: [
      { name: "Golden Pages", why: "Ireland's best-known business directory and a core citation." },
      { name: "Trustpilot", why: "Widely recognised for service and ecommerce businesses." },
      { name: "Tripadvisor", why: "Essential for pubs, restaurants, accommodation and tourism businesses." },
      { name: "WhatClinic", why: "Used by patients comparing dental, cosmetic and health clinics." },
      { name: "Facebook", why: "Local community groups and page recommendations drive real word-of-mouth enquiries." },
    ],
    language:
      "Use British and Irish spelling (colour, centre) and Irish place names as locals use them. Some towns have both English and Irish names, so check which version people search and include both where it helps. Include the Eircode on your site and listings (for example, D02 format for Dublin), and keep the same address lines everywhere. Write phone numbers as 01 for Dublin, 021 for Cork and so on, with +353 on international pages. Irish-language content is rarely needed for trades but can matter for Gaeltacht areas.",
    rules:
      "GDPR applies, overseen by the Data Protection Commission, and the ePrivacy Regulations cover marketing emails, texts and cookies. EU consumer law, including the Omnibus Directive, requires honesty about how reviews are collected and checked. The Competition and Consumer Protection Commission (CCPC) handles misleading commercial practices. Advertising claims are covered by the ASAI code. Regulated sectors such as solicitors and dentists also follow their professional body rules.",
    tips: [
      "Add your Eircode to Google Business Profile and your website, especially in rural areas where addresses are hard to match.",
      "Build pages for county towns and the surrounding area you cover, since many Irish searches combine a service with a county or town name.",
      "Be active in local community groups and sponsor local clubs; those links and mentions carry real local trust.",
      "For tourism-heavy areas like Galway, Kerry or Kilkenny, keep opening hours updated through the seasons.",
    ],
    faqs: [
      {
        q: "Do Eircodes help with local SEO in Ireland?",
        a: "They help with accuracy. Many rural addresses look similar, and an Eircode pins your exact location. Using it consistently helps customers, delivery services and maps find you.",
      },
      {
        q: "Can a Dublin business rank in surrounding towns?",
        a: "In the map pack, distance limits this. But a Dublin business that serves Swords, Bray or Naas can rank organically with genuine pages for those towns, backed by local reviews and projects.",
      },
      {
        q: "Is Golden Pages still worth listing on?",
        a: "Yes, as a citation. It is a trusted Irish directory, and an accurate listing helps confirm your business details. It is one part of a wider listings and reviews plan.",
      },
    ],
  },













};
