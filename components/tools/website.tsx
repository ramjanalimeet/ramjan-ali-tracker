"use client";

import { useEffect, useState } from "react";
import { type Check, Checks, Field, More, Note, Output, Row, ToolBox, jsonLd, parseUrl, useExample } from "./ui";

const TITLE_MAX = 580;
const DESC_MAX = 920;

export function SnippetPreview() {
  const { f, bind, clear } = useExample({
    title: "Emergency Plumber in Springfield, IL | Green Valley",
    description:
      "Burst pipe or blocked drain? Licensed plumbers in Springfield, open 24 hours. Clear prices before we start. Call now for a same-day visit.",
    url: "https://www.example.com/emergency-plumber",
    keyword: "emergency plumber",
  });
  const title = f.title.trim();
  const description = f.description.trim();
  const [px, setPx] = useState({ title: 0, description: 0 });
  useEffect(() => {
    const c = document.createElement("canvas").getContext("2d");
    if (!c) return;
    c.font = "20px Arial, sans-serif";
    const t = c.measureText(title).width;
    c.font = "14px Arial, sans-serif";
    setPx({ title: Math.round(t), description: Math.round(c.measureText(description).width) });
  }, [title, description]);
  const url = parseUrl(f.url);
  const cut = (text: string, width: number, max: number) => {
    if (width <= max) return text;
    return `${text.slice(0, Math.floor((text.length * max) / width) - 3).replace(/\s+\S*$/, "")} …`;
  };
  const key = f.keyword.trim().toLowerCase();
  const checks: Check[] = [
    !title
      ? { state: "bad", text: "Add a page title." }
      : px.title > TITLE_MAX
        ? { state: "bad", text: `The title is about ${px.title} pixels wide. Google cuts off near ${TITLE_MAX}.` }
        : title.length < 25
          ? { state: "warn", text: "The title is short. You have room for the town or a reason to click." }
          : { state: "good", text: `Title length is fine: ${title.length} characters.` },
    !description
      ? { state: "bad", text: "Add a description." }
      : px.description > DESC_MAX
        ? { state: "warn", text: "The description will probably be cut off. Aim for about 155 characters." }
        : description.length < 70
          ? { state: "warn", text: "The description is short. Say what the customer gets and what to do next." }
          : { state: "good", text: `Description length is fine: ${description.length} characters.` },
    ...(key
      ? [
          title.toLowerCase().includes(key)
            ? ({ state: "good", text: "Your keyword is in the title." } as const)
            : ({ state: "warn", text: "Your keyword is not in the title." } as const),
          description.toLowerCase().includes(key)
            ? ({ state: "good", text: "Your keyword is in the description." } as const)
            : ({
                state: "warn",
                text: "The exact keyword is not in the description. That is fine if the text reads well.",
              } as const),
        ]
      : []),
  ];
  return (
    <ToolBox
      onClear={clear}
      resultTitle="How it can look on Google"
      result={
        <>
          <div className="tl-serp">
            <div>
              <i aria-hidden="true" />
              <span>
                <b>{url ? url.hostname.replace(/^www\./, "") : "yourwebsite.com"}</b>
                <small>
                  {url
                    ? [url.origin, ...url.pathname.split("/").filter(Boolean)].join(" › ")
                    : "https://yourwebsite.com"}
                </small>
              </span>
            </div>
            <p className="t">{cut(title, px.title, TITLE_MAX) || "Your page title"}</p>
            <p className="d">{cut(description, px.description, DESC_MAX) || "Your description"}</p>
          </div>
          <Checks items={checks} />
          <Output
            label="HTML for your page"
            code
            text={
              title || description
                ? `<title>${escapeHtml(title)}</title>\n<meta name="description" content="${escapeHtml(description)}">`
                : ""
            }
          />
          <Note>
            An estimate for desktop. Google can write its own title or description when it thinks another text fits the
            search better.
          </Note>
        </>
      }
    >
      <Field label="Page title" {...bind("title")} hint={`${title.length} characters`} />
      <Field label="Meta description" rows={4} {...bind("description")} hint={`${description.length} characters`} />
      <Field label="Page address" {...bind("url")} />
      <Field label="Main keyword (optional)" {...bind("keyword")} />
    </ToolBox>
  );
}

