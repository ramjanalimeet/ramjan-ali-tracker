import type { IndustryDeep } from "./deep";
import type { Industry } from "./types";

/** The five main trades. Their titles, headings and leads are written by hand instead of following the shared pattern. */
export const CORE_INDUSTRIES: Industry[] = [
  {
    slug: "roofing-seo",
    name: "Roofers",
    short: "Roofing",
    category: "exterior",
    blurb: "Roof repair, replacement and storm work",
    custom: true,
    title: "Roofing Local SEO & AI Visibility Services",
    description:
      "Local SEO and AI visibility for roofing companies. Improve Google Maps rankings for roof repair, replacement and storm damage searches.",
    h1: ["Roofing SEO that fills the ", "schedule", "."],
    lead: "Homeowners with a leak or storm damage search Google and call one of the first three roofers they see. I get your roofing company into that short list for the jobs and towns you actually want.",
    problemTitle: "Storm chasers and lead sellers are taking your calls.",
    problem: [
      "Roofing is one of the most competitive local searches there is. Out-of-town storm crews, lead-generation sites and national brands all fight for the same homeowners, and many of them out-spend you on ads.",
      "The way to beat them is local trust: a complete and active Google Business Profile, real reviews that mention the work, and pages for each service and town you cover. That is very hard for a storm chaser to fake.",
      "I build that foundation, then keep it growing every month so you are already ranking when the next hail or hurricane season arrives.",
    ],
    searches: [
      "roof repair near me",
      "roofer near me",
      "roof replacement [city]",
      "storm damage roof repair",
      "hail damage roof inspection",
      "roof leak repair near me",
      "metal roofing contractor",
      "commercial roofing [city]",
      "roof insurance claim help",
      "emergency roof tarp service",
    ],
    ai: [
      "Who is a trustworthy roofer near me for a leak?",
      "Which local roofers have experience with hail damage?",
      "Should I repair or replace a 20-year-old roof?",
    ],
    focus: [
      {
        t: "Google Business Profile",
        d: "Primary and secondary categories, services, service areas, photos of real jobs and weekly posts.",
      },
      {
        t: "Service pages",
        d: "Dedicated pages for repair, replacement, storm damage, inspections, gutters and commercial roofing.",
      },
      {
        t: "Service area pages",
        d: "Genuinely useful pages for the towns you serve, with local job photos and details, not copy-paste spam.",
      },
      {
        t: "Reviews system",
        d: "A simple ask-every-customer process that brings in reviews mentioning roofs, towns and crews.",
      },
      {
        t: "Citations and links",
        d: "Consistent listings on the directories that matter, plus links from suppliers, local news and associations.",
      },
      {
        t: "Tracking",
        d: "Call tracking and form tracking so you see which searches turn into inspections and signed jobs.",
      },
    ],
    faq: [
      {
        q: "How long does roofing SEO take?",
        a: 'Profile and technical fixes often show movement in 4 to 8 weeks. Ranking in the map pack for competitive terms like "roof replacement" in a big metro usually takes 4 to 9 months of steady work.',
      },
      {
        q: "Can you help me rank in towns where I do not have an office?",
        a: "Yes, through service area pages and organic rankings. The map pack leans heavily on distance from the searcher, so towns far from your business address are won mainly through organic results rather than the map.",
      },
      {
        q: "Do you work with storm restoration companies?",
        a: "Yes, as long as you are a real local contractor with a verifiable address. I do not create fake listings or virtual offices, because Google suspends them and the business loses everything.",
      },
      {
        q: "What do I need to provide?",
        a: "Access to your Google Business Profile and website, photos from real jobs, and a few minutes a week to ask happy customers for reviews. I handle the rest.",
      },
    ],
    cta: "Be the roofer they call after the next storm.",
  },
  {
    slug: "plumbing-seo",
    name: "Plumbers",
    short: "Plumbing",
    category: "mechanical",
    blurb: "Emergency and high-value plumbing calls",
    custom: true,
    title: "Plumbing Local SEO & AI Visibility Services",
    description:
      "Local SEO and AI visibility for plumbing companies. Improve Google Maps rankings for emergency plumbing, drains, water heaters and sewer services.",
    h1: ["Plumbing SEO for the calls that ", "can't wait", "."],
    lead: "When a pipe bursts at 11pm, nobody scrolls to page two. I help plumbing companies rank in the map pack for emergency and high-value searches, so the phone rings with jobs worth taking.",
    problemTitle: "Emergency searches go to whoever Google trusts nearby.",
    problem: [
      "Plumbing searches are urgent and local. The homeowner searches, sees three businesses on the map, checks the stars and calls. If you are not in those three, you do not exist for that job.",
      "Google decides those three spots by relevance, distance and prominence. You cannot move your address, but you can make your profile, website and reviews the most relevant and trusted in your area.",
      "I also separate the work you want more of. A drain clog and a whole-house repipe are very different tickets, and your pages and profile should reflect which ones you are chasing.",
    ],
    searches: [
      "emergency plumber near me",
      "24 hour plumber [city]",
      "water heater replacement",
      "tankless water heater install",
      "drain cleaning near me",
      "sewer line repair [city]",
      "slab leak detection",
      "repipe specialist",
      "burst pipe repair",
      "gas line plumber",
    ],
    ai: [
      "Who is a reliable emergency plumber near me?",
      "Which plumber near me installs tankless water heaters?",
      "What should I do first when a pipe bursts?",
    ],
    focus: [
      {
        t: "Google Business Profile",
        d: "Correct categories, hours that match when you really answer, services, photos and regular posts.",
      },
      {
        t: "Service pages",
        d: "Separate pages for emergency service, water heaters, drains, sewer, leak detection and repipes.",
      },
      {
        t: "Service area pages",
        d: "Pages for the towns and neighborhoods you cover, with real job details and local proof.",
      },
      {
        t: "Reviews system",
        d: "A process that gets steady reviews mentioning the service, the town and the technician.",
      },
      {
        t: "Citations and links",
        d: "Clean, consistent listings plus local links from suppliers, sponsorships and community sites.",
      },
      {
        t: "Call tracking",
        d: "Know which calls came from Google Maps, which came from organic search, and what they were for.",
      },
    ],
    faq: [
      {
        q: "Should my Google profile say open 24 hours?",
        a: "Only if someone really answers the phone 24 hours. Google uses open hours when ranking, and listing hours you do not keep leads to bad reviews and can hurt you.",
      },
      {
        q: "How long does plumbing SEO take?",
        a: "Profile and technical fixes often show movement in 4 to 8 weeks. Competitive terms in a large metro usually take 4 to 9 months.",
      },
      {
        q: "Can you help me get more water heater and repipe jobs instead of small calls?",
        a: "Yes. We build pages and profile services around the work you want, and target keywords that signal bigger jobs.",
      },
      {
        q: "Do I need a new website?",
        a: "Usually not. Most plumbing sites need better structure, faster pages and stronger service pages, not a rebuild. The audit tells you which you need.",
      },
    ],
    cta: "Be the plumber they call first.",
  },
  {
    slug: "hvac-seo",
    name: "HVAC Companies",
    short: "HVAC",
    category: "mechanical",
    blurb: "AC, heating and system replacements",
    custom: true,
    title: "HVAC Local SEO & AI Visibility Services",
    description:
      "Local SEO and AI visibility for HVAC companies. Improve Google Maps rankings for AC repair, heating, heat pumps and system replacement searches.",
    h1: ["HVAC SEO that works in ", "every season", "."],
    lead: "AC repair in July, furnace calls in January, replacements and maintenance plans in between. I help HVAC companies rank for each, in the towns they serve, before the rush starts.",
    problemTitle: "If you start in June, you are already late.",
    problem: [
      "HVAC demand is seasonal, but rankings are not built in a week. Companies that win the summer AC rush did their SEO work in spring.",
      "I plan the year around your seasons: cooling pages ahead of summer, heating ahead of winter, and replacement, heat pump and maintenance plan content in the shoulder months when people research bigger decisions.",
      "Underneath it all is the same local foundation: a strong Google Business Profile, a fast site with clear service pages, consistent citations and a steady flow of reviews.",
    ],
    searches: [
      "ac repair near me",
      "hvac company [city]",
      "furnace repair near me",
      "heat pump installation",
      "ac replacement cost [city]",
      "emergency ac repair",
      "ductless mini split install",
      "hvac maintenance plan",
      "commercial hvac [city]",
      "indoor air quality service",
    ],
    ai: [
      "Who does honest AC repair near me?",
      "Is it better to repair or replace a 15-year-old AC?",
      "Which HVAC companies near me install heat pumps?",
    ],
    focus: [
      {
        t: "Google Business Profile",
        d: "Categories, services, seasonal posts and offers, photos of real installs and up-to-date hours.",
      },
      {
        t: "Service pages",
        d: "AC repair, heating, heat pumps, replacements, ductless, maintenance plans and indoor air quality.",
      },
      {
        t: "Service area pages",
        d: "Pages for each town you cover, with local job examples and climate-relevant advice.",
      },
      {
        t: "Seasonal content plan",
        d: "Articles and updates timed before each season so you rank before demand peaks.",
      },
      {
        t: "Reviews system",
        d: "Reviews that mention the system, the town and the tech, coming in every month.",
      },
      {
        t: "Tracking",
        d: "Calls and forms tracked by service so you can see where replacement leads come from.",
      },
    ],
    faq: [
      {
        q: "When should an HVAC company start SEO?",
        a: "Ideally two to four months before your busy season. Rankings take time to build, and starting early means you are in place when the calls spike.",
      },
      {
        q: "Can SEO bring replacement jobs, not just repairs?",
        a: "Yes. Replacement buyers research before they call. Pages and content on costs, options and financing bring in those higher-value leads.",
      },
      {
        q: "Do you help with maintenance plan sign-ups?",
        a: "I build a dedicated page and supporting content for your plan, and track sign-ups that come from search.",
      },
      {
        q: "How long until I see results?",
        a: "Profile and technical fixes often show movement in 4 to 8 weeks. Competitive terms in a big metro usually take 4 to 9 months.",
      },
    ],
    cta: "Be ready before the next heat wave.",
  },
  {
    slug: "septic-seo",
    name: "Septic Companies",
    short: "Septic",
    category: "mechanical",
    blurb: "Pumping, inspections and installs",
    custom: true,
    title: "Septic Local SEO & AI Visibility Services",
    description:
      "Local SEO and AI visibility for septic companies. Improve Google Maps rankings for pumping, inspections, repairs and installations in your service area.",
    h1: ["Septic SEO for ", "wide service areas", "."],
    lead: "Septic customers live spread out, across counties and small towns. I help septic pumping, inspection and installation companies show up everywhere they actually drive to, not just near the shop.",
    problemTitle: "Less competition, but a huge area to cover.",
    problem: [
      "Septic is less crowded online than plumbing or roofing, but the service area is the challenge. Your customers might be 40 minutes from your yard, in towns Google does not connect to your business yet.",
      "The fix is a clear structure: service pages for each job, plus useful pages for the counties and towns you serve. Combined with a strong profile and reviews from across that area, Google learns where you work.",
      'Septic also has strong seasonal and real estate demand. I plan content around home sales, maintenance reminders and problem searches like "septic backing up" that bring urgent calls.',
    ],
    searches: [
      "septic pumping near me",
      "septic tank cleaning [county]",
      "septic inspection for home sale",
      "septic system installation",
      "drain field repair",
      "septic backing up",
      "grease trap pumping",
      "aerobic septic maintenance",
      "septic tank locating",
      "perc test [county]",
    ],
    ai: [
      "Who does septic inspections for a home sale near me?",
      "How often should a septic tank be pumped?",
      "My septic is backing up. Who should I call?",
    ],
    focus: [
      {
        t: "Google Business Profile",
        d: "Service area set up correctly, the right categories and services, photos from real jobs and regular posts.",
      },
      {
        t: "Service pages",
        d: "Pumping, inspections, real estate inspections, repairs, drain fields, installs and commercial work.",
      },
      {
        t: "County and town pages",
        d: "Pages for the counties and towns you cover, with useful local detail such as soil, permits and typical systems.",
      },
      {
        t: "Reviews system",
        d: "Steady reviews from customers across your whole area, mentioning the town and the service.",
      },
      {
        t: "Real estate partners",
        d: "Content and links that make you the go-to for inspection searches by agents and buyers.",
      },
      {
        t: "Tracking",
        d: "See which towns and services the calls come from so we can push the profitable ones.",
      },
    ],
    faq: [
      {
        q: "Is septic SEO worth it in a rural market?",
        a: "Usually yes. Competition is lighter, so good foundations often move rankings faster than in crowded metro trades, and each job is valuable.",
      },
      {
        q: "Can I rank in a county far from my address?",
        a: "You can rank organically there with good county and town pages. The map pack is harder far from your address, but rural searches often show fewer competitors in the map.",
      },
      {
        q: "Do you write about local septic rules?",
        a: "I write useful, general content and link to the official county or state source for the specific rules, which you or your team confirm before anything goes live.",
      },
      {
        q: "What do you need from me?",
        a: "Access to your profile and website, job photos, the list of towns and counties you serve, and a few minutes a week for reviews.",
      },
    ],
    cta: "Be the septic company every town in your area finds.",
  },
  {
    slug: "home-services-seo",
    name: "Other Home Services",
    short: "Home Services",
    category: "specialty",
    blurb: "Any trade not listed here",
    custom: true,
    title: "Home Services Local SEO & AI Visibility",
    description:
      "Local SEO and AI visibility for home service businesses. Improve Google Maps rankings and qualified leads for contractors and service companies.",
    h1: ["Local SEO for ", "home service", " businesses."],
    lead: "If customers search Google and then call you to come to their home, local SEO is how you get found. I work with home-service companies across trades, with the same proven local foundations.",
    problemTitle: "Different trade, same three ranking factors.",
    problem: [
      "Google ranks local businesses on three things: relevance to the search, distance from the searcher, and prominence, meaning how well known and trusted the business is. That is true whether you fix garage doors or treat termites.",
      "What changes by trade is the detail: which categories to use, which services deserve their own page, when demand peaks, and what customers worry about before they call.",
      "I learn your trade, look at who is winning in your area and why, then build the profile, pages, reviews and links to beat them.",
    ],
    searches: [
      "electrician near me",
      "garage door repair [city]",
      "pest control near me",
      "lawn care service [city]",
      "pool cleaning near me",
      "house cleaning service",
      "water damage restoration",
      "interior painters [city]",
      "tree removal near me",
      "pressure washing [city]",
    ],
    ai: [
      "Who is the best-reviewed contractor near me for this job?",
      "Which local company can come out this week?",
      "What should I ask before hiring a home service company?",
    ],
    focus: [
      {
        t: "Google Business Profile",
        d: "The right categories for your trade, full services list, service areas, real photos and posts.",
      },
      {
        t: "Service pages",
        d: "One focused page per core service, written around what customers ask before booking.",
      },
      {
        t: "Service area pages",
        d: "Useful pages for the towns you serve, built from real jobs, not templates.",
      },
      {
        t: "Reviews system",
        d: "A simple process to ask every happy customer, with replies that build trust.",
      },
      {
        t: "Citations and links",
        d: "Consistent listings and local links from suppliers, associations and community sites.",
      },
      {
        t: "Tracking and reports",
        d: "Calls, forms and rankings in one plain-English monthly report.",
      },
    ],
    faq: [
      {
        q: "My trade is not listed. Can you still help?",
        a: "Very likely. If your customers search Google for a service and you go to them, or they come to you locally, the same local SEO approach applies. The audit will confirm it.",
      },
      {
        q: "Do you work with franchises?",
        a: "Yes, for individual franchise locations, as long as the brand guidelines let us manage the local profile and location pages.",
      },
      {
        q: "How long does it take?",
        a: "Profile and technical fixes often show movement in 4 to 8 weeks. Competitive terms in a large metro usually take 4 to 9 months.",
      },
    ],
    cta: "Get found by the customers already searching.",
  },
];

