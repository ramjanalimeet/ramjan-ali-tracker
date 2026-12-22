import { PROFILE_IMAGE, SITE_NAME } from "@/lib/site";
import { MainCta } from "./MainCta";
import { RatingLink } from "./Rating";

const DEFAULT_TEXT =
  "Book a free strategy call. I will review your Google Business Profile, website, AI search presence and top competitors, and show you what I would fix first, whether you hire me or not.";

/**
 * The dark "Next step" band near the end of most pages. It carries the portrait, so the
 * same face and name appear on every service, industry, location and blog page.
 */
export function CtaBand({ title, text = DEFAULT_TEXT }: { title: string; text?: string }) {
  return (
    <section className="sec tight">
      <div className="wrap">
        <div className="band band-person rv">
          <div>
            <span className="eyebrow">
              Next step
            </span>
            <h2>{title}</h2>
            <p>{text}</p>
            <div className="cta-row">
              <MainCta />
            </div>
            <p className="fine">Free · no pitch · you keep the action plan</p>
            <RatingLink />
          </div>
          <figure className="band-portrait">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={PROFILE_IMAGE.url}
              alt={PROFILE_IMAGE.alt}
              width={PROFILE_IMAGE.width}
              height={PROFILE_IMAGE.height}
              loading="lazy"
              decoding="async"
            />
            <figcaption>
              <b>{SITE_NAME}</b>
              <span>Local SEO &amp; AI Visibility Specialist</span>
            </figcaption>
          </figure>
        </div>
      </div>
    </section>
  );
}
