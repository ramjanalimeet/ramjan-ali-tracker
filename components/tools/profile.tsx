"use client";

import { useState } from "react";
import {
  type Check,
  Checks,
  CopyButton,
  Field,
  More,
  Note,
  Output,
  Row,
  Stats,
  ToolBox,
  parseUrl,
  useExample,
} from "./ui";

const LIMIT = 750;
const VISIBLE = 250;

export function DescriptionChecker() {
  const { f, bind, clear } = useExample({
    text: "Green Valley Plumbing helps homeowners in Springfield with leaks, blocked drains and water heaters. We are a family business with licensed plumbers, clear prices before we start and same-day visits for most emergencies.\n\nWe also fit bathrooms and replace old pipes. Call us or book a visit on our website.",
    service: "water heaters",
    town: "Springfield",
  });
  const text = f.text.trim();
  const length = [...text].length;
  const first = [...text].slice(0, VISIBLE).join("");
  const has = (word: string, inside: string) => inside.toLowerCase().includes(word.trim().toLowerCase());
  const caps = text.match(/\b\p{Lu}{5,}\b/gu) ?? [];
  const checks: Check[] = text
    ? [
        length > LIMIT
          ? { state: "bad", text: `${length - LIMIT} characters too long. Google allows ${LIMIT}.` }
          : length < 250
            ? { state: "warn", text: `Only ${length} characters. You have room to say more about what you do.` }
            : { state: "good", text: `${length} characters fits the ${LIMIT} limit.` },
        /https?:\/\/|www\.|\b[\w-]+\.(com|net|org|co|uk|ca|au|ie|nz|io)\b/i.test(text)
          ? { state: "bad", text: "Remove the web address. Google does not allow links here; use the website field." }
          : { state: "good", text: "No links." },
        /(?:\+?\d[\s().-]?){8,}/.test(text)
          ? { state: "warn", text: "Take the phone number out. The profile already has a call button." }
          : { state: "good", text: "No phone number." },
        /\b\d+\s?% off\b|\bdiscount|\bcoupon|\bspecial offer|\bon sale\b|\bcheapest\b/i.test(text)
          ? {
              state: "warn",
              text: "This sounds like an offer. Google asks you to keep prices and promotions out of the description.",
            }
          : { state: "good", text: "No sales offers." },
        caps.length || /[!?]{2,}/.test(text)
          ? {
              state: "warn",
              text: `Avoid capital letters and repeated marks${caps.length ? `: ${[...new Set(caps)].slice(0, 3).join(", ")}` : ""}.`,
            }
          : { state: "good", text: "Calm, easy to read text." },
        ...(f.service.trim()
          ? [
              has(f.service, first)
                ? ({ state: "good", text: `“${f.service.trim()}” is in the first lines.` } as const)
                : ({
                    state: "warn",
                    text: `Mention “${f.service.trim()}” in the first ${VISIBLE} characters.`,
                  } as const),
            ]
          : []),
        ...(f.town.trim()
          ? [
              has(f.town, text)
                ? ({ state: "good", text: `“${f.town.trim()}” is mentioned.` } as const)
                : ({ state: "warn", text: `Say that you work in ${f.town.trim()}.` } as const),
            ]
          : []),
      ]
    : [];
  return (
    <ToolBox
      onClear={clear}
      result={
        text ? (
          <>
            <Stats
              items={[
                { label: "Characters", value: `${length} / ${LIMIT}`, main: true },
                { label: "Words", value: String(text.split(/\s+/).length) },
              ]}
            />
            <div className="tl-output">
              <div>
                <b>What people read first</b>
                <CopyButton text={text} label="Copy full text" />
              </div>
              <p>
                {first}
                {length > VISIBLE && "…"}
              </p>
            </div>
            <Checks items={checks} />
            <Note>
              Google often shows only the start until someone taps “More”, so the first {VISIBLE} characters matter
              most.
            </Note>
          </>
        ) : (
          <p className="tl-empty">Paste or write your description.</p>
        )
      }
    >
      <Field label="Your description" rows={9} {...bind("text")} />
      <Row>
        <Field label="Main service" {...bind("service")} />
        <Field label="Main town" {...bind("town")} />
      </Row>
    </ToolBox>
  );
}