/** Search habits, categories, pages, seasons and mistakes for the five main trades. */
export const CORE_DEEP: Record<string, IndustryDeep> = {
  "roofing-seo": {
    market: [
      "Roofing has two kinds of customer. Someone with a leak or missing shingles wants a roofer today and calls the first trusted name on the map. Someone planning a full replacement compares three or four companies, reads reviews and looks for photos of similar roofs.",
      "The second group spends far more, but most roofing websites give them one short page. Clear answers on materials, warranties, insurance and what the job involves are what win the inspection.",
    ],
    categories: {
      primary: "Roofing contractor",
      secondary: ["Gutter cleaning service (only if you clean gutters)", "Siding contractor", "Skylight contractor"],
    },
    pages: [
      { page: "Roof replacement", why: "The highest-value job, researched for weeks before anyone calls" },
      { page: "Roof repair and leaks", why: "Urgent searches that turn into calls the same day" },
      { page: "Storm and hail damage", why: "Demand jumps overnight, so the page has to exist before the storm" },
      { page: "Roof inspections", why: "An easy first step for homeowners, buyers and insurance questions" },
      { page: "Commercial or metal roofing", why: "A different buyer with different questions. Only if you do this work" },
    ],
    seasons: [
      { when: "Late winter", what: "Prepare storm pages, photos and profile posts before hail season" },
      { when: "Spring and summer", what: "Storm damage, inspections and leak repairs at their peak" },
      { when: "Fall", what: "Replacements and repairs before the cold weather" },
      { when: "Winter", what: "Emergency leaks and ice dams in cold regions. Time to build new pages" },
    ],
    mistakes: [
      "One page for repair, replacement and storm work together",
      "No photos of real local roofs, only stock images",
      "Building the storm page after the storm",
      "Listing an address in a town where you have no office",
    ],
    guide: { href: "/blog/roofing-storm-damage-leads", label: "Winning storm damage searches" },
  },
  "plumbing-seo": {
    market: [
      "Most plumbing calls start with a problem: no hot water, a blocked drain, water on the floor. People search from a phone, look at three results on the map and call the one that is open and well reviewed.",
      "Bigger jobs behave differently. Repipes, sewer lines and tankless water heaters are compared over days, so the plumber who explains the options and the process gets the visit.",
    ],
    categories: {
      primary: "Plumber",
      secondary: ["Water heater installation service (if listed)", "Drainage service", "Septic system service (only if you offer it)"],
    },
    pages: [
      { page: "Emergency plumbing", why: "The most urgent searches. Only promise the hours you really answer" },
      { page: "Water heater repair and replacement", why: "Steady demand all year with a good job value" },
      { page: "Drain cleaning", why: "High volume, and often the first job for a new customer" },
      { page: "Sewer line repair", why: "High-value work that people research carefully" },
      { page: "Leak detection and repiping", why: "Fewer searches, but some of the largest residential jobs" },
    ],
    seasons: [
      { when: "Winter", what: "Frozen and burst pipes, water heater failures" },
      { when: "Spring", what: "Sump pumps, sewer backups and outdoor taps" },
      { when: "Summer", what: "Sewer lines, irrigation leaks and remodel plumbing" },
      { when: "Holidays", what: "Kitchen drains and disposals. Post your real holiday hours" },
    ],
    mistakes: [
      "Saying open 24 hours when nobody answers at night",
      "One services page for everything from clogs to repipes",
      "Phone number hard to find or not clickable on mobile",
      "Reviews that never mention the job or the town",
    ],
    guide: { href: "/blog/high-value-plumbing-keywords", label: "Plumbing keywords that bring high-value jobs" },
  },
  "hvac-seo": {
    market: [
      "HVAC searches change with the weather. In a heat wave or cold snap people want someone today, and the map pack decides who gets the call. Reviews, opening hours and distance matter most.",
      "System replacements are planned. Homeowners compare prices, efficiency and financing, and ask whether a repair is still worth it. Helpful pages on those questions bring the larger jobs in the quiet months.",
    ],
    categories: {
      primary: "HVAC contractor",
      secondary: ["Air conditioning repair service", "Furnace repair service", "Heating contractor"],
    },
    pages: [
      { page: "AC repair", why: "The biggest summer search in most warm areas" },
      { page: "Furnace and heating repair", why: "The same urgency in winter, with its own keywords" },
      { page: "AC and furnace replacement", why: "The highest-value job. Cover options, process and financing" },
      { page: "Heat pumps and mini splits", why: "Growing interest and many questions, with few good local pages" },
      { page: "Maintenance plans", why: "Repeat income that keeps the team busy between seasons" },
    ],
    seasons: [
      { when: "Spring", what: "AC tune-ups. Cooling pages and photos ready before the first hot week" },
      { when: "Summer", what: "AC repair peak. Keep hours and posts current" },
      { when: "Fall", what: "Heating checks and furnace pages before the first cold night" },
      { when: "Winter", what: "Furnace repair peak, and research for spring replacements" },
    ],
    mistakes: [
      "Starting summer SEO work in June",
      "Heating and cooling squeezed onto one page",
      "No page for replacements or financing questions",
      "The same Google profile photos and posts all year",
    ],
    guide: { href: "/blog/hvac-seo-calendar", label: "The month-by-month HVAC SEO calendar" },
  },
  "septic-seo": {
    market: [
      "Septic customers usually search for one of three reasons: something is backing up, the tank is due for pumping, or a house is being sold. Each one needs its own page, because the questions and the urgency are different.",
      "Many live outside town, so they often search by county or small town name. A company with clear area pages can be found in places where competitors have never mentioned that they work.",
    ],
    categories: {
      primary: "Septic system service",
      secondary: ["Drainage service", "Excavating contractor (only if you do this work)", "Portable toilet supplier (only if you rent them)"],
    },
    pages: [
      { page: "Septic tank pumping", why: "The most searched job, and the start of a repeat customer" },
      { page: "Septic inspections for home sales", why: "Agents and buyers need it on a deadline" },
      { page: "Septic repair and backups", why: "Urgent problem searches that turn into calls" },
      { page: "Drain field repair", why: "Higher-value work that homeowners research first" },
      { page: "System installation", why: "The largest jobs, with questions about permits and soil" },
    ],
    seasons: [
      { when: "Spring", what: "Wet ground and drain field problems. Home sales begin" },
      { when: "Summer", what: "Inspections for home sales, installs and full-house visits" },
      { when: "Fall", what: "Pumping before the ground freezes and before holiday guests" },
      { when: "Winter", what: "Emergency backups. A good time to build county and town pages" },
    ],
    mistakes: [
      "Only mentioning the town where the office is",
      "No separate page for real estate inspections",
      "Copying the same text onto every county page",
      "Not asking for reviews from customers in far towns",
    ],
    guide: { href: "/blog/how-to-get-more-septic-pumping-customers", label: "The 90-day septic SEO plan" },
  },
  "home-services-seo": {
    market: [
      "Home service customers search in two moods. In an emergency they call the first trusted business that is open. For a planned project they compare photos, reviews and prices for days.",
      "Knowing which mood brings your best jobs decides the plan: speed, hours and reviews for urgent work, or detailed pages and project photos for bigger projects.",
    ],
    categories: {
      primary: "The exact name of your main trade",
      secondary: ["Other trades you really offer", "Nothing you only do once a year"],
    },
    pages: [
      { page: "Your best-paying service", why: "The first page to build, because every new lead is worth the most" },
      { page: "Your most searched service", why: "Brings steady calls and new customers" },
      { page: "Emergency or same-day service", why: "Only if you really offer it. These visitors call fast" },
      { page: "Your main towns", why: "Shows Google and customers where you work" },
      { page: "Reviews and past projects", why: "Helps careful customers choose you" },
    ],
    seasons: [
      { when: "Spring", what: "Outdoor work, repairs and home projects pick up" },
      { when: "Summer", what: "Cooling, pools, pests and moving season" },
      { when: "Fall", what: "Maintenance and repairs before the cold" },
      { when: "Winter", what: "Emergencies, indoor work and planning next year's pages" },
    ],
    mistakes: [
      "A broad category such as Contractor instead of your real trade",
      "All services on one long page",
      "Stock photos instead of your team and your jobs",
      "Asking for reviews only once in a while",
    ],
    guide: { href: "/blog/local-seo-checklist-for-contractors", label: "The local SEO checklist" },
  },
};