const escapeHtml = (s: string) =>
  s.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const TYPES: readonly (readonly [string, string])[] = [
  ["LocalBusiness", "Other local business"],
  ["AccountingService", "Accountant"],
  ["AutoRepair", "Auto repair shop"],
  ["AutoWash", "Car wash or detailing"],
  ["BeautySalon", "Beauty salon"],
  ["CafeOrCoffeeShop", "Cafe or coffee shop"],
  ["Dentist", "Dentist"],
  ["Electrician", "Electrician"],
  ["GeneralContractor", "General contractor"],
  ["HairSalon", "Hair salon"],
  ["HomeAndConstructionBusiness", "Home service business"],
  ["Hotel", "Hotel"],
  ["HousePainter", "House painter"],
  ["HVACBusiness", "HVAC company"],
  ["LegalService", "Law firm"],
  ["Locksmith", "Locksmith"],
  ["MedicalClinic", "Medical clinic"],
  ["MovingCompany", "Moving company"],
  ["Plumber", "Plumber"],
  ["RealEstateAgent", "Real estate agent"],
  ["Restaurant", "Restaurant"],
  ["RoofingContractor", "Roofing contractor"],
  ["VeterinaryCare", "Veterinary clinic"],
];
const DAYS = ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"];
type Hours = { on: boolean; from: string; to: string };

export function BusinessSchema() {
  const keep = { type: "LocalBusiness", country: "US" };
  const { f, bind, clear } = useExample(
    {
      type: "Plumber",
      name: "Green Valley Plumbing",
      url: "https://www.example.com/",
      phone: "+1 217 555 0100",
      image: "https://www.example.com/photo.jpg",
      street: "120 North Main Street, Suite 4",
      city: "Springfield",
      region: "IL",
      zip: "62701",
      country: "US",
      areas: "Springfield\nChatham\nRochester",
      profiles: "",
    },
    keep,
  );
  const [hours, setHours] = useState<Hours[]>(DAYS.map((_, i) => ({ on: i < 5, from: "08:00", to: "17:00" })));
  const v = (k: keyof typeof f) => f[k].trim() || undefined;
  const split = (s: string) =>
    s
      .split("\n")
      .map((x) => x.trim())
      .filter(Boolean);
  const url = parseUrl(f.url)?.href;
  const image = parseUrl(f.image)?.href;
  const profiles = split(f.profiles)
    .map(parseUrl)
    .filter((u) => u !== null)
    .map((u) => u.href);
  // Days with the same hours share one entry.
  const slots = new Map<string, string[]>();
  hours.forEach((h, i) => {
    if (h.on && h.from && h.to) slots.set(`${h.from}-${h.to}`, [...(slots.get(`${h.from}-${h.to}`) ?? []), DAYS[i]]);
  });
  const data = {
    "@context": "https://schema.org",
    "@type": f.type,
    ...(url ? { "@id": `${url.split("#")[0]}#business` } : {}),
    name: v("name"),
    url,
    telephone: v("phone"),
    image,
    address:
      v("street") || v("city") || v("zip")
        ? {
            "@type": "PostalAddress",
            streetAddress: v("street"),
            addressLocality: v("city"),
            addressRegion: v("region"),
            postalCode: v("zip"),
            addressCountry: v("country")?.toUpperCase(),
          }
        : undefined,
    openingHoursSpecification: slots.size
      ? [...slots].map(([time, days]) => ({
          "@type": "OpeningHoursSpecification",
          dayOfWeek: days,
          opens: time.split("-")[0],
          closes: time.split("-")[1],
        }))
      : undefined,
    areaServed: split(f.areas).length ? split(f.areas) : undefined,
    sameAs: profiles.length ? profiles : undefined,
  };
  const checks: Check[] = [
    data.name ? { state: "good", text: "Business name is set." } : { state: "bad", text: "Add your business name." },
    v("street") && v("city")
      ? { state: "good", text: "Address is set." }
      : {
          state: "warn",
          text: "Google asks for an address in local business markup. If you hide yours, add at least town and country.",
        },
    url ? { state: "good", text: "Website is set." } : { state: "warn", text: "Add your website address." },
  ];
  const setDay = (i: number, change: Partial<Hours>) =>
    setHours((h) => h.map((x, n) => (n === i ? { ...x, ...change } : x)));
  return (
    <ToolBox
      onClear={() => {
        clear();
        setHours(DAYS.map(() => ({ on: false, from: "09:00", to: "17:00" })));
      }}
      resultTitle="Your schema code"
      result={
        <>
          <Output
            label="JSON-LD"
            code
            text={data.name ? jsonLd(data) : ""}
            empty="Add your business name to see the code."
          />
          <Checks items={checks} />
          <div className="tl-actions">
            <a
              className="btn btn-ghost btn-sm"
              href="https://search.google.com/test/rich-results"
              target="_blank"
              rel="noopener"
            >
              Google Rich Results Test ↗
            </a>
            <a className="btn btn-ghost btn-sm" href="https://validator.schema.org/" target="_blank" rel="noopener">
              Schema validator ↗
            </a>
          </div>
        </>
      }
    >
      <Row>
        <Field label="Type of business" {...bind("type")} options={TYPES} />
        <Field label="Business name" {...bind("name")} />
      </Row>
      <Row>
        <Field label="Website" {...bind("url")} error={f.url.trim() !== "" && !url && "Not a full web address."} />
        <Field label="Phone" type="tel" {...bind("phone")} hint="With country code" />
      </Row>
      <Field label="Street address" {...bind("street")} />
      <Row>
        <Field label="Town or city" {...bind("city")} />
        <Field label="State or region" {...bind("region")} />
      </Row>
      <Row>
        <Field label="ZIP or postcode" {...bind("zip")} />
        <Field
          label="Country code"
          {...bind("country")}
          hint="Two letters: US, GB, CA"
          error={f.country.trim() !== "" && !/^[a-z]{2}$/i.test(f.country.trim()) && "Use two letters."}
        />
      </Row>
      <More title="Opening hours">
        <fieldset className="tl-hours">
          <legend className="sr-only">Opening hours</legend>
          {DAYS.map((d, i) => (
            <div key={d}>
              <label>
                <input type="checkbox" checked={hours[i].on} onChange={(e) => setDay(i, { on: e.target.checked })} />
                {d}
              </label>
              {hours[i].on ? (
                <span>
                  <input
                    type="time"
                    aria-label={`${d} opens`}
                    value={hours[i].from}
                    onChange={(e) => setDay(i, { from: e.target.value })}
                  />
                  <input
                    type="time"
                    aria-label={`${d} closes`}
                    value={hours[i].to}
                    onChange={(e) => setDay(i, { to: e.target.value })}
                  />
                </span>
              ) : (
                <small>Closed</small>
              )}
            </div>
          ))}
        </fieldset>
      </More>
      <More title="Areas, photo and other profiles">
        <Field label="Areas you serve" rows={3} {...bind("areas")} hint="One per line" />
        <Field
          label="Other profiles"
          rows={3}
          {...bind("profiles")}
          hint="Links to your Facebook, LinkedIn or Yelp page, one per line"
        />
        <Field
          label="Photo address"
          {...bind("image")}
          error={f.image.trim() !== "" && !image && "Not a full web address."}
          hint="A link to a photo or logo on your website"
        />
      </More>
    </ToolBox>
  );
}

