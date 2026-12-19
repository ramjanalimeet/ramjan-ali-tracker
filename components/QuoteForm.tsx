"use client";

import { useState } from "react";

/** What a visitor can ask for. No prices: every quote is sent after a free review of the business. */
export const QUOTE_SERVICES = [
  { id: "local-seo", label: "Local SEO", hint: "Google Maps, Business Profile, service and area pages" },
  { id: "ai-visibility", label: "GEO & AI Visibility", hint: "Get recommended by ChatGPT, Gemini and AI Overviews" },
  { id: "website-design", label: "Website design", hint: "A fast, SEO-ready site built for calls and bookings" },
  { id: "seo-audit", label: "SEO audit", hint: "A full review with a prioritized fix list" },
  { id: "not-sure", label: "Not sure yet", hint: "Tell me your goal and I'll recommend the right plan" },
] as const;

export type QuoteServiceId = (typeof QUOTE_SERVICES)[number]["id"];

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
    <form className="hire-body" onSubmit={submit}>
      <fieldset>
        <legend>
          What do you need? <span className="hire-opt">choose any</span>
        </legend>
        <div className="hire-plans">
          {QUOTE_SERVICES.map((s) => {
            const on = services.includes(s.id);
            return (
              <label className={`hire-plan${on ? " on" : ""}`} key={s.id}>
                <input type="checkbox" name="services" value={s.id} checked={on} onChange={() => toggle(s.id)} />
                <span className="hire-radio" aria-hidden="true" />
                <span className="hire-plan-main">
                  <span className="hire-plan-top">
                    <b>{s.label}</b>
                  </span>
                  <span className="hire-includes">{s.hint}</span>
                </span>
              </label>
            );
          })}
        </div>
      </fieldset>
      <div className="hire-grid">
        <label>
          Your name
          <input required autoComplete="name" value={f.name} onChange={set("name")} />
        </label>
        <label>
          Email
          <input required type="email" autoComplete="email" value={f.email} onChange={set("email")} />
        </label>
        <label>
          Phone
          <input type="tel" autoComplete="tel" value={f.phone} onChange={set("phone")} placeholder="Optional" />
        </label>
        <label>
          Business name
          <input autoComplete="organization" value={f.business} onChange={set("business")} />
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
      <label>
        About your business and goals
        <textarea
          rows={4}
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
