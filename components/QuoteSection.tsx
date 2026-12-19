import Link from "next/link";

const STEPS = [
  { t: "Tell me about your business", d: "Your trade, service area and goals, in a two-minute form." },
  { t: "I review your market", d: "Your Google Business Profile, website, reviews and top three competitors." },
  { t: "Get a custom quote", d: "A clear monthly plan and price in writing, within 24 hours. No obligation." },
];

/**
 * Replaces the old pricing cards on service pages. Prices are not published:
 * each quote is based on the market and the work needed, so this section sends
 * visitors to the quote form (the Hire popup) instead.
 */
export function QuoteSection({ alt = false, id = "quote" }: { alt?: boolean; id?: string }) {
  return (
    <section className={alt ? "sec alt" : "sec"} id={id}>
      <div className="wrap">
        <div className="sec-head rv">
          <div>
            <span className="eyebrow">Pricing</span>
            <h2>A custom quote for your market.</h2>
          </div>
          <p>
            A plumber in a small town and a roofer in a large metro need very different amounts of work. So every plan
            is quoted after a free review of your business. Month to month, no setup fees, no long contracts.
          </p>
        </div>
        <div className="grid g3">
          {STEPS.map((s, i) => (
            <div className="card rv" key={s.t}>
              <span className="ic" aria-hidden="true">
                {String(i + 1).padStart(2, "0")}
              </span>
              <h3>{s.t}</h3>
              <p>{s.d}</p>
            </div>
          ))}
        </div>
        <div className="cta-row rv">
          <a className="btn btn-accent" href="/contact" data-hire="">
            Get my free quote <span className="arr">→</span>
          </a>
          <Link className="btn btn-ghost" href="/?book">
            Or book a free call
          </Link>
        </div>
      </div>
    </section>
  );
}
