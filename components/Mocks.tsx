const PINS = (
  <>
    <i className="me" style={{ left: "46%", top: "38%" }}></i>
    <i style={{ left: "22%", top: "55%" }}></i>
    <i style={{ left: "72%", top: "24%" }}></i>
  </>
);

const ROWS = (name: string) => [
  { name, detail: "4.9 · Open 24 hours", stars: "★★★★★", me: true },
  { name: "Competitor A", detail: "Closes 6 PM", stars: "★★★★", me: false },
  { name: "Competitor B", detail: "Closes 6 PM", stars: "★★★★", me: false },
];

/** A Google map pack illustration with the client ranked first. */
export function MapMock({ query, name }: { query: string; name: string }) {
  return (
    <div className="mock rv" aria-hidden="true">
      <div className="mcard">
        <div className="mq">🔍 {query}</div>
        <div className="mmap">{PINS}</div>
        <ul>
          {ROWS(name).map((r, i) => (
            <li className={r.me ? "mrow me" : "mrow"} key={r.name}>
              <span className="pos">{i + 1}</span>
              <div>
                <b>{r.name}</b>
                <small>
                  <span className="st">{r.stars}</span>
                  {r.me ? " " : "☆ · "}
                  {r.detail}
                </small>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** An AI assistant answer illustration with the client named first. */
export function AiMock({ prompt, name }: { prompt: string; name: string }) {
  return (
    <div className="mock rv" aria-hidden="true">
      <div className="mcard">
        <div className="mq">✦ {prompt}</div>
        <p style={{ fontSize: 13, color: "#555", margin: "0 0 6px" }}>Here are some well-reviewed options near you:</p>
        <ul>
          {ROWS(name).map((r, i) => (
            <li className={r.me ? "mrow me" : "mrow"} key={r.name}>
              <span className="pos">{i + 1}</span>
              <div>
                <b>{r.name}</b>
                <small>
                  <span className="st">{r.stars}</span>
                  {r.me ? " 4.9 · Highly recommended" : "☆ · Fewer reviews"}
                </small>
              </div>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** A small report card illustration: rows with a status on the right. */
export function ListMock({ title, rows, note = "Example layout" }: {
  title: string;
  rows: { name: string; detail: string; tag: string; tone?: "good" | "warn" | "bad" | "plain" }[];
  note?: string;
}) {
  return (
    <div className="mock sv-mock rv" aria-hidden="true">
      <div className="mcard">
        <div className="sv-mock-top">
          <b>{title}</b>
          <small>{note}</small>
        </div>
        <ul>
          {rows.map((r) => (
            <li className="mrow" key={r.name}>
              <div>
                <b>{r.name}</b>
                <small>{r.detail}</small>
              </div>
              <span className={`sv-tag ${r.tone ?? "good"}`}>{r.tag}</span>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

/** The same search result before and after its title and description are rewritten. */
export function SnippetMock() {
  return (
    <div className="mock sv-mock rv" aria-hidden="true">
      <div className="mcard sv-snippet">
        <span className="sv-tag bad">Before</span>
        <small>yourbusiness.com › services</small>
        <b>Services | Home</b>
        <p>Welcome to our website. We offer many services for all your needs. Contact us today.</p>
      </div>
      <div className="mcard sv-snippet">
        <span className="sv-tag good">After</span>
        <small>yourbusiness.com › water-heater-repair</small>
        <b>Water Heater Repair in Your Town | Same-Day Visits</b>
        <p>No hot water? See common causes, how long a repair takes and what it costs. Licensed and insured.</p>
      </div>
    </div>
  );
}

const GRID = [9, 6, 4, 5, 11, 5, 3, 2, 3, 7, 4, 2, 1, 2, 5, 6, 3, 2, 3, 8, 12, 7, 5, 6, 14];

/** A map rank grid: one position per spot in the service area. */
export function GridMock() {
  return (
    <div className="mock sv-mock rv" aria-hidden="true">
      <div className="mcard">
        <div className="sv-mock-top">
          <b>Map rankings across your area</b>
          <small>Example layout</small>
        </div>
        <div className="sv-grid">
          {GRID.map((n, i) => (
            <span className={n <= 3 ? "good" : n <= 7 ? "warn" : "bad"} key={i}>
              {n}
            </span>
          ))}
        </div>
        <ul className="sv-key">
          <li className="good">Top 3</li>
          <li className="warn">4 to 7</li>
          <li className="bad">8 or lower</li>
        </ul>
      </div>
    </div>
  );
}