type Qa = { q: string; a: string };

export function FaqSchema() {
  const [items, setItems] = useState<Qa[]>([
    {
      q: "Do you offer emergency plumbing?",
      a: "Yes. We answer the phone 24 hours a day and can usually visit the same day.",
    },
    { q: "Which areas do you cover?", a: "We work in Springfield, Chatham and Rochester." },
  ]);
  const set = (i: number, change: Partial<Qa>) => setItems((l) => l.map((x, n) => (n === i ? { ...x, ...change } : x)));
  const full = items.map((x) => ({ q: x.q.trim(), a: x.a.trim() })).filter((x) => x.q && x.a);
  const half = items.filter((x) => Boolean(x.q.trim()) !== Boolean(x.a.trim())).length;
  const twice = new Set(full.map((x) => x.q.toLowerCase())).size < full.length;
  const code = full.length
    ? jsonLd({
        "@context": "https://schema.org",
        "@type": "FAQPage",
        mainEntity: full.map((x) => ({
          "@type": "Question",
          name: x.q,
          acceptedAnswer: { "@type": "Answer", text: x.a },
        })),
      })
    : "";
  const html = full
    .map((x) => `<h3>${escapeHtml(x.q)}</h3>\n<p>${escapeHtml(x.a).replace(/\n+/g, "<br>")}</p>`)
    .join("\n");
  return (
    <ToolBox
      onClear={() => setItems([{ q: "", a: "" }])}
      resultTitle="Your FAQ code"
      result={
        <>
          <Output label="JSON-LD" code text={code} empty="Add a question and an answer." />
          <Output label="Visible text (HTML)" code text={html} empty="Your questions will show here." />
          <Checks
            items={[
              {
                state: full.length ? "good" : "bad",
                text: `${full.length} complete ${full.length === 1 ? "question" : "questions"}.`,
              },
              ...(half
                ? [
                    {
                      state: "warn",
                      text: `${half} without a question or an answer. It is left out of the code.`,
                    } as const,
                  ]
                : []),
              ...(twice ? [{ state: "warn", text: "The same question is there twice." } as const] : []),
            ]}
          />
          <Note>
            The same questions and answers must be visible on the page. Code without visible text breaks Google&apos;s
            rules.
          </Note>
        </>
      }
    >
      {items.map((x, i) => (
        <fieldset className="tl-group" key={i}>
          <legend>Question {i + 1}</legend>
          <Field label="Question" value={x.q} onChange={(e) => set(i, { q: e.target.value })} />
          <Field label="Answer" rows={3} value={x.a} onChange={(e) => set(i, { a: e.target.value })} />
          {items.length > 1 && (
            <button type="button" className="tl-link" onClick={() => setItems((l) => l.filter((_, n) => n !== i))}>
              Remove question {i + 1}
            </button>
          )}
        </fieldset>
      ))}
      <button
        type="button"
        className="btn btn-ghost btn-sm tl-self"
        onClick={() => setItems((l) => [...l, { q: "", a: "" }])}
      >
        + Add a question
      </button>
    </ToolBox>
  );
}

