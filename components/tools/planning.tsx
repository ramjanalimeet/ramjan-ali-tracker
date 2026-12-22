"use client";

import { useState } from "react";
import { CopyButton, Field, Note, Row, Stats, ToolBox, csv, download, lines, num, useExample } from "./ui";

const PATTERNS: { id: string; name: string; make: (service: string, town: string) => string }[] = [
  { id: "town", name: "service + town", make: (s, t) => `${s} ${t}` },
  { id: "in", name: "service in town", make: (s, t) => `${s} in ${t}` },
  { id: "near", name: "service near me", make: (s) => `${s} near me` },
  { id: "best", name: "best service in town", make: (s, t) => `best ${s} in ${t}` },
  { id: "emergency", name: "emergency service town", make: (s, t) => `emergency ${s} ${t}` },
  { id: "cost", name: "service cost in town", make: (s, t) => `${s} cost in ${t}` },
  { id: "company", name: "service company town", make: (s, t) => `${s} company ${t}` },
  { id: "reviews", name: "service town reviews", make: (s, t) => `${s} ${t} reviews` },
];
const MAX = 2000;

export function KeywordGenerator() {
  const { f, bind, clear } = useExample({ services: "drain cleaning\nwater heater repair\nleak repair", towns: "Springfield\nChatham" });
  const [on, setOn] = useState(["town", "in", "near", "cost"]);
  const services = lines(f.services);
  const towns = lines(f.towns);
  const list = [
    ...new Set(
      services.flatMap((s) =>
        PATTERNS.filter((p) => on.includes(p.id)).flatMap((p) =>
          p.id === "near" ? [p.make(s, "")] : towns.map((t) => p.make(s, t)),
        ),
      ).map((k) => k.toLowerCase()),
    ),
  ];
  const keywords = list.slice(0, MAX);
  return (
    <ToolBox
      onClear={clear}
      resultTitle="Your keyword list"
      result={
        keywords.length ? (
          <>
            <Stats
              items={[
                { label: "Keywords", value: keywords.length.toLocaleString("en"), main: true },
                { label: "Services", value: String(services.length) },
                { label: "Towns", value: String(towns.length) },
              ]}
            />
            <div className="tl-actions">
              <CopyButton text={keywords.join("\n")} label="Copy all" />
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() => download("local-keywords.csv", `\ufeff${csv([["Keyword"], ...keywords.map((k) => [k])])}`, "text/csv")}
              >
                Download CSV
              </button>
            </div>
            <ul className="tl-list" tabIndex={0} aria-label="Keywords">
              {keywords.map((k) => (
                <li key={k}>{k}</li>
              ))}
            </ul>
            {list.length > MAX && <Note>Showing the first {MAX.toLocaleString("en")}. Use fewer towns or patterns for a list you can work with.</Note>}
            <Note>These are ideas without search volume. Check them in Google Keyword Planner or Search Console before you build pages.</Note>
          </>
        ) : (
          <p className="tl-empty">Add at least one service and one town.</p>
        )
      }
    >
      <Row>
        <Field label="Services" rows={7} {...bind("services")} hint="One per line" />
        <Field label="Towns or areas" rows={7} {...bind("towns")} hint="Only places you really serve" />
      </Row>
      <fieldset className="tl-ticks tl-ticks-2">
        <legend>Patterns</legend>
        {PATTERNS.map((p) => (
          <label key={p.id}>
            <input type="checkbox" checked={on.includes(p.id)} onChange={() => setOn((l) => (l.includes(p.id) ? l.filter((x) => x !== p.id) : [...l, p.id]))} />
            <span>{p.name}</span>
          </label>
        ))}
      </fieldset>
    </ToolBox>
  );
}

function questions(trade: string, service: string, town: string, name: string, rival: string) {
  return [
    {
      title: "Would AI recommend you?",
      items: [
        `Can you recommend a good ${trade} in ${town}?`,
        `Who are the best-reviewed ${trade} businesses in ${town}, and why?`,
        `I need ${service} in ${town} this week. Who should I call?`,
        `Which ${trade} in ${town} has the most experience with ${service}?`,
      ],
    },
    {
      title: "How do customers compare?",
      items: [
        `What should I check before I hire a ${trade} in ${town}?`,
        `How much does ${service} usually cost in ${town}?`,
        ...(name && rival ? [`Compare ${name} and ${rival} in ${town}. Which one would you choose for ${service}?`] : []),
      ],
    },
    ...(name
      ? [
          {
            title: "What does AI know about you?",
            items: [
              `What do you know about ${name} in ${town}?`,
              `Does ${name} in ${town} offer ${service}?`,
              `What do customers say about ${name} in ${town}?`,
              `What are the opening hours and phone number of ${name} in ${town}?`,
            ],
          },
        ]
      : []),
  ];
}

