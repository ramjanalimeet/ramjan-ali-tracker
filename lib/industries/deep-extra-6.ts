/**
 * Industry depth for automotive, food and hospitality, events, beauty, wellness,
 * fitness and pet care pages. Same shape as DEEP in ./deep.
 */
import type { IndustryDeep } from "./deep";
import { GUIDES } from "./deep";

export const DEEP_EXTRA_6: Record<string, IndustryDeep> = {
  "restaurant-seo": {
    market: [
      "Restaurant choices are often made in the car or on the couch, minutes before eating. People search \"restaurant near me\" or a dish name, scan the map pack, and decide from photos, the star rating, the price level and whether the menu loads on their phone. A missing menu or old photos sends them to the next pin.",
      "Planned visits work differently. Date nights, birthdays and private dining get researched days ahead, and people now ask AI assistants for \"the best Italian place for a group of ten\". Those answers draw on reviews that describe the food and the room, a readable menu, and a clear reservation link.",
    ],
    categories: { primary: "Your cuisine-specific type (e.g. Italian restaurant)", secondary: ["Restaurant", "Takeout Restaurant", "Caterer (if you cater)"] },
    pages: [
      { page: "Menu as real text", why: "Google and AI tools can read dishes and prices. A PDF or photo hides them" },
      { page: "Reservations", why: "A direct booking link removes the reason to call or go elsewhere" },
      { page: "Takeout and ordering", why: "Link to your own ordering first so third-party apps do not take the visit" },
      { page: "Private dining and events", why: "Planned, higher-value bookings that need room photos and capacity" },
      { page: "Catering", why: "Office and party orders searched by people who already like the food" },
    ],
    seasons: [
      { when: "Valentine's Day", what: "Special menu and reservation link live by late January" },
      { when: "Mother's Day", what: "One of the busiest days for brunch. Post hours and booking early" },
      { when: "November and December", what: "Holiday parties and group bookings. Private dining page up to date" },
      { when: "Public holidays", what: "Set special hours on the profile for every closure or change" },
    ],
    mistakes: [
      "Menu only as a PDF or photo, so dishes never show up in search",
      "Holiday hours not updated, and hungry customers arrive to a closed door",
      "No reservation or ordering link on the Business Profile",
      "Photos uploaded once and never refreshed when the menu changes",
    ],
    guide: GUIDES.aiCheck,
  },
  "hotel-seo": {
    market: [
      "Hotel guests search in two ways. Travelers planning ahead compare on booking sites and Google Hotels, and look at price, location, photos and recent reviews. Last-minute searchers type \"hotel near me\" from the road and need to see that a room is open tonight and how to get there.",
      "A smaller hotel or inn competes with big chains by being specific: what is nearby, who it suits (families, business trips, wedding groups) and what makes the stay different. AI assistants often get asked for \"a quiet inn near the lake\" or \"a hotel with meeting rooms\", and they answer from detailed pages and reviews, not star ratings alone.",
    ],
    categories: { primary: "Hotel", secondary: ["Inn (if that fits your property)", "Extended stay hotel (if you offer it)", "Event venue (if you host events)"] },
    pages: [
      { page: "Rooms and suites", why: "One section per room type with real photos and amenities" },
      { page: "Book direct", why: "A clear direct booking path so guests do not default to third-party sites" },
      { page: "Extended stays", why: "Traveling workers and relocations searching for weekly rates" },
      { page: "Group blocks and weddings", why: "Planners need a simple way to request a block of rooms" },
      { page: "Location and things nearby", why: "Answers \"hotel near\" searches for venues, hospitals and attractions" },
    ],
    seasons: [
      { when: "Summer", what: "Family travel peak. Pool, parking and family room details up front" },
      { when: "Wedding season", what: "Room block requests. Have the group booking form working" },
      { when: "Local events", what: "Festivals, games and graduations. Mention them on the site ahead of time" },
      { when: "Holidays", what: "Family visits and travel. Keep rates and policies current on every channel" },
    ],
    mistakes: [
      "Different amenities or policies listed on Google, booking sites and your own site",
      "No direct booking link on the Business Profile",
      "Old photos that no longer match renovated rooms",
      "Reviews mentioning problems left unanswered for weeks",
    ],
    guide: GUIDES.aiCheck,
  },
  "hair-salon-seo": {
    market: [
      "Salon clients search by service and result, not by salon name. They type \"balayage near me\" or \"curly hair salon\", look at photos of the stylist's work and check whether they can book online tonight. Seeing hair like theirs in the portfolio matters more than the salon's decor.",
      "Booking apps and Instagram do a lot of the work, but clients often check Google reviews before trusting someone with their color. Reviews that name the stylist and the service, and a website that lists each stylist's specialties, help the right client pick the right chair.",
    ],
    categories: { primary: "Hair salon", secondary: ["Beauty salon", "Hair extension technician (if listed)"] },
    pages: [
      { page: "Haircuts", why: "Cuts for each hair type, with stylists who specialize" },
      { page: "Hair color and balayage", why: "High-value services searched by name. Needs real photos" },
      { page: "Hair extensions", why: "A planned, high-ticket service with consultation steps" },
      { page: "Meet the stylists", why: "Clients choose a person. Show each one's work and skills" },
      { page: "Book online", why: "A direct booking link that works on a phone at night" },
    ],
    seasons: [
      { when: "Prom season", what: "Updos and color. Booking slots open well ahead" },
      { when: "Wedding season", what: "Bridal hair and trials. Bridal page and inquiry form ready" },
      { when: "Back to school", what: "Kids' cuts and fresh starts in late summer" },
      { when: "November and December", what: "Holiday party color. Post holiday hours and gift cards" },
    ],
    mistakes: [
      "Booking link missing from the Business Profile",
      "Portfolio photos with no service or hair type described",
      "Service price ranges or consultation rules hidden until the client calls",
      "Stylists leave and their reviews and photos stay on the site",
    ],
    guide: GUIDES.aiCheck,
  },
  "med-spa-seo": {
    market: [
      "Med spa clients research for a long time before booking. They search for a specific treatment (\"laser hair removal near me\", \"Botox consultation\"), read about who performs it, look at results, and compare reviews for comfort and trust. Many book a consultation first, not the treatment itself.",
      "Trust is the whole decision. Clients want to know the provider's credentials, the medical oversight, what the treatment involves and what recovery looks like. Before-and-after photos and claims about results are sensitive, so they should be real, shown with patient consent and described carefully. Check the rules that apply in your state and on each platform before you post them.",
    ],
    categories: { primary: "Medical spa", secondary: ["Skin care clinic", "Laser hair removal service", "Facial spa"] },
    pages: [
      { page: "Facial treatments", why: "One page per treatment, explaining the process and aftercare" },
      { page: "Laser hair removal", why: "Searched by name, booked as a series. Explain sessions and skin types" },
      { page: "Injectables consultation", why: "Clients want to meet the provider first. Make booking simple" },
      { page: "Providers and credentials", why: "Who performs each treatment, and their training" },
      { page: "Results gallery", why: "Real, consented photos with honest context, not promises" },
    ],
    seasons: [
      { when: "January", what: "New year self-care. Consultation booking ready" },
      { when: "Fall and winter", what: "Laser hair removal season, since less sun exposure suits it" },
      { when: "Before weddings", what: "Brides plan skin treatments months ahead. Bridal timeline page" },
      { when: "November and December", what: "Gift cards and pre-party treatments. Set special hours on the profile" },
    ],
    mistakes: [
      "Treatment pages that promise results instead of explaining the process",
      "Providers and their credentials not named on the site",
      "Before-and-after photos posted without clear consent or honest context",
      "No consultation booking link, only a phone number",
    ],
    guide: GUIDES.aiCheck,
  },
  "veterinarian-seo": {
    market: [
      "Pet owners pick a vet in two moods. For routine care, they compare clinics near home, read reviews about how staff treat anxious pets, and check whether the clinic takes new patients and books online. For urgent problems, they need to know right away whether a clinic sees same-day cases or where to go after hours.",
      "Owners also search by species and service: \"exotic vet\", \"cat-friendly vet\", \"dog dental cleaning\". Clinics that list the animals they treat, the services they offer and what to do in an emergency show up for far more of these searches than a single \"services\" page.",
    ],
    categories: { primary: "Veterinarian", secondary: ["Animal hospital", "Emergency veterinarian service (only if you offer it)"] },
    pages: [
      { page: "Wellness exams", why: "The main reason new clients book. Explain what a visit covers" },
      { page: "Vaccinations", why: "Puppy, kitten and boarding vaccine searches" },
      { page: "Urgent care and emergencies", why: "Say clearly what you see same day and where to go after hours" },
      { page: "Dental care", why: "A common planned procedure. Explain anesthesia and aftercare" },
      { page: "New patients", why: "Accepting new clients, species treated and how to book" },
    ],
    seasons: [
      { when: "Spring", what: "Flea, tick and heartworm prevention. Puppy and kitten season begins" },
      { when: "Summer", what: "Heat, travel and boarding vaccine requirements" },
      { when: "July 4th and New Year's", what: "Fireworks anxiety and lost pets. Post guidance and holiday hours" },
      { when: "Holidays", what: "Food toxicity calls rise. Keep after-hours referral info current" },
    ],
    mistakes: [
      "No clear answer on whether new patients are accepted",
      "Emergency info missing, so panicked owners call and get voicemail",
      "Species you treat not listed, especially cats and exotics",
      "Holiday hours not set on the Business Profile",
    ],
    guide: GUIDES.schema,
  },
};
