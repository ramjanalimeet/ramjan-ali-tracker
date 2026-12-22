import type { Industry } from "@/lib/industries";

/** Keep industry metadata concise while retaining a unique, high-intent primary query. */
export function industrySeo(industry: Industry) {
  if (industry.custom) return { title: industry.title, description: industry.description };
  const longTitle = `Local SEO & AI Visibility for ${industry.name}`;
  const title = longTitle.length <= 60 ? longTitle : `${industry.short} Local SEO & AI Visibility`;
  const audience = industry.name.toLowerCase();
  const longDescription = `Local SEO and AI visibility services for ${audience}. Improve Google Maps rankings, qualified local leads and recommendations in AI search.`;
  const description =
    longDescription.length <= 158
      ? longDescription
      : `Local SEO and AI visibility for ${audience}. Improve Google Maps rankings, local leads and AI recommendations.`;

  return { title, description };
}
