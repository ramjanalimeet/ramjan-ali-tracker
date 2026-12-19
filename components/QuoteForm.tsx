"use client";

import { useState } from "react";

/** What a visitor can ask for. No prices: every quote is sent after a free review of the business. */
export const QUOTE_SERVICES = [
  { id: "local-seo", label: "Local SEO", hint: "Google Maps rankings" },
  { id: "ai-visibility", label: "GEO & AI Visibility", hint: "ChatGPT, Gemini, AI Overviews" },
  { id: "website-design", label: "Website design", hint: "Fast, SEO-ready, built for calls" },
  { id: "seo-audit", label: "SEO audit", hint: "A prioritized fix list" },
  { id: "not-sure", label: "Not sure yet", hint: "I'll recommend the right plan" },
] as const;

export type QuoteServiceId = (typeof QUOTE_SERVICES)[number]["id"];

/** Small line icons for the service tiles (24px grid, stroked with currentColor). */
const ICONS: Record<QuoteServiceId, React.ReactNode> = {
  "local-seo": <path d="M12 21s-6.5-5.6-6.5-11a6.5 6.5 0 0 1 13 0c0 5.4-6.5 11-6.5 11Zm0-8.5a2.5 2.5 0 1 0 0-5 2.5 2.5 0 0 0 0 5Z" />,
  "ai-visibility": <path d="M12 3.5 13.9 9l5.6 1.9-5.6 1.9L12 18.5l-1.9-5.7-5.6-1.9L10.1 9 12 3.5ZM18.5 16l.8 2.2 2.2.8-2.2.8-.8 2.2-.8-2.2-2.2-.8 2.2-.8.8-2.2Z" />,
  "website-design": <path d="M3.5 5.5h17v11h-17zM8.5 20h7M12 16.5V20M3.5 9h17" />,
  "seo-audit": <path d="M10.5 17.5a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM15.5 15.5l5 5M7.5 10.5l2 2 3.5-4" />,
  "not-sure": <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM9.5 9.3a2.6 2.6 0 0 1 5 .9c0 1.8-2.5 2.2-2.5 3.8M12 17h.01" />,
};

type Status = "idle" | "sending" | "done" | "error";

/**
 * The lead form behind every "Hire me" and "Get a quote" button. Pricing is not
 * published, so this form is how visitors get one. Submissions go to /api/lead and
 * land in the /admin Inbox, with an email notification.
 */
