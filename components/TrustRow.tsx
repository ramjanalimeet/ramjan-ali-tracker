import { CLIENT_FACES, REVIEW_SUMMARY } from "@/lib/testimonials";

/** Trust line under the hero buttons: client faces, plus the real review rating once lib/testimonials.ts has one. */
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
          <a className="trust-rating" href={REVIEW_SUMMARY.url} target="_blank" rel="noopener">
            <span className="trust-stars" aria-hidden="true">
              <span style={{ width: `${(REVIEW_SUMMARY.rating / 5) * 100}%` }} />
            </span>
            {REVIEW_SUMMARY.rating.toFixed(1)} on {REVIEW_SUMMARY.source} ({REVIEW_SUMMARY.count})
          </a>
        )}
        <b>Highly recommended by our clients</b>
      </span>
    </div>
  );
}
