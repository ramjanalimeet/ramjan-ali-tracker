import { CLIENT_FACES, REVIEW_SUMMARY } from "@/lib/testimonials";

/** Trust line under the hero buttons: client faces, plus stars linking to the real reviews once lib/testimonials.ts has a rating. */
export function TrustRow() {
  return (
    <div className="trust">
      <span className="trust-faces">
        {CLIENT_FACES.map((c) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={c.name} src={c.photo} alt={c.alt} width={56} height={56} />
        ))}
      </span>
      <span>
        {REVIEW_SUMMARY && (
          <a
            className="trust-rating"
            href={REVIEW_SUMMARY.url}
            target="_blank"
            rel="noopener"
            aria-label={`Rated ${REVIEW_SUMMARY.rating.toFixed(1)} out of 5 from ${REVIEW_SUMMARY.count} ${REVIEW_SUMMARY.count === 1 ? "review" : "reviews"} on ${REVIEW_SUMMARY.source}`}
          >
            <span className="trust-stars" aria-hidden="true">
              <span style={{ width: `${(REVIEW_SUMMARY.rating / 5) * 100}%` }} />
            </span>
            {REVIEW_SUMMARY.rating.toFixed(1)} on {REVIEW_SUMMARY.source}
          </a>
        )}
        <b>Highly recommended by our clients</b>
      </span>
    </div>
  );
}