type Listing = { site: string; name: string; address: string; phone: string };
const EXAMPLE: Listing[] = [
  {
    site: "My website",
    name: "Green Valley Plumbing LLC",
    address: "120 North Main Street, Suite 4, Springfield, IL 62701",
    phone: "(217) 555-0100",
  },
  {
    site: "Google",
    name: "Green Valley Plumbing",
    address: "120 N Main St Ste 4, Springfield, IL 62701",
    phone: "+1 217-555-0100",
  },
  {
    site: "Yelp",
    name: "Green Valley Plumbing LLC",
    address: "88 Oak Avenue, Springfield, IL 62701",
    phone: "217.555.0199",
  },
];
const BLANK: Listing = { site: "", name: "", address: "", phone: "" };

const SHORT: Record<string, string> = {
  street: "st",
  avenue: "ave",
  road: "rd",
  drive: "dr",
  lane: "ln",
  boulevard: "blvd",
  court: "ct",
  place: "pl",
  square: "sq",
  highway: "hwy",
  parkway: "pkwy",
  suite: "ste",
  unit: "ste",
  apartment: "apt",
  north: "n",
  south: "s",
  east: "e",
  west: "w",
  floor: "fl",
  building: "bldg",
  limited: "ltd",
  company: "co",
  incorporated: "inc",
  and: "",
};
const LEGAL = /\b(llc|ltd|inc|co|corp|plc|pty)\b/g;
const words = (s: string) =>
  s
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f'’.]/g, "")
    .replace(/&/g, " and ")
    .replace(/[^\p{L}\p{N}]+/gu, " ")
    .split(" ")
    .map((w) => SHORT[w] ?? w)
    .filter(Boolean)
    .join(" ");
const digits = (s: string) => s.replace(/\(0\)/g, "").replace(/\D/g, "");

/** same: identical. style: only written differently. different: other information. */
export function compareNap(key: "name" | "address" | "phone", a: string, b: string): "same" | "style" | "different" {
  if (a.trim() === b.trim()) return "same";
  if (key === "phone") {
    const [x, y] = [digits(a), digits(b)].map((d) => d.replace(/^0+/, ""));
    if (!x || !y) return "different";
    const [long, short] = x.length >= y.length ? [x, y] : [y, x];
    // A country code in front (up to 3 digits) is only a way of writing the same number.
    return short.length >= 7 && long.endsWith(short) && long.length - short.length <= 3 ? "style" : "different";
  }
  const clean = (s: string) => (key === "name" ? words(s).replace(LEGAL, "").replace(/\s+/g, " ").trim() : words(s));
  return clean(a) !== "" && clean(a) === clean(b) ? "style" : "different";
}

export function NapChecker() {
  const [list, setList] = useState(EXAMPLE);
  const [main, ...rest] = list;
  const set = (i: number, key: keyof Listing, value: string) =>
    setList((l) => l.map((x, n) => (n === i ? { ...x, [key]: value } : x)));
  const keys = ["name", "address", "phone"] as const;
  const label = { name: "Name", address: "Address", phone: "Phone" };
  const rows = rest
    .filter((l) => keys.some((k) => l[k].trim()))
    .map((l) => ({
      ...l,
      checks: keys
        .filter((k) => main[k].trim())
        .map((k) => ({ k, state: l[k].trim() ? compareNap(k, main[k], l[k]) : ("missing" as const) })),
    }));
  const wrong = rows.flatMap((r) => r.checks).filter((c) => c.state === "different" || c.state === "missing").length;
  return (
    <ToolBox
      onClear={() =>
        setList([
          { ...BLANK, site: "My website" },
          { ...BLANK, site: "Google" },
        ])
      }
      resultTitle="How your listings compare"
      result={
        rows.length && keys.some((k) => main[k].trim()) ? (
          <>
            <Stats
              items={[
                { label: wrong === 1 ? "Detail to correct" : "Details to correct", value: String(wrong), main: true },
                { label: "Listings compared", value: String(rows.length) },
              ]}
            />
            {rows.map((r, i) => (
              <div className="tl-nap" key={i}>
                <h3>{r.site.trim() || `Listing ${i + 1}`}</h3>
                <Checks
                  items={r.checks.map(({ k, state }) => ({
                    state: state === "same" ? "good" : state === "style" ? "warn" : "bad",
                    text:
                      state === "same"
                        ? `${label[k]} matches.`
                        : state === "style"
                          ? `${label[k]} is the same, only written differently. Nice to tidy up, not urgent.`
                          : state === "missing"
                            ? `${label[k]} is missing. Use: ${main[k].trim()}`
                            : `${label[k]} is different. Change it to: ${main[k].trim()}`,
                  }))}
                />
              </div>
            ))}
          </>
        ) : (
          <p className="tl-empty">Add your correct details and at least one listing.</p>
        )
      }
    >
      {list.map((l, i) => (
        <fieldset className="tl-group" key={i}>
          <legend>{i === 0 ? "Correct details" : `Listing ${i}`}</legend>
          {i > 0 && (
            <Field
              label="Where is it?"
              value={l.site}
              onChange={(e) => set(i, "site", e.target.value)}
              placeholder="Yelp, Facebook, Bing"
            />
          )}
          <Field label="Business name" value={l.name} onChange={(e) => set(i, "name", e.target.value)} />
          <Field label="Address" value={l.address} onChange={(e) => set(i, "address", e.target.value)} />
          <Field label="Phone" type="tel" value={l.phone} onChange={(e) => set(i, "phone", e.target.value)} />
          {i > 1 && (
            <button type="button" className="tl-link" onClick={() => setList((all) => all.filter((_, n) => n !== i))}>
              Remove listing {i}
            </button>
          )}
        </fieldset>
      ))}
      {list.length < 9 && (
        <button
          type="button"
          className="btn btn-ghost btn-sm tl-self"
          onClick={() => setList((all) => [...all, BLANK])}
        >
          + Add a listing
        </button>
      )}
    </ToolBox>
  );
}