export function AiQuestions() {
  const { f, bind, clear } = useExample({ trade: "plumber", service: "water heater repair", town: "Springfield, Illinois", name: "Green Valley Plumbing", rival: "" });
  const t = (k: keyof typeof f) => f[k].trim();
  const ready = t("trade") && t("service") && t("town");
  const groups = ready ? questions(t("trade"), t("service"), t("town"), t("name"), t("rival")) : [];
  const all = groups.flatMap((g) => g.items);
  return (
    <ToolBox
      onClear={clear}
      resultTitle="Questions to ask"
      result={
        ready ? (
          <>
            <div className="tl-actions">
              <CopyButton text={all.join("\n")} label={`Copy all ${all.length}`} />
              <button
                type="button"
                className="btn btn-ghost btn-sm"
                onClick={() =>
                  download(
                    "ai-visibility-check.csv",
                    `\ufeff${csv([["Question", "Date", "AI tool", "Named? (yes/no)", "Is it correct?", "Who else was named", "Sources shown"], ...all.map((q) => [q, "", "", "", "", "", ""])])}`,
                    "text/csv",
                  )
                }
              >
                Download tracking sheet
              </button>
            </div>
            {groups.map((g) => (
              <div className="tl-questions" key={g.title}>
                <h3>{g.title}</h3>
                <ul>
                  {g.items.map((q) => (
                    <li key={q}>{q}</li>
                  ))}
                </ul>
              </div>
            ))}
            <Note>Ask each question in a new chat. Answers change from day to day, so repeat the same list every month.</Note>
          </>
        ) : (
          <p className="tl-empty">Add your trade, a service and a town.</p>
        )
      }
    >
      <Row>
        <Field label="Your trade" {...bind("trade")} placeholder="plumber, dentist, roofer" />
        <Field label="Main service" {...bind("service")} />
      </Row>
      <Field label="Town and state or country" {...bind("town")} />
      <Field label="Business name (optional)" {...bind("name")} />
      <Field label="A competitor (optional)" {...bind("rival")} />
    </ToolBox>
  );
}

const CURRENCIES = ["USD", "GBP", "EUR", "CAD", "AUD", "NZD"] as const;

export function RoiCalculator() {
  const { f, bind, clear } = useExample({ currency: "USD", cost: "1000", calls: "20", close: "40", value: "450", margin: "50" }, { currency: "USD" });
  const [cost, calls, close, value, margin] = (["cost", "calls", "close", "value", "margin"] as const).map((k) => num(f[k]));
  const tooHigh = (n: number | null) => n !== null && n > 100 && "Use 0 to 100.";
  const ready = cost && calls !== null && close !== null && value !== null && margin !== null && close <= 100 && margin <= 100;
  const money = (n: number) => new Intl.NumberFormat("en", { style: "currency", currency: f.currency, maximumFractionDigits: 0 }).format(n);
  const result = () => {
    if (!ready) return null;
    const jobs = (calls * close) / 100;
    const revenue = jobs * value;
    const profit = (revenue * margin) / 100;
    const perCall = (((close / 100) * value) * margin) / 100;
    return { jobs, revenue, profit, left: profit - cost, roi: ((profit - cost) / cost) * 100, even: perCall ? Math.ceil(cost / perCall - 1e-9) : null };
  };
  const r = result();
  return (
    <ToolBox
      onClear={clear}
      resultTitle="Your numbers per month"
      result={
        r ? (
          <>
            <Stats
              items={[
                { label: "Left after SEO cost", value: money(r.left), main: true },
                { label: "Return on the cost", value: `${Math.round(r.roi).toLocaleString("en")}%` },
                { label: "Extra jobs", value: r.jobs.toLocaleString("en", { maximumFractionDigits: 1 }) },
                { label: "Extra sales", value: money(r.revenue) },
                { label: "Profit before SEO cost", value: money(r.profit) },
                { label: "Calls to break even", value: r.even === null ? "Not reachable" : r.even.toLocaleString("en") },
              ]}
            />
            <Note>
              {r.left >= 0
                ? "With these numbers the work pays for itself. Repeat customers and referrals would come on top."
                : "With these numbers the work does not pay for itself yet. Look at the break-even line, or at your price and closing rate."}
            </Note>
            <Note>This is only arithmetic with your own numbers. It is not a promise, and new SEO work usually needs months before calls grow.</Note>
          </>
        ) : (
          <p className="tl-empty">Fill in every field to see the result.</p>
        )
      }
    >
      <Row>
        <Field label="Currency" {...bind("currency")} options={CURRENCIES} />
        <Field label="SEO cost per month" type="number" min={0} {...bind("cost")} />
      </Row>
      <Row>
        <Field label="Extra calls per month" type="number" min={0} {...bind("calls")} hint="Your own guess or goal" />
        <Field label="Calls that become jobs (%)" type="number" min={0} max={100} {...bind("close")} error={tooHigh(close)} />
      </Row>
      <Row>
        <Field label="Average job value" type="number" min={0} {...bind("value")} />
        <Field label="Profit per job (%)" type="number" min={0} max={100} {...bind("margin")} error={tooHigh(margin)} hint="After labour and materials" />
      </Row>
    </ToolBox>
  );
}
