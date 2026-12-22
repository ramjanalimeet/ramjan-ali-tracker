import Link from "next/link";
import { CASE_STUDIES } from "@/lib/case-studies";
import { CLIENT_FACES, REVIEW_SUMMARY } from "@/lib/testimonials";

/** Trust line under the hero buttons: client faces, plus the real review rating once lib/testimonials.ts has one. */
export function TrustRow() {
  const clicks = CASE_STUDIES[0].highlights[0].after;
  return (
    <div className="trust">
      <span className="trust-faces">
        {CLIENT_FACES.map((c) => (
          // eslint-disable-next-line @next/next/no-img-element
          <img key={c.name} src={c.photo} alt={c.alt} width={56} height={56} />
        ))}
      </span>
      <span>
        {REVIEW_SUMMARY ? (
          <a href={REVIEW_SUMMARY.url} target="_blank" rel="noopener">
            <i aria-hidden="true">★</i> {REVIEW_SUMMARY.rating.toFixed(1)} on {REVIEW_SUMMARY.source} (
            {REVIEW_SUMMARY.count} reviews)
          </a>
        ) : (
          <b>Trusted by {CLIENT_FACES.map((c) => c.name).join(" and ")}</b>
        )}
        <Link href={`/case-studies/${CASE_STUDIES[0].slug}`}>
          {clicks} Google clicks in three months for Ecoverde
        </Link>
      </span>
    </div>
  );
}
