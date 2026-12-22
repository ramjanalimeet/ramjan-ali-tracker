import type { ToolSlug } from "./tools";
import type { FaqItem } from "./site";

export type ToolContent = {
  /** Title and description for search results. */
  title: string;
  description: string;
  /** The page heading; the part between stars is highlighted. */
  heading: string;
  lead: string;
  /** Headings above the steps and the questions. */
  how: string;
  asked: string;
  steps: [title: string, text: string][];
  about: { title: string; text: string[] };
  tips: { title: string; items: string[] };
  faq: FaqItem[];
  /** Three article slugs. */
  guides: string[];
  service: { href: string; text: string };
};

const LOCAL = { href: "/seo-services/local-seo", text: "How I manage Google profiles" };
const ONPAGE = { href: "/seo-services/on-page-seo", text: "See on-page SEO" };
const TECH = { href: "/seo-services/technical-seo", text: "See technical SEO" };
const AI = { href: "/seo-services/ai-visibility", text: "See GEO and AI visibility" };

/** Everything written on the tool pages. Only loaded on the server. */
export const TOOL_CONTENT: Record<ToolSlug, ToolContent> = {
  "google-review-link-generator": {
    title: "Free Google Review Link Generator",
    description:
      "Create a direct Google review link for your business from its Place ID, with a ready text message and email to send. Free, no sign-up.",
    heading: "Free *Google review link* generator.",
    lead: "Make a link that opens the review window for your business straight away, plus a message you can send to customers today.",
    how: "How to create a Google review link.",
    asked: "Google review link questions.",
    steps: [
      ["Find your Place ID", "Open Google's Place ID Finder, search for your business and copy the code."],
      ["Paste it here", "Add your business name too, so the messages are ready to send."],
      ["Test and send", "Open the link once yourself, then copy the text message or email."],
    ],
    about: {
      title: "Why a direct link gets more reviews.",
      text: [
        "Most happy customers never leave a review because it takes too many steps: open Google, find the business, scroll, find the button. A direct link skips all of that.",
        "Send it soon after the job, while the customer still remembers the details. A text message from the person who did the work often feels more natural than an automatic email.",
      ],
    },
    tips: {
      title: "Ask the right way",
      items: [
        "Ask every customer, not only the happy ones",
        "Never offer money, a discount or a gift for a review",
        "Ask on the day the job is finished",
        "Send one reminder at most",
        "Reply to every review you get",
      ],
    },
    faq: [
      {
        q: "What is a Google Place ID?",
        a: "It is the code Google uses for one exact place on Maps. Many start with ChIJ. Every branch of a business has its own Place ID, so each one needs its own review link.",
      },
      {
        q: "Can I get a review link without this tool?",
        a: "Yes. If you manage the Business Profile, Google has an option to ask for reviews that gives you a short link. This tool is useful when you have several locations or do not have access to the profile right now.",
      },
      {
        q: "Can I offer a discount for a review?",
        a: "No. Google does not allow reviews given in exchange for money, discounts or gifts. Such reviews can be removed, and in some countries it can also break consumer law.",
      },
      {
        q: "My business has no address on Maps. Does it still work?",
        a: "Service-area businesses have a Place ID as well, but the Finder may not show them. In that case use the review link inside your Business Profile.",
      },
    ],
    guides: ["how-to-get-more-google-reviews", "how-to-rank-in-google-map-pack", "google-business-profile-suspended"],
    service: LOCAL,
  },
  "qr-code-generator": {
    title: "Free QR Code Generator for Google Reviews",
    description:
      "Make a free QR code for your Google review link, website, menu or booking page. Download PNG or SVG. No sign-up, no expiry, no tracking.",
    heading: "Free *QR code* generator for local businesses.",
    lead: "Turn your review link, website or menu into a QR code you can print on cards, invoices, vans and shop windows.",
    how: "How to make a QR code for your business.",
    asked: "QR code questions.",
    steps: [
      ["Paste your link", "Use the full address, starting with https."],
      ["Choose a size", "PNG for screens and small prints, SVG for signs and vans."],
      ["Print and test", "Scan the print with two different phones before you order a large batch."],
    ],
    about: {
      title: "Where a QR code helps a local business.",
      text: [
        "A code works best where a customer already has a phone in hand and a minute to spare: on the invoice, at the till, on the table or on a card the technician leaves behind.",
        "Always add a few words next to it. “Scan to leave a review” gets more scans than a code alone, because people want to know what will open.",
      ],
    },
    tips: {
      title: "Print it so it scans",
      items: [
        "At least 2 cm wide on cards, much larger on signs",
        "Keep the white border around the code",
        "Dark code on a light background",
        "Avoid folds, curves and shiny plastic",
        "Say in words what the code opens",
      ],
    },
    faq: [
      {
        q: "Will this QR code ever expire?",
        a: "No. Your link is stored in the code itself. It works for as long as the page behind the link exists.",
      },
      {
        q: "Can I change the link later?",
        a: "Not in a printed code. If the address may change, point the code to a page on your own website and redirect that page when you need to.",
      },
      {
        q: "Can I see how many people scan it?",
        a: "The code does not count scans. If it opens your own website, add tags with the UTM Link Builder first, and the visits will show separately in Google Analytics.",
      },
      {
        q: "Can I use the code in print and for business?",
        a: "Yes. You can use the codes you make here for free, also in commercial print.",
      },
    ],
    guides: ["how-to-get-more-google-reviews", "local-seo-checklist-for-contractors", "how-to-rank-in-google-map-pack"],
    service: LOCAL,
  },
  "review-reply-generator": {
    title: "Free Google Review Reply Generator",
    description:
      "Write a polite reply to a good or bad Google review in seconds. Three tones to choose from, ready to copy. Free, with no sign-up.",
    heading: "Free *review reply* generator.",
    lead: "Choose the star rating, add a detail or two and get three polite replies. Works for happy, mixed and unhappy customers.",
    how: "How to reply to a Google review.",
    asked: "Questions about replying to reviews.",
    steps: [
      ["Pick the rating", "The reply changes with the number of stars."],
      ["Add a detail", "Name the job or the problem, so it does not read like a copy."],
      ["Edit and post", "Change a few words, then paste it under the review on Google."],
    ],
    about: {
      title: "Your reply is for the next customer.",
      text: [
        "The person who wrote the review may never read your answer. The next hundred people comparing you with a competitor will. A calm, helpful reply to a bad review can build more trust than another five stars.",
        "Keep it short, take the details offline and never argue about facts in public.",
      ],
    },
    tips: {
      title: "Replies that build trust",
      items: [
        "Answer within a few days",
        "Mention the job, so it sounds real",
        "Say sorry for the experience, then offer a contact",
        "Never share health, legal or payment details",
        "Do not fill replies with keywords",
      ],
    },
    faq: [
      {
        q: "Do review replies help my ranking?",
        a: "Google recommends replying to reviews and says it shows that you value your customers. Treat it as a way to win trust. It is not a switch that moves you up the map.",
      },
      {
        q: "How do I reply to a fake review?",
        a: "Stay polite, say that you cannot find the person in your records and ask them to contact you. Then report the review in your Business Profile if it breaks Google's rules.",
      },
      {
        q: "Should a clinic or law firm use these replies?",
        a: "With care. Do not confirm that the reviewer is a patient or client, and leave the job field empty. A general thank you and an invitation to call is the safer choice.",
      },
      {
        q: "Is this written by AI?",
        a: "No. The replies are templates I wrote, filled in with your details inside your browser. Nothing is sent to an AI service.",
      },
    ],
    guides: ["how-to-get-more-google-reviews", "google-business-profile-suspended", "local-seo-checklist-for-contractors"],
    service: LOCAL,
  },
  "review-calculator": {
    title: "Google Review Calculator: 5-Star Reviews Needed",
    description:
      "Find out how many 5-star reviews you need to raise your Google rating to 4.5, 4.7 or higher, and how long it will take. Free calculator.",
    heading: "How many *5-star reviews* do you need?",
    lead: "Enter your rating today and the one you want. The calculator shows how many new 5-star reviews it takes, and roughly how long.",
    how: "How to use the review calculator.",
    asked: "Google rating questions.",
    steps: [
      ["Add your numbers", "Your rating and the number of reviews, as shown on Google."],
      ["Choose a target", "Pick the rating you would like customers to see."],
      ["Set a pace", "Add how many reviews you get in a month to see the time it takes."],
    ],
    about: {
      title: "How the calculation works.",
      text: [
        "Your rating is close to an average of all your stars. With 42 reviews at 4.3, a few new ones move it quickly. With 900 reviews it moves slowly, up or down.",
        "Google shows one decimal, so 4.65 appears as 4.7. The calculator uses that rounding. That is why the answer can be lower than you expect.",
      ],
    },
    tips: {
      title: "Good to know",
      items: [
        "A few honest 4-star reviews look natural",
        "New reviews matter as much to readers as the average",
        "Fix the problem behind repeated complaints first",
        "Compare yourself with the top three on the map",
        "Never buy reviews to reach a number",
      ],
    },
    faq: [
      {
        q: "What is a good Google rating for a local business?",
        a: "It depends on your trade and town. Look at the three businesses at the top of the map for your main service. Being level with them, with recent reviews, is a sensible goal.",
      },
      {
        q: "Can I reach 5.0 again after a bad review?",
        a: "It can show 5.0 when the average is 4.95 or higher, so one 1-star review needs about 79 perfect reviews next to it. A rating a little under 5 is normal and does not scare customers away.",
      },
      {
        q: "Why does my rating on Google differ from my own calculation?",
        a: "Google can remove or filter reviews, and updates may take time to appear. Its shown rating is also rounded.",
      },
      {
        q: "Can I ask Google to remove a bad review?",
        a: "Only when it breaks Google's content rules, for example spam, hate or a review from someone who was never a customer. An honest bad review stays.",
      },
    ],
    guides: ["how-to-get-more-google-reviews", "how-to-rank-in-google-map-pack", "how-long-does-local-seo-take"],
    service: LOCAL,
  },
  "google-business-profile-checker": {
    title: "Free Google Business Profile Checker and Score",
    description:
      "Check your Google Business Profile with 17 simple questions. Get a score out of 100 and a list of what to fix first. Free, no sign-up or login.",
    heading: "Free *Google Business Profile* checker.",
    lead: "Open your profile next to this page and tick what is already done. You get a score and the most useful fixes, in order.",
    how: "How to check your Google Business Profile.",
    asked: "Google Business Profile questions.",
    steps: [
      ["Open your profile", "Search for your business name on Google while signed in."],
      ["Tick what is true", "Be honest. An empty box is only a task, not a failure."],
      ["Fix from the top", "The list is sorted, so the first fix is worth the most points."],
    ],
    about: {
      title: "What the score looks at.",
      text: [
        "Google says local results depend mainly on relevance, distance and prominence. You cannot change how far away a customer is. You can make it clear what you do, and give people reasons to trust you.",
        "That is why verification, the main category and steady reviews carry the most points here. The weights are my own judgement from working on real profiles.",
      ],
    },
    tips: {
      title: "Quick wins",
      items: [
        "Check your main category against the top three competitors",
        "Add holiday hours before each holiday",
        "Upload photos of real jobs, not stock pictures",
        "List every service with a short text",
        "Look at the profile on your phone once a month",
      ],
    },
    faq: [
      {
        q: "Does this tool connect to my Google account?",
        a: "No. It never asks for a login and cannot see your profile. You answer the questions, and the score is worked out in your browser.",
      },
      {
        q: "Is this an official Google score?",
        a: "No. Google does not publish such a score. This one is a checklist that shows where your profile has gaps.",
      },
      {
        q: "Will a score of 100 put me first on Google Maps?",
        a: "No tool can promise that. A complete profile is the base. Competition, distance, reviews and your website also decide where you show.",
      },
      {
        q: "How often should I check my profile?",
        a: "Once a month is enough for most businesses. Check again after you move, change your hours or add a service.",
      },
    ],
    guides: [
      "google-business-profile-categories-for-contractors",
      "how-to-rank-in-google-map-pack",
      "google-business-profile-suspended",
    ],
    service: LOCAL,
  },
  "business-description-checker": {
    title: "Google Business Description Checker (750 Limit)",
    description:
      "Write and check your Google Business Profile description: 750-character counter, preview of the first lines and warnings for links and offers.",
    heading: "Google *business description* checker.",
    lead: "Paste your description to count characters, see what people read first and find things Google does not want in it.",
    how: "How to write a Google business description.",
    asked: "Business description questions.",
    steps: [
      ["Paste your text", "Or write a new one directly in the box."],
      ["Add service and town", "The tool checks whether both are easy to find in the text."],
      ["Fix and copy", "Work through the notes, then paste the text into your profile."],
    ],
    about: {
      title: "What a good description does.",
      text: [
        "It tells a stranger in two sentences what you do, for whom and where. The description is not a place for keyword lists, and there is no sign that stuffing it improves rankings. It is there to help people choose you.",
        "Start with your main service and town. Then add what makes hiring you easy: years in business, licences, clear prices or same-day visits, but only what is true.",
      ],
    },
    tips: {
      title: "A simple order that works",
      items: [
        "What you do and where",
        "Who you help",
        "Why people trust you",
        "Other services you offer",
        "What to do next",
      ],
    },
    faq: [
      {
        q: "How long can a Google business description be?",
        a: "Up to 750 characters, including spaces. You do not have to use them all. A clear text of 300 to 600 characters is enough for most businesses.",
      },
      {
        q: "Can I put my website or phone number in it?",
        a: "Links are not allowed in the description. There are separate fields for your website and phone, and customers already see buttons for both.",
      },
      {
        q: "Do keywords in the description help me rank?",
        a: "There is no good evidence for it. Categories, services, reviews and your website say much more about what you do. Write the description for people.",
      },
      {
        q: "Why was my description not published?",
        a: "Usual reasons are a link, an offer, repeated words or capital letters. Remove them, save again and allow a few days for the review.",
      },
    ],
    guides: [
      "google-business-profile-categories-for-contractors",
      "local-seo-checklist-for-contractors",
      "how-to-rank-in-google-map-pack",
    ],
    service: LOCAL,
  },
  "nap-consistency-checker": {
    title: "Free NAP Consistency Checker for Local Citations",
    description:
      "Compare your business name, address and phone across Google, Yelp, Facebook and other listings. See what is wrong and what is only a format difference.",
    heading: "Free *NAP consistency* checker.",
    lead: "NAP means name, address and phone. Paste yours from each listing to see which ones are wrong, and which are only written differently.",
    how: "How to check your business listings.",
    asked: "Questions about NAP and listings.",
    steps: [
      ["Add the correct details", "Use the name, address and phone on your website."],
      ["Paste your listings", "Copy them from Google, Yelp, Facebook, Bing and your trade directories."],
      ["Correct the red ones", "Those send customers to the wrong place. The rest can wait."],
    ],
    about: {
      title: "Which differences really matter.",
      text: [
        "“Street” and “St” mean the same thing, and Google understands that. An old address or a phone number you no longer use is another matter. It costs you calls, and it gives Google and AI tools two answers to the same question.",
        "So this tool separates real mistakes from small differences in style. Fix the mistakes first, starting with the sites your customers use most.",
      ],
    },
    tips: {
      title: "Where to look",
      items: [
        "Google, Apple Maps and Bing Places",
        "Facebook and Yelp",
        "Directories for your trade",
        "Your own website footer and contact page",
        "Old listings from before you moved",
      ],
    },
    faq: [
      {
        q: "Does the tool find my listings by itself?",
        a: "No. You paste the details. That keeps the tool free and private, and you see each listing with your own eyes. A search for your phone number in quotes helps you find old ones.",
      },
      {
        q: "Do I need to change “Street” to “St” everywhere?",
        a: "No. Short forms are fine. Spend your time on wrong numbers, old addresses and duplicate listings.",
      },
      {
        q: "Can I use a call tracking number?",
        a: "Yes, with care. On Google, set the tracking number as the main phone and add your real number as an additional one, so both are connected to your business.",
      },
      {
        q: "How many listings do I need?",
        a: "There is no magic number. The main map services plus the directories people in your trade and country really use are enough to start.",
      },
    ],
    guides: ["local-seo-audit", "local-seo-checklist-for-contractors", "local-link-building-for-contractors"],
    service: LOCAL,
  },
  "utm-link-builder": {
    title: "UTM Link Builder for Google Business Profile",
    description:
      "Build tagged links for your Google Business Profile, posts, QR codes and emails, and see in Google Analytics which ones bring visitors. Free.",
    heading: "*UTM link builder* for Google Business Profile.",
    lead: "Add tags to your links, so Google Analytics can show which visits came from your profile, a post, a QR code or an email.",
    how: "How to add UTM tags to a link.",
    asked: "UTM link questions.",
    steps: [
      ["Add your page", "The address people should land on."],
      ["Choose the place", "Pick where the link will be used, and the tags are filled in for you."],
      ["Use the new link", "Paste it into your profile, post or email in place of the old one."],
    ],
    about: {
      title: "Why your profile visits are hard to see.",
      text: [
        "Without tags, clicks on the website button of your Google profile are mixed with normal Google searches, or land in “direct”. You cannot tell what your profile is worth.",
        "With tags, those visits get their own line. After a month you can compare them with calls and forms, and decide where to spend time.",
      ],
    },
    tips: {
      title: "Keep your tags tidy",
      items: [
        "Always use lowercase",
        "Use the same names every month",
        "Do not tag links inside your own website",
        "Never put names or emails in a tag",
        "Open the link once before you use it",
      ],
    },
    faq: [
      {
        q: "Do UTM tags hurt my SEO?",
        a: "No, when they are used on links from other places, such as your profile. Your page should have a canonical tag that points to the address without tags. Most website systems add it by themselves.",
      },
      {
        q: "Which tags are needed?",
        a: "Source, medium and campaign. Content is optional and useful when two links go to the same page.",
      },
      {
        q: "Why is the medium “organic” for Google profile links?",
        a: "So the visits stay in the organic search channel in Google Analytics, next to your other Google visits. The campaign name tells you they came from the profile.",
      },
      {
        q: "Does it count phone calls from my profile?",
        a: "No. Taps on the call button do not open your website. You can see those in the performance report of your Business Profile.",
      },
    ],
    guides: ["local-seo-audit", "how-long-does-local-seo-take", "how-much-does-local-seo-cost"],
    service: LOCAL,
  },
  "serp-snippet-preview": {
    title: "Google Snippet Preview: Title and Meta Checker",
    description:
      "Preview how your page title and meta description can look on Google. Checks the pixel width, keyword and length, and gives you the HTML to copy.",
    heading: "Free *Google snippet* preview.",
    lead: "Type a page title and description to see how they can look in Google results, before you publish.",
    how: "How to write a title and description for Google.",
    asked: "Title and description questions.",
    steps: [
      ["Write a title", "Put the service and town near the start."],
      ["Write a description", "Say what the customer gets and what to do next."],
      ["Check and copy", "Fix what is marked, then copy the HTML or paste the text into your website."],
    ],
    about: {
      title: "Why width matters more than letters.",
      text: [
        "Google cuts titles by width, not by the number of characters. A capital W takes more room than an i. This tool measures the real width of your text, so the preview is closer than a simple counter.",
        "The title is one of the clearest signs of what a page is about. The description does not raise your ranking directly, but a good one gives people a reason to choose your result.",
      ],
    },
    tips: {
      title: "Titles that get clicks",
      items: [
        "One page, one main service",
        "Service first, town second, brand last",
        "A different title for every page",
        "Use words your customers use",
        "Promise only what the page delivers",
      ],
    },
    faq: [
      {
        q: "How long should a page title be?",
        a: "Around 50 to 60 characters usually fits on a desktop screen. The limit is about 580 pixels wide, so the exact number depends on the letters.",
      },
      {
        q: "How long should a meta description be?",
        a: "About 150 to 160 characters on a computer, and a little less on a phone. Put the important part first.",
      },
      {
        q: "Why does Google show a different title from mine?",
        a: "Google can build its own title from your headings or other text, often when a title is too long, repeated or does not fit the search. A clear title that matches the page heading helps.",
      },
      {
        q: "Do I need the keyword in the description?",
        a: "It is not required. Google can show matching words in bold, which helps people notice your result. Use it only where it reads naturally.",
      },
    ],
    guides: ["service-area-pages-that-rank", "high-value-plumbing-keywords", "technical-seo-for-service-business-websites"],
    service: ONPAGE,
  },
  "local-business-schema-generator": {
    title: "Free Local Business Schema Generator (JSON-LD)",
    description:
      "Create LocalBusiness schema in JSON-LD for plumbers, dentists, restaurants and 20 other business types. Opening hours and service areas included.",
    heading: "Free *local business schema* generator.",
    lead: "Fill in your details and copy code that tells Google and AI tools who you are, where you work and when you are open.",
    how: "How to add schema to your website.",
    asked: "Local business schema questions.",
    steps: [
      ["Choose your type", "Pick the closest match. An exact type is better than a general one."],
      ["Fill in your details", "They must be the same as on your website and Google profile."],
      ["Paste and test", "Add the code to your home or contact page, then run the test."],
    ],
    about: {
      title: "What this code does.",
      text: [
        "Schema is a small block of code that visitors do not see. It repeats your main facts in a form that search engines can read without guessing.",
        "It does not lift your ranking by itself. It removes doubt about your name, address, hours and services. For a business with several branches, each branch page should have its own block.",
      ],
    },
    tips: {
      title: "Before you publish",
      items: [
        "Use the same name and phone as your Google profile",
        "Only add what visitors can also see on the page",
        "Do not add your own star rating",
        "Keep just one block per location",
        "Update it when your hours change",
      ],
    },
    faq: [
      {
        q: "Where do I put the code?",
        a: "Anywhere in the HTML of your home page or contact page; the head section is common. In WordPress you can use a header code plugin or a Custom HTML block.",
      },
      {
        q: "My SEO plugin already adds schema. Do I need this?",
        a: "Check first. Put your page into the Schema validator. If a complete local business block is already there, do not add a second one.",
      },
      {
        q: "Can I add my Google reviews to the schema?",
        a: "No. Google does not show stars for reviews a business marks up about itself. That is why the tool leaves ratings out.",
      },
      {
        q: "I work from home and hide my address. What do I fill in?",
        a: "Leave the street empty, add your town and country, and list the areas you serve. The schema stays valid, although Google recommends a full address for its business features.",
      },
    ],
    guides: [
      "local-business-schema-for-contractors",
      "technical-seo-for-service-business-websites",
      "get-recommended-by-chatgpt",
    ],
    service: TECH,
  },
  "faq-schema-generator": {
    title: "Free FAQ Schema Generator (JSON-LD and HTML)",
    description:
      "Turn your questions and answers into valid FAQPage schema and matching HTML. Learn what FAQ schema still does after Google's 2026 change. Free.",
    heading: "Free *FAQ schema* generator.",
    lead: "Type your questions and answers once. Get valid JSON-LD code, plus the matching text for your page.",
    how: "How to add FAQ schema to a page.",
    asked: "FAQ schema questions.",
    steps: [
      ["Add real questions", "Use what customers ask on the phone and in emails."],
      ["Answer in plain words", "Give the answer in the first sentence, then add detail."],
      ["Paste both parts", "The visible text and the code belong on the same page."],
    ],
    about: {
      title: "Is FAQ schema still worth it?",
      text: [
        "Be aware of one change: Google stopped showing the drop-down questions under search results in May 2026. This code will not give you that extra space any more.",
        "The questions themselves are still useful. They answer doubts before a customer calls, and clear answers are easy for search engines and AI tools to understand. The code is a tidy extra, so add it when it takes you two minutes, not two days.",
      ],
    },
    tips: {
      title: "Write answers people use",
      items: [
        "Three to six questions per page",
        "One question, one clear answer",
        "Include prices, areas and timing where you can",
        "Do not repeat the same FAQ on every page",
        "Remove questions nobody asks",
      ],
    },
    faq: [
      {
        q: "Will FAQ schema give me more space on Google?",
        a: "No. Google ended FAQ rich results in May 2026. Other search tools can still read the code, and visitors still benefit from the answers.",
      },
      {
        q: "Should I remove the FAQ schema I already have?",
        a: "There is no need. The code is still valid and does no harm, as long as the same text is visible on the page.",
      },
      {
        q: "Can I hide the answers until someone clicks?",
        a: "Yes. Answers inside a drop-down are fine, because the visitor can open them on the page.",
      },
      {
        q: "How do I test the code?",
        a: "Paste it into the Schema Markup Validator at validator.schema.org. It shows errors for every schema type.",
      },
    ],
    guides: ["local-business-schema-for-contractors", "service-area-pages-that-rank", "geo-vs-seo-home-services"],
    service: ONPAGE,
  },
  "robots-txt-generator": {
    title: "Robots.txt Generator for Google and AI Bots",
    description:
      "Create a robots.txt file and choose which AI bots can read your site: GPTBot, OAI-SearchBot, ClaudeBot, PerplexityBot and more. Free, with warnings.",
    heading: "*Robots.txt* generator for search and AI bots.",
    lead: "Keep Google in, keep private folders out, and decide for yourself which AI tools may read your website.",
    how: "How to create a robots.txt file.",
    asked: "Robots.txt questions.",
    steps: [
      ["List private folders", "For example the cart, the login or internal search pages."],
      ["Decide about AI", "Search bots and training bots are separate. You can allow one and block the other."],
      ["Upload and check", "Open yourwebsite.com/robots.txt to see that the new file is live."],
    ],
    about: {
      title: "Should you block AI bots?",
      text: [
        "Most local businesses want to be recommended by ChatGPT, Gemini and Perplexity. For them, blocking the AI search bots works against that goal, so this tool leaves them open.",
        "Training bots are a different choice. Blocking GPTBot, for example, does not remove you from ChatGPT search, which uses OAI-SearchBot. If you publish paid or original content, you may prefer to block training only.",
      ],
    },
    tips: {
      title: "What robots.txt cannot do",
      items: [
        "It does not hide private pages; use a password",
        "It does not remove a page from Google; use noindex",
        "Bots can choose to ignore it",
        "Each subdomain needs its own file",
        "One wrong line can block your whole site",
      ],
    },
    faq: [
      {
        q: "Does a small website need a robots.txt file?",
        a: "Not strictly. Without one, search engines read everything they can find. The file is useful to point to your sitemap and to keep bots out of pages that waste their time.",
      },
      {
        q: "Does blocking Google-Extended remove me from Google Search?",
        a: "No. Google says it controls whether your content is used for Gemini, and that it does not affect how you appear in Google Search.",
      },
      {
        q: "Can I use robots.txt to remove a page from Google?",
        a: "No. Google may still list a blocked address if other sites link to it. Allow the page to be read and add a noindex tag, or delete the page.",
      },
      {
        q: "How long until the change works?",
        a: "Google usually refreshes the file within a day. Other bots have their own pace.",
      },
    ],
    guides: ["technical-seo-for-service-business-websites", "get-recommended-by-chatgpt", "geo-vs-seo-home-services"],
    service: TECH,
  },
  "local-keyword-generator": {
    title: "Free Local Keyword Generator: Services and Towns",
    description:
      "Combine your services and towns into a list of local keywords, with near me, cost and emergency searches. Copy or download as CSV. Free.",
    heading: "Free *local keyword* generator.",
    lead: "Enter your services and towns to get the searches local customers type, ready to copy or download.",
    how: "How to find local keywords.",
    asked: "Local keyword questions.",
    steps: [
      ["List your services", "Use the words customers use, not internal names."],
      ["List your towns", "Only places you really serve and want work from."],
      ["Choose patterns", "Tick the types of searches you need, then copy the list."],
    ],
    about: {
      title: "From a list to pages that rank.",
      text: [
        "Do not make one page for each keyword. “Drain cleaning Springfield” and “drain cleaning in Springfield” are the same search, and one good page can answer both.",
        "Group the list by service. Each main service gets its own page. A town gets a page only when you can say something real about your work there: jobs, photos, reviews or travel times.",
      ],
    },
    tips: {
      title: "How to use the list",
      items: [
        "Check search volume in Google Keyword Planner",
        "Look at which pages rank for each search now",
        "Start with the services that earn the most",
        "Do not write “near me” in your text",
        "Use the list to plan your profile services too",
      ],
    },
    faq: [
      {
        q: "Does this tool show search volume?",
        a: "No. It builds the list, and you check demand elsewhere. Google Keyword Planner is free with a Google Ads account, and Search Console shows searches your site already appears for.",
      },
      {
        q: "Should I create a page for every town?",
        a: "Only for towns where you can add something useful and true. Many near-identical town pages can count as doorway pages, which break Google's spam rules.",
      },
      {
        q: "How do I rank for “near me” searches?",
        a: "Google uses the location of the person. A complete Business Profile, good reviews and clear service pages help. Writing “near me” on your page does not.",
      },
      {
        q: "How many keywords should one page target?",
        a: "One main service and the close variations of it. If two searches need different answers, they need two pages.",
      },
    ],
    guides: ["service-area-pages-that-rank", "high-value-plumbing-keywords", "hvac-seo-calendar"],
    service: ONPAGE,
  },
  "ai-visibility-questions": {
    title: "AI Visibility Checker: Questions for ChatGPT",
    description:
      "Get a list of questions to ask ChatGPT, Gemini and Perplexity, to see if they recommend your local business. Includes a free tracking sheet.",
    heading: "Does *ChatGPT recommend* your business?",
    lead: "Get the questions real customers would ask an AI assistant about your trade and town, with a sheet to track the answers.",
    how: "How to check if ChatGPT knows your business.",
    asked: "AI visibility questions.",
    steps: [
      ["Add your business", "Your trade, main service and town are enough to start."],
      ["Ask in new chats", "Use ChatGPT, Gemini and Perplexity, with a fresh chat for each question."],
      ["Write it down", "Note who was named, whether it is correct and which websites were shown."],
    ],
    about: {
      title: "What the answers tell you.",
      text: [
        "If an assistant names your competitors and not you, look at the sources it shows. Often they are directories, review sites or local lists where your business is missing.",
        "If it names you with wrong details, the wrong facts are somewhere on the web. Correct them on your website, your Google profile and your listings. One answer proves little, so repeat the same questions every month.",
      ],
    },
    tips: {
      title: "Get an honest result",
      items: [
        "Use a new chat, so old messages do not influence it",
        "Turn off memory or use a private window",
        "Ask general questions before you use your name",
        "Test at least three assistants",
        "Compare months, not single days",
      ],
    },
    faq: [
      {
        q: "Does this tool ask ChatGPT for me?",
        a: "No. It writes the questions and the tracking sheet. You ask them yourself, so you see the same kind of answer your customers see.",
      },
      {
        q: "Why do I get a different answer each time?",
        a: "AI assistants write every answer new and may search the web in between. Look for a pattern across several questions and months.",
      },
      {
        q: "How can I get recommended more often?",
        a: "Make your facts easy to check: clear service pages, a complete Google profile, matching listings, detailed reviews and mentions on trusted local websites.",
      },
      {
        q: "Can I pay to be recommended?",
        a: "Some AI tools show ads, and those are marked as ads. A normal recommendation in the answer cannot be bought from me or from anyone else.",
      },
    ],
    guides: ["check-if-ai-recommends-your-business", "get-recommended-by-chatgpt", "geo-vs-seo-home-services"],
    service: AI,
  },
  "local-seo-roi-calculator": {
    title: "Local SEO ROI Calculator for Small Businesses",
    description:
      "Work out what extra calls from Google are worth: jobs, sales, profit, return and the number of calls you need to break even. Free calculator.",
    heading: "Free *local SEO ROI* calculator.",
    lead: "See what more calls would mean for your business, and how many you need before SEO pays for itself.",
    how: "How to work out your SEO return.",
    asked: "Questions about SEO cost and return.",
    steps: [
      ["Add the cost", "What you pay, or would pay, for SEO each month."],
      ["Add your numbers", "Extra calls, how many become jobs, the job value and your profit."],
      ["Read the break-even", "Compare it with the calls you get today. Is it realistic?"],
    ],
    about: {
      title: "How to use it before you hire anyone.",
      text: [
        "Look at the break-even line first. If you need three extra calls a month to cover the cost, that is a very different decision from needing sixty.",
        "Be careful with anyone who promises the number of calls. It depends on demand in your town, your competitors and how fast you answer the phone. Use low numbers here, and be happy if reality is better.",
      ],
    },
    tips: {
      title: "Use honest numbers",
      items: [
        "Take the average job from last year, not the best one",
        "Count only calls from new customers",
        "Use profit after labour and materials",
        "Plan for several months before calls grow",
        "Add repeat work only if you can measure it",
      ],
    },
    faq: [
      {
        q: "How is the return calculated?",
        a: "Extra calls times closing rate gives extra jobs. Jobs times average value times profit margin gives the extra profit. The return is that profit minus the SEO cost, divided by the SEO cost.",
      },
      {
        q: "What closing rate should I use?",
        a: "Use your own. Count the calls and booked jobs of the last month. If you do not know it, try 30 percent and see how the result changes with 20 and 40.",
      },
      {
        q: "How long until local SEO pays for itself?",
        a: "Profile and technical fixes are often picked up in 4 to 8 weeks. New pages in competitive towns usually need 3 to 6 months. Nobody can promise an exact date.",
      },
      {
        q: "Why use profit and not sales?",
        a: "Because sales do not pay for marketing. If a job of 450 leaves you 200 after labour and materials, only the 200 can cover the cost.",
      },
    ],
    guides: ["how-much-does-local-seo-cost", "how-long-does-local-seo-take", "local-services-ads-vs-seo-for-contractors"],
    service: { href: "/seo-services", text: "See all SEO services" },
  },
};
