import type { TopicId } from "./posts";

/**
 * Topic for a dashboard blog post, read from its title. The first matching rule wins,
 * so posts scheduled later are filed automatically once they publish. To file one post
 * differently, add its slug to OVERRIDES.
 */
const RULES: [TopicId, (title: string, lead: string) => boolean][] = [
  ["locations", (t) => /^local seo in /i.test(t)],
  ["ai-search", (t) => /\b(ai|chatgpt|llms\.txt|perplexity|gemini|geo|ai overviews?)\b/i.test(t)],
  // "<Trade> SEO: ..." or "Local SEO for <trade>".
  [
    "industries",
    (t, lead) =>
      /^(local seo for |seo for )/i.test(lead) ||
      (t.includes(":") && /\bseo$/i.test(lead) && !/\b(and|for|for local) seo$/i.test(lead)),
  ],
  [
    "google-maps",
    (t) => /(google business profile|google maps|map pack|\bgbp\b|near me|google reviews|\breviews?\b|service-area businesses)/i.test(t),
  ],
  [
    "technical",
    (t) =>
      /\b(schema|structured data|redirects?|crawl|indexed|indexing|sitemaps?|speed|wordpress|migration|https|core web vitals|image seo|robots\.txt)\b/i.test(t),
  ],
  [
    "strategy",
    (t) => /\b(roi|measure|track|tracking|agency|algorithm|budget|cost|kpis?|report)\b/i.test(t),
  ],
  [
    "content",
    (t) =>
      /\b(title tags?|meta descriptions?|faq pages?|about page|blog topics|landing pages?|location pages|internal linking|keyword research|service pages?|website must-haves|e-e-a-t|entity seo|copy)\b/i.test(t),
  ],
];

const OVERRIDES: Record<string, TopicId> = {
  // Multi-location setup is about Business Profiles and pins, not one trade.
  "multi-location-local-seo": "google-maps",
};

export function blogTopic(slug: string, title: string): TopicId {
  if (OVERRIDES[slug]) return OVERRIDES[slug];
  const lead = title.split(":")[0].trim();
  return RULES.find(([, test]) => test(title, lead))?.[0] ?? "local-seo";
}
