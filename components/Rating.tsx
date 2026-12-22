import { REVIEW_SUMMARY } from "@/lib/testimonials";

/** Five stars, filled up to the given rating. Decorative: put the number in text next to it. */
export function Stars({ rating }: { rating: number }) {
  return (
    <span className="stars5" aria-hidden="true">
      <span style={{ width: `${(rating / 5) * 100}%` }} />
    </span>
  );
}

/** "★★★★★ 5.0 on Upwork", linking to the real reviews. Renders nothing until lib/testimonials.ts has a rating. */
export function RatingLink() {
  if (!REVIEW_SUMMARY) return null;
  const { rating, count, source, url } = REVIEW_SUMMARY;
  return (
    <a
      className="rating-link"
      href={url}
      target="_blank"
      rel="noopener"
      aria-label={`${rating.toFixed(1)} on ${source}, from ${count} ${count === 1 ? "review" : "reviews"}`}
    >
      <Stars rating={rating} />
      <span>
        {rating.toFixed(1)} on {source}
      </span>
    </a>
  );
}
