/**
 * Trade-specific depth for the second batch of industry pages (outdoor,
 * cleaning, specialty and exterior trades). Same shape as DEEP in ./deep.
 */
import type { IndustryDeep } from "./deep";
import { GUIDES } from "./deep";

export const DEEP_EXTRA_2: Record<string, IndustryDeep> = {
  "mold-remediation-seo": {
    market: [
      "Mold searches start with fear and a smell. Homeowners search what they see (\"black mold in bathroom\", \"mold in attic\", \"mold after water damage\") and want two answers fast: is this dangerous, and who can test it. Many are also mid-sale, with a home inspector's report in hand and a closing date coming up.",
      "Because the customer cannot judge the work themselves, trust decides the call. Clear explanations of testing versus removal, honest scope (not every spot needs a full remediation), visible certifications and reviews that mention calm, clear communication do more than any \"toxic mold\" scare copy.",
    ],
    categories: { primary: "Mold remediation service", secondary: ["Water damage restoration service", "Air duct cleaning service"] },
    pages: [
      { page: "Mold inspection and testing", why: "The first step most homeowners search for, and the entry point to bigger jobs" },
      { page: "Attic mold remediation", why: "Common in home sale inspections, often a larger, well-defined job" },
      { page: "Basement and crawl space mold", why: "Searched by location in the house. Pairs with moisture control work" },
      { page: "Mold after water damage", why: "Catches homeowners and insurers after leaks and floods" },
      { page: "Mold for real estate transactions", why: "Agents and buyers need fast scheduling and clear written reports" },
    ],
    seasons: [
      { when: "Spring", what: "Snowmelt and rain bring basement mold. Have crawl space and basement pages current" },
      { when: "Summer", what: "Humidity peaks. Bathroom and HVAC-related mold questions rise" },
      { when: "Fall", what: "Attic mold found during roof and insulation work. Build contractor referrals" },
      { when: "Year-round", what: "Home sale inspections. Keep turnaround times and report samples on the site" },
    ],
    mistakes: [
      "Fear-based copy about \"toxic mold\" that reads like a scam to careful buyers",
      "Not explaining the difference between testing and remediation, or doing both on one job where your state does not allow it",
      "State mold license numbers missing where your state licenses mold work",
      "No before, during and after photos of containment, so the work looks like simple cleaning",
    ],
    guide: GUIDES.reviews,
  },
  "junk-removal-seo": {
    market: [
      "Junk removal searches are fast and practical. Someone is staring at an old couch, a dead fridge or a garage full of boxes, and they want to know two things: can you come this week, and roughly what will it cost. They usually call or text the first two or three listings that look real and show truck-load pricing in plain words.",
      "The bigger jobs come from different people. Estate cleanouts are booked by adult children, executors and real estate agents, often from out of town. Hoarding and foreclosure cleanouts come from property managers. These buyers care about discretion, donation and recycling, and a clear before-and-after record more than speed.",
    ],
    categories: { primary: "Junk removal service", secondary: ["Dumpster rental service", "Demolition contractor", "Waste management service"] },
    pages: [
      { page: "Furniture removal", why: "The most common single-item search, and an easy first job" },
      { page: "Estate and whole-home cleanouts", why: "The highest-value residential work, booked by families and agents" },
      { page: "Appliance removal", why: "Steady volume, often searched with \"near me\" and same-day intent" },
      { page: "Construction debris removal", why: "Repeat work from contractors and remodelers" },
      { page: "Hot tub and shed removal", why: "Specific, higher-ticket searches with few strong local pages" },
    ],
    seasons: [
      { when: "Spring", what: "Garage and basement cleanouts. Push before-and-after photos on the profile" },
      { when: "Summer", what: "Moves and home sales. Line up real estate agent referrals" },
      { when: "Fall", what: "Yard debris, shed and hot tub removal before winter" },
      { when: "Year-round", what: "Estate cleanouts. Keep a dedicated page with how you handle keepsakes and donations" },
    ],
    mistakes: [
      "Hiding all pricing, so price-shoppers call a competitor that explains load sizes",
      "No page for estate cleanouts, the jobs families book with the least price pressure",
      "Never mentioning where items go, when donation and recycling are why many people choose you",
      "Listing a storage yard address on the profile that customers cannot visit",
    ],
    guide: GUIDES.mapPack,
  },
  "lawn-care-seo": {
    market: [
      "Lawn care is a subscription business sold one street at a time. Homeowners search \"lawn care near me\" or \"lawn fertilization program\" and expect to see a company already working on their block. Proximity, a strong review count and clear program information decide most signups.",
      "Customers rarely understand what a treatment program includes, so the company that explains it simply (how many visits, what each one does, what happens with weeds and grubs) wins the researcher. Mowing-only buyers are more price-driven and switch often, so the real value is in treatment plans that renew every year.",
    ],
    categories: { primary: "Lawn care service", secondary: ["Landscaper", "Lawn sprinkler system contractor", "Pest control service (if licensed for it)"] },
    pages: [
      { page: "Lawn fertilization and weed control program", why: "The recurring revenue page. Explain each round in plain words" },
      { page: "Lawn mowing service", why: "High-volume search and a way into the neighborhood" },
      { page: "Aeration and overseeding", why: "A strong fall search with clear timing" },
      { page: "Grub and insect control", why: "Problem searches when brown patches appear" },
      { page: "Organic or low-chemical lawn care", why: "A growing search. Only build it if your program truly fits" },
    ],
    seasons: [
      { when: "Late winter", what: "Program signups start. Have pricing structure and signup forms ready" },
      { when: "Spring", what: "Mowing and first treatments. Ask new customers for reviews early" },
      { when: "Summer", what: "Grubs, drought stress and weed complaints. Publish problem pages" },
      { when: "Fall", what: "Aeration, overseeding and next year's renewals" },
    ],
    mistakes: [
      "No pesticide applicator license shown, when your state requires one for weed and insect treatments",
      "A vague \"lawn programs\" page with no visit schedule or what each round includes",
      "Service area set too wide, so routes get stretched by one-off customers",
      "Only asking for reviews at the end of the season, when people have stopped thinking about the lawn",
    ],
    guide: GUIDES.areaPages,
  },
  "tree-service-seo": {
    market: [
      "Tree work has two kinds of buyer. After a storm, someone with a limb on the roof calls whoever answers and can come today. The rest of the year, homeowners researching a removal or a big trim compare three or four quotes and look hard at insurance, equipment and whether there is a certified arborist on staff.",
      "Tree work is dangerous and the damage from a bad job is expensive, so trust signals matter more than price. Photos of crews working safely near homes, proof of insurance and arborist credentials, and reviews that mention cleanup and care for the property are what move people from quote to booking.",
    ],
    categories: { primary: "Tree service", secondary: ["Arborist service", "Landscaper"] },
    pages: [
      { page: "Tree removal", why: "The highest-value core job. Show how you remove trees near houses and lines" },
      { page: "Tree trimming and pruning", why: "Steady demand and the start of most long-term clients" },
      { page: "Emergency and storm damage tree service", why: "Urgent calls that are won by whoever already ranks" },
      { page: "Stump grinding", why: "A separate search, often a quick add-on or standalone job" },
      { page: "Certified arborist and tree health", why: "For disease, risk assessments and homeowners who want trees saved" },
    ],
    seasons: [
      { when: "Spring", what: "Storm season starts. Make sure emergency hours and storm page are accurate" },
      { when: "Summer", what: "Storms and disease problems. Post real storm jobs on the profile" },
      { when: "Fall", what: "Hurricane season in coastal regions, and pruning before winter" },
      { when: "Winter", what: "Dormant pruning and planned removals. Good time to book bigger jobs" },
    ],
    mistakes: [
      "No proof of insurance or arborist certification on the site",
      "Claiming 24/7 storm response without a crew that can actually go out",
      "Only showing finished stumps, never the setup and rigging near homes that builds trust",
      "No stump grinding page, so that search goes to a one-machine competitor",
    ],
    guide: GUIDES.storm,
  },
  "irrigation-seo": {
    market: [
      "Sprinkler work is driven by the calendar and by problems. Homeowners search \"sprinkler repair near me\" when a zone dies or a head floods the sidewalk, and \"sprinkler blowout\" when the first frost is in the forecast. These are short decisions, and the company that shows clear booking windows usually gets the job.",
      "Installations are researched more slowly, often alongside new landscaping or a new build. Here the buyer wants to understand zones, drip versus spray and smart controllers. Commercial properties add recurring work, especially where water utilities require annual backflow testing.",
    ],
    categories: { primary: "Lawn sprinkler system contractor", secondary: ["Irrigation equipment supplier (only if you sell parts)", "Landscaper", "Lawn care service"] },
    pages: [
      { page: "Sprinkler repair", why: "The most common search and the fastest to rank" },
      { page: "Sprinkler winterization and blowouts", why: "A huge seasonal spike in freezing climates. Booking page needed" },
      { page: "Sprinkler system installation", why: "The highest-value job, researched over weeks" },
      { page: "Backflow testing", why: "Recurring, required work for many properties. Only if you are certified" },
      { page: "Drip irrigation and smart controllers", why: "Water-saving searches with less competition" },
    ],
    seasons: [
      { when: "Spring", what: "Startups and spring repairs. Have online booking for start-up visits" },
      { when: "Summer", what: "Broken heads, dead zones and dry patches. Repair pages should rank by now" },
      { when: "Fall", what: "Winterization and blowouts. Publish the booking schedule early" },
      { when: "Winter", what: "Installation planning and backflow test reminders for commercial accounts" },
    ],
    mistakes: [
      "Opening blowout booking after the first freeze, when most homeowners have already booked",
      "Backflow testing listed without the certification your local water utility requires",
      "One page for repair, install and winterization",
      "No mention of the controller brands you install and service",
    ],
    guide: GUIDES.hvacCalendar,
  },
  "pool-builder-seo": {
    market: [
      "A new pool is one of the biggest purchases a homeowner makes, and the research runs for months. Buyers search by type (\"fiberglass pool installer\", \"concrete pool\"), by budget (\"pool installation cost\") and by idea (\"small backyard pool\"). They browse galleries, read about the process and look for builders who have done pools like the one they imagine.",
      "Many of those buyers now ask AI assistants which local builders to consider before they ever open a map. Builders who explain their process, timeline, permits and what drives cost, with real projects and reviews describing the whole build, are the ones that get named and called.",
    ],
    categories: { primary: "Swimming pool contractor", secondary: ["Swimming pool repair service", "Hot tub store (if you sell spas)", "Landscape designer"] },
    pages: [
      { page: "Inground pool installation", why: "The core page. Process, timeline and what to expect in the yard" },
      { page: "Pool installation cost", why: "One of the most searched questions. Explain what drives the price, honestly" },
      { page: "Fiberglass, concrete and vinyl pools", why: "Type comparisons are heavily researched" },
      { page: "Project gallery", why: "Real yards with size, features and build length" },
      { page: "Pool remodeling and spa additions", why: "Existing pool owners, shorter sales cycle" },
    ],
    seasons: [
      { when: "Fall and winter", what: "Planning season. Cost and design content gets read. Book consultations" },
      { when: "Early spring", what: "Contracts and permits. Show current build schedule honestly" },
      { when: "Summer", what: "Builds underway. Collect photos and drone shots for the gallery" },
      { when: "Late summer", what: "Remodel and \"next year\" leads from people who waited too long" },
    ],
    mistakes: [
      "No cost information at all, so researchers trust whoever explains it",
      "Galleries without size, features or how long the build took",
      "Promising timelines that ignore permit and inspection waits",
      "Asking for reviews before the pool is filled and the yard restored",
    ],
    guide: GUIDES.aiCheck,
  },
  "pool-service-seo": {
    market: [
      "Pool service is a route business. Weekly cleaning customers search \"pool service near me\" and choose a company that already serves their neighborhood, answers messages and shows up on the same day each week. Reliability shows up in reviews more than anything else.",
      "Repair and problem searches are where new customers often start: a green pool before a party, a pump that stopped, a heater that will not light. Fixing that problem well is the easiest way to turn a one-time call into a weekly account.",
    ],
    categories: { primary: "Pool cleaning service", secondary: ["Swimming pool repair service", "Swimming pool supply store (if you have a store)", "Swimming pool contractor (if you remodel)"] },
    pages: [
      { page: "Weekly pool cleaning service", why: "Recurring revenue. Explain what each visit includes" },
      { page: "Green pool cleanup", why: "Urgent, high-intent and a common start to weekly service" },
      { page: "Pool pump and filter repair", why: "Frequent problem searches, often by brand" },
      { page: "Pool heater repair", why: "Seasonal spikes and good job value" },
      { page: "Pool opening and closing", why: "Seasonal volume in cold climates. Booking calendar needed" },
    ],
    seasons: [
      { when: "Spring", what: "Openings and green pool cleanups. Open booking weeks before demand" },
      { when: "Summer", what: "Peak weekly service and pump failures. Keep response times realistic" },
      { when: "Fall", what: "Closings in cold regions, heater repairs in warm ones" },
      { when: "Winter", what: "Equipment upgrades and route signups in year-round markets" },
    ],
    mistakes: [
      "No clear list of the neighborhoods your routes cover",
      "Weekly service page that never says what is included in a visit",
      "Equipment brands you repair not mentioned anywhere",
      "Not asking happy weekly customers for reviews, even after a year of service",
    ],
    guide: GUIDES.areaPages,
  },
  "hardscaping-seo": {
    market: [
      "Hardscaping buyers are planning a backyard, not fixing a problem. They search by project (\"paver patio installation\", \"retaining wall builder\", \"outdoor kitchen contractor\") and spend weeks comparing photos, materials and rough budgets. Both partners usually look at the gallery before anyone calls.",
      "Quality is hard to judge from a photo, so buyers look for proof of how the work is built: base preparation, drainage and the materials brand. Contractors who show the dig-out and the base, not just the finished patio, and who are certified by the paver manufacturers they install, stand out from crews that only post final shots.",
    ],
    categories: { primary: "Landscaper", secondary: ["Masonry contractor", "Paving contractor", "Landscape designer"] },
    pages: [
      { page: "Paver patios", why: "The core project search, very visual" },
      { page: "Retaining walls", why: "Part problem (erosion, slopes), part design. Good job value" },
      { page: "Outdoor kitchens", why: "High-ticket projects with fewer strong local pages" },
      { page: "Fire pits and fireplaces", why: "Popular add-ons and a common first project" },
      { page: "Paver driveways and walkways", why: "Separate searches, often from front-yard curb appeal projects" },
    ],
    seasons: [
      { when: "Late winter", what: "Projects get planned. Have galleries and project pages updated" },
      { when: "Spring", what: "Peak booking. Show how far out your schedule runs" },
      { when: "Summer", what: "Builds underway. Film base preparation for future content" },
      { when: "Fall", what: "Fire pit season and next year's design consultations" },
    ],
    mistakes: [
      "Only finished photos, with nothing showing base work and drainage",
      "One \"hardscaping\" page for patios, walls and kitchens",
      "No mention of manufacturer certifications or warranties you carry",
      "Not getting listed on paver manufacturers' contractor locators you qualify for",
    ],
    guide: GUIDES.links,
  },
  "snow-removal-seo": {
    market: [
      "Snow removal has two buying moments. Seasonal contracts are signed in the fall by homeowners who plan ahead and property managers who need a reliable vendor. Then, during a storm, people who did not plan search \"snow removal near me\" and call anyone who still has an opening.",
      "Commercial clients are the steady money, and they buy on reliability and liability. They want to know your response triggers, your equipment, how you handle salting and whether you carry the right insurance. Residential buyers mostly care about whether you will be there before they leave for work.",
    ],
    categories: { primary: "Snow removal service", secondary: ["Landscaper", "Lawn care service"] },
    pages: [
      { page: "Residential snow plowing contracts", why: "Fall signups that fill routes for the whole season" },
      { page: "Commercial snow removal", why: "The highest-value accounts. Explain triggers and response" },
      { page: "Ice management and salting", why: "Liability-driven searches from property managers" },
      { page: "Parking lot plowing", why: "Specific commercial search with clear intent" },
      { page: "Per-storm and on-call service", why: "Captures people who did not sign a contract" },
    ],
    seasons: [
      { when: "Early fall", what: "Contract season. Publish signup forms and route areas" },
      { when: "First storm", what: "Spike in on-call searches. Update profile hours and availability" },
      { when: "Mid-winter", what: "Post storm updates and photos. Ask contract clients for reviews" },
      { when: "Spring and summer", what: "Switch the profile to your warm-season services if you offer them" },
    ],
    mistakes: [
      "Starting promotion after the first snowfall, when contracts are already signed",
      "No details on how many inches trigger a visit, which commercial buyers expect",
      "Selling more routes than your equipment can clear on a heavy night",
      "A profile that looks closed for half the year with no warm-season services listed",
    ],
    guide: GUIDES.hvacCalendar,
  },
  "wildlife-removal-seo": {
    market: [
      "Wildlife searches come from people who just heard scratching in the attic or found a snake in the garage. They search the animal (\"raccoon removal\", \"bat removal\", \"squirrel in attic\") and want someone today. The listing that clearly handles that exact animal, with real photos, gets the call.",
      "The money is in what follows the removal: sealing entry points, repairing damage and cleaning contaminated insulation. Homeowners do not know they need this until someone explains it, so pages that walk through inspection, removal, exclusion and cleanup turn a trapping call into a full job.",
    ],
    categories: { primary: "Wildlife control service", secondary: ["Pest control service", "Insulation contractor (if you replace attic insulation)"] },
    pages: [
      { page: "Raccoon removal", why: "Common, urgent and often leads to roof and attic repairs" },
      { page: "Bat removal and exclusion", why: "Specialist work with seasonal rules. Fewer competitors do it properly" },
      { page: "Squirrel removal", why: "Frequent attic search, high repeat if entry points are not sealed" },
      { page: "Wildlife exclusion and entry point repair", why: "Where most of the job value is" },
      { page: "Attic cleanup and restoration", why: "High-value follow-on work after removal" },
    ],
    seasons: [
      { when: "Spring", what: "Babies in attics and chimneys. Explain humane removal of mothers and young" },
      { when: "Summer", what: "Bat maternity season limits exclusion in many states. Explain what you can do now" },
      { when: "Fall", what: "Animals look for winter shelter. Push exclusion and inspection" },
      { when: "Winter", what: "Attic cleanups and repairs while animals are less active" },
    ],
    mistakes: [
      "One \"animal removal\" page instead of a page per animal",
      "No mention of the state wildlife permits or licenses you hold",
      "Promising bat exclusions during seasons when your state restricts them",
      "Selling trapping only, with nothing explaining exclusion and repairs",
    ],
    guide: GUIDES.categories,
  },
  "locksmith-seo": {
    market: [
      "Locksmith is one of the most abused categories in Google Maps. Lead-generation operators create listings with fake addresses and quote bait prices on the phone, then charge far more on site. Google applies extra verification to locksmiths for this reason, and customers have learned to be suspicious.",
      "That suspicion is an opening for real shops. Lockout callers decide in seconds, but they look for a real business name, a real address or a clearly stated service area, and reviews that mention honest pricing. Rekeys, commercial work and car keys are more researched and reward detailed pages.",
    ],
    categories: { primary: "Locksmith", secondary: ["Key duplication service", "Safe & vault shop", "Security system supplier"] },
    pages: [
      { page: "House and car lockouts", why: "The urgent call. Phone number first, and honest pricing info" },
      { page: "Car key replacement and programming", why: "High-value job with strong search volume" },
      { page: "Rekeying", why: "New homeowners and landlords. Easy to explain, easy to book" },
      { page: "Commercial locksmith services", why: "Master key systems, access control and repeat contracts" },
      { page: "Smart lock installation", why: "Growing search, often from homeowners who already bought the lock" },
    ],
    seasons: [
      { when: "Summer", what: "Moving season. Push rekey pages to new homeowners and landlords" },
      { when: "Winter", what: "Car lockouts and frozen locks. Keep after-hours availability accurate" },
      { when: "Back to school and year-end", what: "Commercial rekeys and access changes when staff turn over" },
      { when: "Year-round", what: "Lockouts. Respond to every review, especially about price" },
    ],
    mistakes: [
      "Using a virtual office or a keyword-stuffed name, which gets listings suspended in this category",
      "Quoting a low \"service call\" price on the phone that does not match the final bill",
      "Locksmith license number missing in states that license locksmiths",
      "Not reporting fake competitor listings that take your calls",
    ],
    guide: GUIDES.mapPack,
  },
  "appliance-repair-seo": {
    market: [
      "Appliance repair searches are specific to the machine and the symptom: \"refrigerator not cooling\", \"dryer not heating\", \"Samsung washer error code\". The customer has a broken appliance and is deciding between a repair and a new one, so they call whoever can come soon and seems to know their brand.",
      "Brand pages and symptom pages matter more here than in most trades. A repair company that lists the brands it services, explains common failures and is honest about when repair is not worth it earns trust that general \"appliance repair\" pages do not.",
    ],
    categories: { primary: "Appliance repair service", secondary: ["Refrigerator repair service", "Washer & dryer repair service", "Appliance parts supplier (if you sell parts)"] },
    pages: [
      { page: "Refrigerator repair", why: "The most urgent appliance. Food is spoiling, so intent is high" },
      { page: "Washer and dryer repair", why: "High volume, searched by symptom and brand" },
      { page: "Oven, stove and range repair", why: "Spikes before holidays. Include gas and electric" },
      { page: "Dishwasher repair", why: "Common problem search, good add-on job" },
      { page: "Brand pages for the brands you service", why: "Brand plus \"repair\" searches convert very well" },
    ],
    seasons: [
      { when: "Summer", what: "Fridges and freezers struggle in heat. Push same-day messaging" },
      { when: "Before Thanksgiving and holidays", what: "Oven and range repairs. Publish early, keep slots open" },
      { when: "Winter", what: "Dryers work hardest. Lint and heating problems rise" },
      { when: "Year-round", what: "Washer and dishwasher leaks. Keep brand pages updated" },
    ],
    mistakes: [
      "Claiming to be \"factory authorized\" for brands you are not authorized by",
      "No list of brands serviced, so brand searches go to competitors",
      "Hiding the diagnostic fee until the technician arrives",
      "Refrigerant work promoted without the EPA certification your technicians need for it",
    ],
    guide: GUIDES.reviews,
  },
  "moving-company-seo": {
    market: [
      "Moving searches are researched but time-boxed. People compare several movers over a week or two, get estimates, and read reviews closely, because they have heard stories about held belongings and surprise charges. Reviews that mention care, punctuality and a final bill that matched the estimate are what convince them.",
      "The trade also attracts brokers posing as movers and fake review activity, and customers know it. A real company wins by showing its trucks, crew, warehouse and licensing, and by being clear about how estimates work. Local moves, long-distance moves, packing and specialty items each draw different searches and deserve their own pages.",
    ],
    categories: { primary: "Moving company", secondary: ["Moving and storage service", "Piano moving service", "Self-storage facility (only if you run one)"] },
    pages: [
      { page: "Local moving", why: "The core search, decided on reviews and availability" },
      { page: "Long-distance moving", why: "Higher job value. Licensing and estimate process matter most here" },
      { page: "Packing services", why: "Add-on revenue and a search of its own" },
      { page: "Office and commercial moving", why: "Different buyer, planned weeks ahead, often weekend work" },
      { page: "Senior moving and downsizing", why: "Families researching for a parent. Patience and care sell" },
    ],
    seasons: [
      { when: "Late spring to summer", what: "Peak moving season. Show real availability and book early" },
      { when: "End of each month", what: "Lease turnover spikes. Keep weekend and month-end slots visible" },
      { when: "Fall", what: "Student moves and office relocations" },
      { when: "Winter", what: "Slower season. Push senior moves and planned relocations" },
    ],
    mistakes: [
      "No USDOT number shown when you do interstate moves",
      "Buying or swapping reviews, which customers and platforms watch for closely in this trade",
      "Not explaining binding versus non-binding estimates in plain words",
      "Stock photos of trucks instead of your own fleet and crew",
    ],
    guide: GUIDES.reviews,
  },
  "foundation-repair-seo": {
    market: [
      "Foundation repair searches start with something the homeowner noticed: a crack in the basement wall, a door that sticks, a floor that slopes. They are worried about cost and safety, and they research for days. Many get several inspections, and some are dealing with a home sale or a buyer's inspection report.",
      "These buyers want an expert explanation, not a sales pitch. Pages that explain what different cracks mean, how piers and wall anchors work, and what a warranty actually covers build trust. Homeowners increasingly ask AI assistants to explain their symptoms and suggest local companies, so clear, factual content gets you named.",
    ],
    categories: { primary: "Concrete contractor", secondary: ["Waterproofing service", "General contractor"] },
    pages: [
      { page: "Foundation crack repair", why: "The most common symptom search and the first page many people find" },
      { page: "Foundation piers and underpinning", why: "The highest-value jobs. Explain methods simply" },
      { page: "Crawl space repair", why: "Sagging floors and support issues, often with moisture problems" },
      { page: "Slab leveling", why: "A separate search, often for driveways, patios and garage floors" },
      { page: "Free foundation inspection", why: "The conversion page. Say what happens during the visit" },
    ],
    seasons: [
      { when: "Spring", what: "Wet soil and heaving reveal new cracks. Publish crack guides" },
      { when: "Summer", what: "Dry soil shrinks in clay regions and settling shows. Update local content" },
      { when: "Fall", what: "Homeowners fix problems before winter. Push inspection booking" },
      { when: "Year-round", what: "Real estate inspections. Build agent and inspector referrals" },
    ],
    mistakes: [
      "Choosing the \"Foundation\" category, which is for charitable organizations",
      "Scare tactics in copy and sales that make careful homeowners leave",
      "No explanation of what your warranty covers and whether it transfers when the home sells",
      "Only finished photos, with nothing showing the pier or anchor work underneath",
    ],
    guide: GUIDES.aiCheck,
  },
  "basement-waterproofing-seo": {
    market: [
      "Waterproofing searches rise with the rain. A homeowner finds water on the basement floor after a storm and searches \"wet basement repair\" or \"sump pump installation\" that day. Sump pump failures are urgent calls. Full waterproofing systems are researched for longer and often need more than one visit to sell.",
      "Buyers are confused by the options (interior drains, exterior excavation, crawl space encapsulation, sealers), and contractors often disagree. The company that explains why water is coming in and what fixes it, without overselling, earns the trust. Reviews from after the next big rain are the most convincing.",
    ],
    categories: { primary: "Waterproofing service", secondary: ["Drainage service", "Concrete contractor", "Plumber (only if licensed)"] },
    pages: [
      { page: "Basement waterproofing", why: "The main high-value page. Explain the system you install and why" },
      { page: "Sump pump installation and repair", why: "Urgent searches during storms, and recurring battery backup work" },
      { page: "Crawl space encapsulation", why: "Researched, high-value work, often tied to mold and humidity" },
      { page: "French drains and yard drainage", why: "Outside water problems with their own searches" },
      { page: "Basement wall crack and leak repair", why: "Smaller jobs, faster to rank, lead to bigger ones" },
    ],
    seasons: [
      { when: "Spring", what: "Snowmelt and rain. Peak wet basement and sump pump searches" },
      { when: "Summer", what: "Storms and humidity. Push crawl space and dehumidifier content" },
      { when: "Fall", what: "Heavy rain and hurricane remnants. Sump pump checks before winter" },
      { when: "Winter", what: "Planned projects and inspections. Good time for detailed guides" },
    ],
    mistakes: [
      "No page for sump pump failures, the most urgent call in the trade",
      "One generic waterproofing page that never explains interior versus exterior options",
      "Pushing a full system on every lead, which shows up in reviews",
      "No photos or video of real basements during and after installation",
    ],
    guide: GUIDES.areaPages,
  },
};