export function QuoteForm({
  formName = "Quote request",
  initialService,
  onBook,
}: {
  /** Shown as the subject in the /admin Inbox. */
  formName?: string;
  initialService?: QuoteServiceId;
  /** Called when the visitor clicks "Book a free call" after sending, e.g. to close a popup. */
  onBook?: () => void;
}) {
  const [services, setServices] = useState<string[]>(initialService ? [initialService] : []);
  const [f, setF] = useState({ name: "", email: "", phone: "", business: "", website: "", location: "", message: "" });
  const [gotcha, setGotcha] = useState("");
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");

  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
    setF({ ...f, [k]: e.target.value });
  const toggle = (id: string) => setServices((s) => (s.includes(id) ? s.filter((x) => x !== id) : [...s, id]));

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          _form: formName,
          _gotcha: gotcha,
          name: f.name,
          email: f.email,
          phone: f.phone,
          business: f.business,
          website: f.website,
          location: f.location,
          services: QUOTE_SERVICES.filter((s) => services.includes(s.id)).map((s) => s.label).join(", "),
          message: f.message,
          page: location.pathname,
        }),
      });
      const result = await res.json().catch(() => null);
      if (!res.ok || result?.ok !== true) throw new Error(result?.error || "Your request could not be confirmed");
      setStatus("done");
    } catch (err) {
      setStatus("error");
      setError(`${(err as Error).message}. Please try again, or email me directly.`);
    }
  };

  if (status === "done") {
    return (
      <div className="hire-done">
        <div className="hire-check" aria-hidden="true">
          ✓
        </div>
        <h2>Thanks, {f.name.split(" ")[0] || "there"}!</h2>
        <p>
          Your details are with me. I&apos;ll review your business and reply to {f.email} with a quote within 24 hours.
          Want to talk sooner? Pick a time for a free call.
        </p>
        <div className="hire-row">
          <a className="btn btn-dark" href="/?book" onClick={onBook}>
            Book a free call <span className="arr">→</span>
          </a>
        </div>
      </div>
    );
  }

  return (
    <form className="hire-body qf" onSubmit={submit}>
      <fieldset>
        <legend className="qf-legend">
          <span className="qf-num" aria-hidden="true">1</span> Your details
        </legend>
        <div className="hire-grid">
          <label>
            Your name
            <input required autoComplete="name" value={f.name} onChange={set("name")} placeholder="Jane Smith" />
          </label>
          <label>
            Email
            <input required type="email" autoComplete="email" value={f.email} onChange={set("email")} placeholder="you@business.com" />
          </label>
          <label>
            <span>
              Phone <span className="qf-opt">optional</span>
            </span>
            <input type="tel" autoComplete="tel" value={f.phone} onChange={set("phone")} placeholder="+1 555 123 4567" />
          </label>
          <label>
            Business name
            <input autoComplete="organization" value={f.business} onChange={set("business")} placeholder="Smith Plumbing" />
          </label>
          <label>
            Website
            <input autoComplete="url" value={f.website} onChange={set("website")} placeholder="yourbusiness.com" />
          </label>
          <label>
            City or service area
            <input value={f.location} onChange={set("location")} placeholder="e.g. Austin, TX" />
          </label>
        </div>
      </fieldset>
      <fieldset>
        <legend className="qf-legend">
          <span className="qf-num" aria-hidden="true">2</span> What do you need? <span className="qf-opt">choose any</span>
        </legend>
        <div className="qf-svcs">
          {QUOTE_SERVICES.map((s) => {
            const on = services.includes(s.id);
            return (
              <label className={`qf-svc${on ? " on" : ""}`} key={s.id}>
                <input type="checkbox" name="services" value={s.id} checked={on} onChange={() => toggle(s.id)} />
                <svg className="qf-ic" viewBox="0 0 24 24" aria-hidden="true">
                  {ICONS[s.id]}
                </svg>
                <span className="qf-svc-txt">
                  <b>{s.label}</b>
                  <small>{s.hint}</small>
                </span>
                <span className="qf-tick" aria-hidden="true" />
              </label>
            );
          })}
        </div>
      </fieldset>
      <label>
        <span>
          About your business and goals <span className="qf-opt">optional</span>
        </span>
        <textarea
          rows={3}
          value={f.message}
          onChange={set("message")}
          placeholder="Your trade, how many locations, what you want more of…"
        />
      </label>
      {/* Honeypot: hidden from people, filled in by bots. */}
      <input
        type="text"
        name="_gotcha"
        tabIndex={-1}
        autoComplete="off"
        aria-hidden="true"
        value={gotcha}
        onChange={(e) => setGotcha(e.target.value)}
        style={{ position: "absolute", left: "-9999px", width: 1, height: 1, opacity: 0 }}
      />
      {status === "error" && <p className="hire-err" role="alert">{error}</p>}
      <p className="hire-trust">
        <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
          <path d="M12 3 5 6v5c0 4.5 3 8.3 7 9.5 4-1.2 7-5 7-9.5V6z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
        </svg>
        Free review, custom quote within 24 hours, no obligation. Your details stay private.
      </p>
      <div className="hire-foot">
        <button className={`hire-send${status === "sending" ? " busy" : ""}`} disabled={status === "sending"}>
          <span className="hire-send-txt">{status === "sending" ? "Sending…" : "Get my free quote"}</span>
          <span className="hire-send-ic" aria-hidden="true">
            {status === "sending" ? (
              <i className="hire-spin" />
            ) : (
              <svg viewBox="0 0 24 24" width="20" height="20">
                <path d="M5 12h14M13 6l6 6-6 6" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" />
              </svg>
            )}
          </span>
        </button>
      </div>
    </form>
  );
}