const BOTS: { title: string; hint: string; bots: { agent: string; what: string }[] }[] = [
  {
    title: "AI search and assistants",
    hint: "Block these and the assistant may not be able to read or link to your pages.",
    bots: [
      { agent: "OAI-SearchBot", what: "ChatGPT search" },
      { agent: "ChatGPT-User", what: "Pages a ChatGPT user asks to open. May not follow robots.txt" },
      { agent: "PerplexityBot", what: "Perplexity search" },
      { agent: "Claude-SearchBot", what: "Claude search" },
      { agent: "Claude-User", what: "Pages a Claude user asks to open" },
    ],
  },
  {
    title: "AI training",
    hint: "These collect text to train or improve AI models.",
    bots: [
      { agent: "GPTBot", what: "OpenAI" },
      { agent: "ClaudeBot", what: "Anthropic" },
      { agent: "Google-Extended", what: "Google Gemini. Does not affect Google Search" },
      { agent: "Applebot-Extended", what: "Apple. Does not affect Apple search" },
      { agent: "CCBot", what: "Common Crawl, used by many AI projects" },
      { agent: "Meta-ExternalAgent", what: "Meta" },
    ],
  },
];

export function RobotsTxt() {
  const { f, bind, clear } = useExample({
    paths: "/wp-admin/\n/cart/",
    sitemap: "https://www.example.com/sitemap.xml",
  });
  const [blocked, setBlocked] = useState<string[]>([]);
  const paths = f.paths
    .split("\n")
    .map((p) => p.trim())
    .filter(Boolean)
    .map((p) => (/^[/*]/.test(p) ? p : `/${p}`));
  const sitemap = parseUrl(f.sitemap);
  const everything = paths.some((p) => /^\/\*?$/.test(p) || p === "*");
  const wp = paths.includes("/wp-admin/") || paths.includes("/wp-admin");
  const text = [
    "User-agent: *",
    ...(paths.length ? paths.map((p) => `Disallow: ${p}`) : ["Disallow:"]),
    ...(wp ? ["Allow: /wp-admin/admin-ajax.php"] : []),
    ...(blocked.length ? ["", ...blocked.map((b) => `User-agent: ${b}`), "Disallow: /"] : []),
    ...(sitemap ? ["", `Sitemap: ${sitemap.href}`] : []),
  ].join("\n");
  const search = BOTS[0].bots.filter((b) => blocked.includes(b.agent));
  return (
    <ToolBox
      onClear={() => {
        clear();
        setBlocked([]);
      }}
      resultTitle="Your robots.txt"
      result={
        <>
          <Output label="robots.txt" code text={text} />
          <Checks
            items={[
              everything
                ? {
                    state: "bad",
                    text: "This blocks your whole website from search engines. Remove “/” unless you really want that.",
                  }
                : { state: "good", text: "Google and Bing can read your website." },
              search.length
                ? {
                    state: "warn",
                    text: `You block ${search.map((b) => b.agent).join(", ")}. AI assistants may stop linking to you.`,
                  }
                : { state: "good", text: "AI search tools can read your website." },
              sitemap
                ? { state: "good", text: "The sitemap is listed." }
                : { state: "warn", text: "Add your sitemap so search engines find all pages." },
            ]}
          />
          <Note>
            Save it as robots.txt in the main folder, so it opens at yourwebsite.com/robots.txt. Compare it with your
            current file before you replace it.
          </Note>
        </>
      }
    >
      <Field
        label="Folders to keep out of search crawls"
        rows={3}
        {...bind("paths")}
        hint="One per line. Leave empty to allow everything."
      />
      <Field
        label="Sitemap address"
        {...bind("sitemap")}
        error={f.sitemap.trim() !== "" && !sitemap && "Not a full web address."}
      />
      {BOTS.map((g) => (
        <More title={`Block ${g.title}`} key={g.title}>
          <fieldset className="tl-ticks">
            <legend className="sr-only">Block {g.title}</legend>
            <small>{g.hint}</small>
            {g.bots.map((b) => (
              <label key={b.agent}>
                <input
                  type="checkbox"
                  checked={blocked.includes(b.agent)}
                  onChange={() =>
                    setBlocked((l) => (l.includes(b.agent) ? l.filter((x) => x !== b.agent) : [...l, b.agent]))
                  }
                />
                <span>
                  <b>{b.agent}</b> {b.what}
                </span>
              </label>
            ))}
          </fieldset>
        </More>
      ))}
    </ToolBox>
  );
}