const PLACES: readonly (readonly [string, string])[] = [
  ["website", "Google profile: website button"],
  ["appointment", "Google profile: booking link"],
  ["post", "Google profile: post"],
  ["menu", "Google profile: menu or services link"],
  ["qr", "Printed QR code"],
  ["email", "Email"],
  ["social", "Social media"],
];
const TAGS: Record<string, { source: string; medium: string; campaign: string }> = {
  website: { source: "google", medium: "organic", campaign: "gbp-website" },
  appointment: { source: "google", medium: "organic", campaign: "gbp-booking" },
  post: { source: "google", medium: "organic", campaign: "gbp-post" },
  menu: { source: "google", medium: "organic", campaign: "gbp-menu" },
  qr: { source: "qr-code", medium: "offline", campaign: "print" },
  email: { source: "newsletter", medium: "email", campaign: "monthly-email" },
  social: { source: "facebook", medium: "social", campaign: "profile-link" },
};

export function UtmBuilder() {
  const start = { url: "https://www.example.com/", place: "website", ...TAGS.website, content: "" };
  const { f, bind, set, clear } = useExample(start, { ...start, url: "" });
  const tidy = (s: string) => s.trim().toLowerCase().replace(/\s+/g, "-");
  const url = parseUrl(f.url);
  if (url)
    for (const k of ["source", "medium", "campaign", "content"] as const) {
      if (tidy(f[k])) url.searchParams.set(`utm_${k}`, tidy(f[k]));
      else url.searchParams.delete(`utm_${k}`);
    }
  const missing = !tidy(f.source) || !tidy(f.medium) || !tidy(f.campaign);
  return (
    <ToolBox
      onClear={clear}
      result={
        <>
          <Output label="Tagged link" text={url ? url.href : ""} empty="Add a full web address." />
          {url && (
            <Checks
              items={[
                missing
                  ? { state: "warn", text: "Fill in source, medium and campaign so the report makes sense." }
                  : { state: "good", text: "Source, medium and campaign are set." },
                url.protocol === "https:"
                  ? { state: "good", text: "The link is secure (https)." }
                  : { state: "warn", text: "This link starts with http. Use https if your site supports it." },
              ]}
            />
          )}
          <Note>
            In Google Analytics, open Reports, then Acquisition, then Traffic acquisition, and choose “Session campaign”
            to see these visits.
          </Note>
        </>
      }
    >
      <Field
        label="Page address"
        {...bind("url")}
        placeholder="https://www.yourwebsite.com/"
        error={f.url.trim() !== "" && !url && "This is not a full web address."}
      />
      <Field
        label="Where will you use the link?"
        value={f.place}
        options={PLACES}
        onChange={(e) => {
          const tags = TAGS[e.target.value];
          set("place", e.target.value);
          set("source", tags.source);
          set("medium", tags.medium);
          set("campaign", tags.campaign);
        }}
      />
      <More title="Change the tags">
        <Row>
          <Field label="Source" {...bind("source")} hint="Who sends the visitor" />
          <Field label="Medium" {...bind("medium")} hint="The type of link" />
        </Row>
        <Row>
          <Field label="Campaign" {...bind("campaign")} hint="Your name for it" />
          <Field label="Content (optional)" {...bind("content")} hint="To tell two links apart" />
        </Row>
      </More>
    </ToolBox>
  );
}
