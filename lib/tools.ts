import type { IconName } from "@/components/Icon";

export type ToolGroupId = "reviews" | "profile" | "website" | "planning";

export const TOOL_GROUPS: { id: ToolGroupId; name: string; text: string }[] = [
  { id: "reviews", name: "Reviews", text: "Ask for reviews the right way, reply to them and see how many you need." },
  { id: "profile", name: "Google Business Profile", text: "Check your profile, your business details and where your clicks come from." },
  { id: "website", name: "Website and schema", text: "Make your pages easier for Google and AI tools to read." },
  { id: "planning", name: "Keywords, AI and planning", text: "Find what customers search for, and what a new customer is worth." },
];

export type Tool = {
  slug: ToolSlug;
  name: string;
  /** One short line for menus and cards. */
  blurb: string;
  icon: IconName;
  group: ToolGroupId;
  /** Good places to start; the first four are listed at the top of the Free Tools page. */
  menu?: boolean;
};

export type ToolSlug =
  | "google-review-link-generator"
  | "qr-code-generator"
  | "review-reply-generator"
  | "review-calculator"
  | "google-business-profile-checker"
  | "business-description-checker"
  | "nap-consistency-checker"
  | "utm-link-builder"
  | "serp-snippet-preview"
  | "local-business-schema-generator"
  | "faq-schema-generator"
  | "robots-txt-generator"
  | "local-keyword-generator"
  | "ai-visibility-questions"
  | "local-seo-roi-calculator";

/** Names only, kept small because the menu loads this on every page. Page text is in lib/tool-content.ts. */
export const TOOLS: Tool[] = [
  {
    slug: "google-review-link-generator",
    name: "Google Review Link Generator",
    blurb: "A direct link customers can tap to review you",
    icon: "star",
    group: "reviews",
    menu: true,
  },
  {
    slug: "qr-code-generator",
    name: "QR Code Generator",
    blurb: "Print a code for reviews, your website or a menu",
    icon: "image",
    group: "reviews",
  },
  {
    slug: "review-reply-generator",
    name: "Review Reply Generator",
    blurb: "Polite replies to good and bad reviews",
    icon: "chat",
    group: "reviews",
  },
  {
    slug: "review-calculator",
    name: "Google Review Calculator",
    blurb: "How many 5-star reviews you need for your target",
    icon: "chart",
    group: "reviews",
  },
  {
    slug: "google-business-profile-checker",
    name: "Google Business Profile Checker",
    blurb: "Score your profile and see what to fix first",
    icon: "store",
    group: "profile",
    menu: true,
  },
  {
    slug: "business-description-checker",
    name: "Business Description Checker",
    blurb: "Write a Google description that fits the rules",
    icon: "page",
    group: "profile",
  },
  {
    slug: "nap-consistency-checker",
    name: "NAP Consistency Checker",
    blurb: "Compare your name, address and phone across listings",
    icon: "list",
    group: "profile",
  },
  {
    slug: "utm-link-builder",
    name: "UTM Link Builder",
    blurb: "See which visits come from your Google profile",
    icon: "link",
    group: "profile",
  },
  {
    slug: "serp-snippet-preview",
    name: "Google Snippet Preview",
    blurb: "See your page title and description before you publish",
    icon: "search",
    group: "website",
    menu: true,
  },
  {
    slug: "local-business-schema-generator",
    name: "Local Business Schema Generator",
    blurb: "Ready-to-paste code about your business",
    icon: "code",
    group: "website",
    menu: true,
  },
  {
    slug: "faq-schema-generator",
    name: "FAQ Schema Generator",
    blurb: "Turn questions and answers into clean code",
    icon: "code",
    group: "website",
  },
  {
    slug: "robots-txt-generator",
    name: "Robots.txt Generator",
    blurb: "Choose which search and AI bots may read your site",
    icon: "shield",
    group: "website",
  },
  {
    slug: "local-keyword-generator",
    name: "Local Keyword Generator",
    blurb: "Mix your services and towns into a keyword list",
    icon: "pin",
    group: "planning",
    menu: true,
  },
  {
    slug: "ai-visibility-questions",
    name: "AI Visibility Question Generator",
    blurb: "Questions to ask ChatGPT and Gemini about your trade",
    icon: "bolt",
    group: "planning",
    menu: true,
  },
  {
    slug: "local-seo-roi-calculator",
    name: "Local SEO ROI Calculator",
    blurb: "What extra calls would be worth to you",
    icon: "chart",
    group: "planning",
  },
];

export const TOOLS_PATH = "/free-tools";
export const toolPath = (slug: ToolSlug) => `${TOOLS_PATH}/${slug}`;
