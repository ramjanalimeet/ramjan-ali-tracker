import { CLIENT_FACES } from "@/lib/testimonials";
import { RatingLink } from "./Rating";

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
        <RatingLink />
        <b>Highly recommended by our clients</b>
      </span>
    </div>
  );
}
