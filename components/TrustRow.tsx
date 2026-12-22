import Link from "next/link";
import { CASE_STUDIES } from "@/lib/case-studies";
import { REVIEW_SUMMARY, TESTIMONIALS } from "@/lib/testimonials";

/**
 * Trust line under the hero buttons: client faces, stars and the review rating.
 * Until lib/testimonials.ts holds real ones, it shows a real client result instead.
 */
export function TrustRow() {
  const faces = TESTIMONIALS.filter((t) => t.photo).slice(0, 4);
  if (REVIEW_SUMMARY && faces.length > 0) {
    const { rating, count, source, url } = REVIEW_SUMMARY;
    return (
      <a className="trust" href={url} target="_blank" rel="noopener">
        <span className="trust-faces">
          {faces.map((t) => (
            // eslint-disable-next-line @next/next/no-img-element
            <img key={t.name} src={t.photo} alt={t.name} width={44} height={44} />
          ))}
        </span>
        <span>
          <b>
            <i aria-hidden="true">★★★★★</i> {rating.toFixed(1)} on {source}
          </b>
          From {count} client reviews
        </span>
      </a>
    );
  }
  const study = CASE_STUDIES[0];
  return (
    <Link className="trust" href={`/case-studies/${study.slug}`}>
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img className="trust-site" src="/assets/case-studies/ecoverde-homepage.webp" alt="" width={84} height={52} />
      <span>
        <b>{study.highlights[0].after} Google clicks in three months</b>
        For Ecoverde, a car valeting business in West London
      </span>
    </Link>
  );
}
