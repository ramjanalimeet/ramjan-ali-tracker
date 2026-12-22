/**
 * Industry depth for rental services, dental and medical practices, law firms,
 * financial, insurance and real estate offices, and automotive businesses.
 * Same shape as DEEP in ./deep.
 */
import type { IndustryDeep } from "./deep";
import { GUIDES } from "./deep";

export const DEEP_EXTRA_5: Record<string, IndustryDeep> = {
  "dentist-seo": {
    market: [
      "Most people choose a dentist on two filters before anything else: is it close to home or work, and does it take my insurance. After that, reviews about gentle care, clear pricing and short waits decide it. A new patient rarely calls a practice that does not show its accepted plans or new-patient process online.",
      "Emergency searches (\"chipped tooth\", \"tooth pain dentist open today\") behave differently. They are decided in minutes by who shows real same-day availability. High-value treatment searches like implants, veneers and Invisalign are researched for weeks, and patients compare before-and-after work and how each practice explains the process.",
    ],
    categories: { primary: "Dentist", secondary: ["Cosmetic dentist", "Emergency dental service", "Teeth whitening service"] },
    pages: [
      { page: "New patients and insurance accepted", why: "The page most patients check before they call" },
      { page: "Emergency dental care", why: "Only if you hold same-day slots. These visits convert fast" },
      { page: "Dental implants", why: "High-value treatment that patients research over weeks" },
      { page: "Cosmetic dentistry and veneers", why: "Needs your own case photos, shared with consent" },
      { page: "Teeth cleaning and checkups", why: "The core recall service that builds a long-term patient base" },
    ],
    seasons: [
      { when: "January insurance reset", what: "Many plans reset benefits. Update accepted plans and new-patient openings" },
      { when: "Back to school", what: "Family checkups before the school year. Promote family scheduling" },
      { when: "Fall into December", what: "Patients use remaining benefits before year end. Highlight open appointments" },
      { when: "Year-round", what: "Dental emergencies. Keep hours and same-day policy accurate on the profile" },
    ],
    mistakes: [
      "Review replies that confirm someone is a patient or mention their treatment, which can break privacy rules like HIPAA",
      "No list of accepted insurance plans anywhere on the site",
      "Stock smile photos instead of your own team and office",
      "One treatments page instead of a page for each major service",
    ],
    guide: GUIDES.reviews,
  },
  "chiropractor-seo": {
    market: [
      "Chiropractic searches usually start with the pain, not the profession: \"lower back pain relief\", \"neck pain after car accident\", \"sciatica treatment near me\". Patients want to know if you treat their problem, whether you take their insurance and how soon they can get in. Walk-in or same-week availability is a strong selling point.",
      "There are also distinct niches with their own buyers. Auto injury patients often arrive through attorneys or insurance claims. Sports and prenatal patients choose based on experience with their situation. A clinic that builds a page for each niche, without overpromising results, reaches far more people than a single services page.",
    ],
    categories: { primary: "Chiropractor", secondary: ["Massage therapist (only with licensed staff)", "Acupuncturist (only if offered)"] },
    pages: [
      { page: "Back pain treatment", why: "The most common reason people search for a chiropractor" },
      { page: "Neck pain and headaches", why: "A large search group, often linked to desk work" },
      { page: "Auto accident injury care", why: "A distinct patient path involving insurance and documentation" },
      { page: "Sports chiropractic", why: "Athletes choose based on experience with their sport" },
      { page: "New patient visit and insurance", why: "Explains the first exam, cost questions and plans accepted" },
    ],
    seasons: [
      { when: "January", what: "New fitness goals and new insurance plans. Update new-patient info" },
      { when: "Spring and summer", what: "Yard work, sports and travel strains" },
      { when: "Winter", what: "Slip-and-fall injuries and snow shoveling strain in colder regions" },
      { when: "Year-round", what: "Auto injury cases and desk-related neck and back pain" },
    ],
    mistakes: [
      "Health claims your state board or ad rules would not allow",
      "Review replies that confirm someone is a patient or describe their condition",
      "No clear explanation of the first visit and what it costs",
      "Ignoring auto injury content when it is a big part of the practice",
    ],
    guide: GUIDES.reviews,
  },
  "personal-injury-lawyer-seo": {
    market: [
      "Personal injury is one of the most competitive local searches there is. Injured people and their families search soon after a crash or fall, often on a phone, and contact several firms. The firm that answers quickly, offers a free consultation and explains how fees work tends to sign the case.",
      "Intent is specific to the accident type. Someone hit by a truck searches differently from someone hurt in a slip and fall, and both want a firm that clearly handles their kind of case. Practice-area pages for each case type, plus city pages backed by real local presence, matter more than one broad page. Local Services Ads are common in this field, so the organic and map results have to earn the clicks below them.",
    ],
    categories: { primary: "Personal injury attorney", secondary: ["Law firm", "Attorney"] },
    pages: [
      { page: "Car accident claims", why: "The largest case type and the most searched" },
      { page: "Truck accident claims", why: "Higher-stakes cases with different evidence and parties" },
      { page: "Slip and fall and premises liability", why: "Distinct searches from people unsure whether they have a case" },
      { page: "Wrongful death claims", why: "Families need a careful, respectful page that explains the process" },
      { page: "How contingency fees work", why: "Answers the cost question that stops many people from calling" },
    ],
    seasons: [
      { when: "Winter", what: "Ice and snow crashes and slip-and-fall injuries in colder states" },
      { when: "Summer", what: "Road trips, motorcycles and pool injuries" },
      { when: "Holidays", what: "More travel and impaired driving. Make sure intake answers after hours" },
      { when: "Year-round", what: "Car accidents. Response time on calls and forms decides cases" },
    ],
    mistakes: [
      "Publishing case results or testimonials without the disclaimers your state bar may require",
      "Calling the firm \"specialists\" or \"experts\" where state rules limit those words",
      "Intake calls going to voicemail on nights and weekends",
      "One practice-area page for every type of injury",
    ],
    guide: GUIDES.lsaVsSeo,
  },
  "family-lawyer-seo": {
    market: [
      "Family law clients are often in a hard moment and search privately. Many research for weeks before calling, reading about divorce steps, custody and support. The firm whose pages answer those questions plainly, with a calm and respectful tone, is the one they trust enough to call.",
      "Referrals from friends, therapists and other lawyers are a big source, but clients still read reviews and bios before booking. Fee transparency (consultation fees, retainers, flat-fee options) and clear notes on which counties' courts you work in help people self-select before the first call.",
    ],
    categories: { primary: "Family law attorney", secondary: ["Divorce lawyer", "Law firm"] },
    pages: [
      { page: "Divorce", why: "The core practice area. Explain contested and uncontested paths in your state" },
      { page: "Child custody", why: "The topic parents worry about most. Needs its own detailed page" },
      { page: "Child support", why: "Searched for both new cases and changes to existing orders" },
      { page: "Prenuptial and postnuptial agreements", why: "Planned, lower-conflict work found through research" },
      { page: "Consultation and fees", why: "Tells clients what the first meeting covers and how billing works" },
    ],
    seasons: [
      { when: "After the holidays", what: "Many people start researching divorce in January. Have fresh content and open consult slots" },
      { when: "Back to school", what: "Custody schedules and relocation questions. Refresh custody content" },
      { when: "Spring and summer", what: "Summer visitation and holiday parenting plans. Prenups ahead of wedding season" },
      { when: "Tax season", what: "Questions on support, dependents and filing status after divorce" },
    ],
    mistakes: [
      "Review replies that confirm someone was a client or mention their case",
      "Testimonials used without checking your state's attorney advertising rules",
      "No mention of which counties or courts you practice in",
      "Aggressive marketing tone that scares off people who want a calm process",
    ],
    guide: GUIDES.reviews,
  },
  "accountant-seo": {
    market: [
      "Accounting searches split by who is searching. Individuals look for tax preparation, mostly in a short window before the filing deadline, and choose on price, convenience and trust. Small business owners look for bookkeeping, payroll and tax planning, and want an ongoing relationship with someone who understands their industry.",
      "Many firms rely on referrals and never build pages for the services people actually search. A firm that names its niches (contractors, restaurants, medical practices, real estate investors) and explains its process and fee structure can win clients who are unhappy with their current accountant.",
    ],
    categories: { primary: "Accountant", secondary: ["Certified public accountant (only if licensed)", "Tax preparation service", "Bookkeeping service"] },
    pages: [
      { page: "Individual tax preparation", why: "High seasonal volume and a gateway to other services" },
      { page: "Small business accounting", why: "Recurring monthly clients with long-term value" },
      { page: "Bookkeeping services", why: "Owners search for this when they fall behind" },
      { page: "Tax planning", why: "Higher-value advisory work for business owners and high earners" },
      { page: "Industries you serve", why: "Owners want an accountant who knows their kind of business" },
    ],
    seasons: [
      { when: "January to April tax season", what: "Peak search volume. Profile hours, booking and document upload must be ready" },
      { when: "Extension season", what: "Late filers and business extensions through fall" },
      { when: "Year end", what: "Tax planning before December 31. Publish planning content in the fall" },
      { when: "New business season", what: "New owners in January need entity setup, payroll and books" },
    ],
    mistakes: [
      "Starting to market in March, when people have already chosen",
      "Using \"CPA\" in the name or category when no one at the firm holds the license",
      "No secure document upload or client portal mentioned",
      "Not naming the industries you know best",
    ],
    guide: GUIDES.checklist,
  },
  "real-estate-agent-seo": {
    market: [
      "Real estate clients choose agents mostly through referrals and past relationships, but almost everyone looks the agent up first. Sellers compare local sales experience, marketing and reviews. Buyers search neighborhoods and listings first and often find an agent through that research.",
      "Portals dominate listing searches, so an agent's website wins on local knowledge instead: neighborhood guides, school and commute information, and recent sales in the area. Relocation buyers and investors are especially open to finding an agent through search, because they have no local network yet.",
    ],
    categories: { primary: "Real estate agent", secondary: ["Real estate agency", "Real estate consultant"] },
    pages: [
      { page: "Sell your home", why: "Sellers are the highest-value clients. Explain your process and marketing plan" },
      { page: "Buy a home", why: "Guides buyers through steps and leads to a consultation" },
      { page: "Neighborhood guides", why: "Where agents can beat portals, with real local detail" },
      { page: "Relocation services", why: "Out-of-town buyers search for agents who know the area" },
      { page: "Investment properties", why: "Investors want agents who understand rents, zoning and returns" },
    ],
    seasons: [
      { when: "Late winter", what: "Sellers plan spring listings. Publish seller guides and market updates" },
      { when: "Spring and summer", what: "Peak buying and listing season in most markets" },
      { when: "Back to school", what: "Families want to move before the school year. Push school-area content" },
      { when: "Fall and winter", what: "Slower market with motivated buyers and sellers. Relocation moves continue" },
    ],
    mistakes: [
      "Brokerage name and license details missing from the site, as many states require",
      "A Business Profile set up at a home address you do not want public",
      "Only IDX listings, with no original neighborhood content",
      "Not asking past clients for reviews at closing",
    ],
    guide: GUIDES.areaPages,
  },
  "auto-repair-seo": {
    market: [
      "Drivers search for auto repair in two moods. Breakdowns and warning lights (\"check engine light on\", \"car shaking when braking\") are urgent, and drivers pick a nearby shop with good reviews and quick appointments. Maintenance searches are planned, and drivers choose on trust, price clarity and whether the shop works on their make.",
      "Trust is the main thing drivers worry about: will they get an honest diagnosis or an upsell. Reviews that mention honesty, explanation and fair pricing carry a lot of weight, and so do certifications, warranties and photos of the actual shop and techs.",
    ],
    categories: { primary: "Auto repair shop", secondary: ["Brake shop", "Oil change service", "Transmission shop (only if you rebuild or replace them)"] },
    pages: [
      { page: "Check engine light diagnostics", why: "The most common urgent search, and the start of many bigger repairs" },
      { page: "Brake repair", why: "High-volume searches with clear symptoms drivers recognize" },
      { page: "Engine repair", why: "High-value work where drivers compare shops carefully" },
      { page: "Scheduled maintenance", why: "Recurring customers. Mention the makes you service" },
      { page: "Warranty and certifications", why: "Answers the trust question before the driver calls" },
    ],
    seasons: [
      { when: "Winter", what: "Batteries, heaters and cold-start problems. Promote winter checks in fall" },
      { when: "Summer", what: "AC repair and overheating. Have AC pages ready by late spring" },
      { when: "Before road trips", what: "Pre-trip inspections ahead of summer and holiday travel" },
      { when: "Year-round", what: "Check engine lights, brakes and breakdowns" },
    ],
    mistakes: [
      "No mention of the makes and models you specialize in",
      "Warranty on parts and labor not explained",
      "Ignoring reviews that complain about price instead of replying calmly",
      "No online booking or clear way to request an appointment",
    ],
    guide: GUIDES.reviews,
  },
  "auto-detailing-seo": {
    market: [
      "Detailing is a visual, want-based purchase. Car owners search for interior cleaning, paint correction or ceramic coating, then judge each business mostly by photos of past work and reviews. High-end services like coatings and paint protection are researched for weeks and compared closely.",
      "Mobile detailers and shop-based detailers compete for the same searches but sell different things: convenience versus a controlled environment. Mobile businesses need clear service areas and a service-area profile, while shops need a verified location and photos of the facility.",
    ],
    categories: { primary: "Car detailing service", secondary: ["Car wash (only if you offer washes)", "Window tinting service (only if you tint)"] },
    pages: [
      { page: "Interior detailing", why: "The most common service, and often a first purchase" },
      { page: "Paint correction", why: "A skilled service where before-and-after photos sell the job" },
      { page: "Ceramic coating", why: "High-value and heavily researched. Explain prep, care and warranty terms" },
      { page: "Mobile detailing", why: "Convenience searches. List the areas you travel to" },
      { page: "Detailing packages", why: "Clear package names make choosing and booking easier" },
    ],
    seasons: [
      { when: "Spring", what: "Pollen, winter salt and grime. Peak for full details" },
      { when: "Summer", what: "Coatings and protection before road trips and car shows" },
      { when: "Fall", what: "Protection before winter in salt states. Promote coating and sealant work" },
      { when: "Year-round", what: "Pre-sale details for car sellers and lease returns" },
    ],
    mistakes: [
      "Using stock or manufacturer photos instead of your own work",
      "Mobile service area not defined, so you get far-away bookings",
      "No clear package list or what each package includes",
      "Ceramic coating claims that overstate how long protection lasts",
    ],
    guide: GUIDES.areaPages,
  },
};
