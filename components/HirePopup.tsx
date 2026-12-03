"use client";

import { useEffect, useRef, useState } from "react";
import { PLANS, usd } from "@/lib/pricing";
import { WEBSITE_DESIGN } from "@/lib/services";
import { AVATAR } from "@/lib/site";

/** What each plan covers, worded as on the pricing page's "At a glance". */
const INCLUDES: Record<string, string> = {
  Starter: "Local SEO",
  Growth: "Local SEO + GEO & AI Visibility (medium)",
  Pro: "Local SEO + GEO & AI Visibility (full)",
};

const PLAN_OPTIONS = [
  ...PLANS.map((p) => ({
    id: p.name,
    label: p.name,
    price: usd(p.price),
    per: "/month",
    includes: INCLUDES[p.name] ?? p.tagline,
    ticks: p.features.filter((f) => !/^Everything in/.test(f)).slice(0, 3),
    popular: !!p.popular,
  })),
  {
    id: "Custom",
    label: "Custom project",
    price: "Let’s talk",
    per: "",
    includes: "One-off work, more locations, or you’d like my advice first",
    ticks: [] as string[],
    popular: false,
  },
];

const DESIGN_OPTION = {
    id: WEBSITE_DESIGN.id,
    label: WEBSITE_DESIGN.name,
    price: usd(WEBSITE_DESIGN.price),
    per: "one-time",
    includes: "Custom code, WordPress, Shopify and more",
    ticks: [
      "SEO-friendly, mobile-ready website",
      "Conversion-focused design for calls, quotes or sales",
      "Service pages and a blog",
      "Custom dashboards scoped to your workflow",
    ],
    popular: false,
  };

type PlanOption = (typeof PLAN_OPTIONS)[number];

function PlanCard({ option, selected, type, name, onChange }: {
  option: PlanOption;
  selected: boolean;
  type: "radio" | "checkbox";
  name: string;
  onChange?: () => void;
}) {
  return (
    <label className={`hire-plan${selected ? " on" : ""}`}>
      <input type={type} name={name} value={option.id} checked={selected} onChange={onChange} readOnly={!onChange} />
      <span className="hire-radio" aria-hidden="true" />
      <span className="hire-plan-main">
        <span className="hire-plan-top">
          <b>{option.label}</b>
          {option.popular && <em>Most popular</em>}
        </span>
        <span className="hire-includes">{option.includes}</span>
        {selected && option.ticks.length > 0 && (
          <ul className="hire-ticks">
            {option.ticks.map((tick) => <li key={tick}>{tick}</li>)}
          </ul>
        )}
      </span>
      <span className="hire-price">
        {option.price}
        {option.per && <small>{option.per}</small>}
      </span>
    </label>
  );
}

function priceLabel(option: PlanOption) {
  if (!option.per) return option.label;
  const suffix = option.per.startsWith("/") ? option.per : ` ${option.per}`;
  return `${option.label} · ${option.price}${suffix}`;
}

type Status = "idle" | "sending" | "done" | "error";

/** "Hire Ramjan Ali" project form. Submissions go to /api/lead and show up in the /admin Inbox. */
export function HirePopup({
  onClose,
  initialPlan = "Growth",
  initialStep = 1,
}: {
  onClose: () => void;
  initialPlan?: string;
  initialStep?: 1 | 2;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const [step, setStep] = useState<1 | 2>(initialStep);
  const [plan, setPlan] = useState(initialPlan);
  const [addDesign, setAddDesign] = useState(false);
  const [addSeo, setAddSeo] = useState<string | null>(null);
  const designFirst = initialPlan === WEBSITE_DESIGN.id;
  const [f, setF] = useState({ name: "", email: "", phone: "", website: "", message: "" });
  const [status, setStatus] = useState<Status>("idle");
  const [error, setError] = useState("");
  const chosen = designFirst ? DESIGN_OPTION : PLAN_OPTIONS.find((p) => p.id === plan);
  const extra = designFirst ? PLAN_OPTIONS.find((p) => p.id === addSeo) : addDesign ? DESIGN_OPTION : undefined;

  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    document.body.classList.add("booking-open");
    return () => document.body.classList.remove("booking-open");
  }, []);

  const close = () => ref.current?.close();
  const set = (k: keyof typeof f) => (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => setF({ ...f, [k]: e.target.value });
  const planText = [chosen, extra].flatMap((option) => option ? [priceLabel(option)] : []).join(" + ");
  const services = [chosen, extra].flatMap((option) => {
    if (!option || option.id === "Custom") return [];
    return [option.id === WEBSITE_DESIGN.id ? WEBSITE_DESIGN.name : option.includes];
  }).join(", ");

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    setError("");
    try {
      const res = await fetch("/api/lead", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          _form: "Hire request",
          name: f.name,
          email: f.email,
          phone: f.phone,
          website: f.website,
          plan: planText,
          services,
          message: f.message,
          page: location.pathname,
        }),
      });
      const result = await res.json().catch(() => null);
      if (!res.ok || result?.ok !== true) throw new Error(result?.error || "Your request could not be confirmed");
      setStatus("done");
    } catch (err) {
      setStatus("error");
      setError(`${(err as Error).message}. Please try again or use Book Call to schedule a time.`);
    }
  };

  return (
    <dialog ref={ref} className="hire" aria-label="Hire Ramjan Ali" onClose={onClose} onClick={(e) => e.target === ref.current && close()}>
      <div className="hire-box">
        <header className="hire-head">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img src={AVATAR} alt="" width={44} height={44} />
          <div>
            <b>Hire Ramjan Ali</b>
            <span>
              <i aria-hidden="true" /> Usually replies within 24 hours
            </span>
          </div>
          <button type="button" className="hire-x" onClick={close} aria-label="Close">
            ×
          </button>
        </header>

        {status === "done" ? (
          <div className="hire-done">
            <div className="hire-check" aria-hidden="true">
              ✓
            </div>
            <h2>Thanks, {f.name.split(" ")[0] || "there"}!</h2>
            <p>Your project details are with me. I’ll reply to {f.email} within 24 hours. Want to talk sooner? Pick a time for a free call.</p>
            <div className="hire-row">
              <a className="btn btn-dark" href="/book-a-call" onClick={close}>
                Book a free call <span className="arr">→</span>
              </a>
              <button type="button" className="btn btn-ghost" onClick={close}>
                Close
              </button>
            </div>
          </div>
        ) : (
          <form className="hire-body" onSubmit={step === 1 ? (e) => (e.preventDefault(), setStep(2)) : submit}>
            <div className="hire-steps" aria-hidden="true">
              <span className="on" />
              <span className={step === 2 ? "on" : ""} />
            </div>

            {step === 1 ? (
              <>
                <fieldset>
                  <legend>{designFirst ? "Your project" : "Choose a plan"}</legend>
                  <div className="hire-plans">
                    {designFirst ? (
                      <PlanCard option={DESIGN_OPTION} selected type="radio" name="plan" />
                    ) : PLAN_OPTIONS.map((option) => (
                      <PlanCard key={option.id} option={option} selected={plan === option.id} type="radio" name="plan" onChange={() => setPlan(option.id)} />
                    ))}
                  </div>
                </fieldset>
                <fieldset>
                  <legend>Additional services <span className="hire-opt">{designFirst ? "choose one · optional" : "optional"}</span></legend>
                  <div className="hire-plans">
                    {designFirst ? PLAN_OPTIONS.filter((option) => option.id !== "Custom").map((option) => (
                      <PlanCard key={option.id} option={option} selected={addSeo === option.id} type="checkbox" name="seo-add-on"
                        onChange={() => setAddSeo((current) => current === option.id ? null : option.id)} />
                    )) : (
                      <PlanCard option={DESIGN_OPTION} selected={addDesign} type="checkbox" name="website-add-on"
                        onChange={() => setAddDesign((current) => !current)} />
                    )}
                  </div>
                </fieldset>
                <div className="hire-foot">
                  <span className="hire-hint">{planText}</span>
                  <button className="btn btn-dark" disabled={!plan}>
                    Continue <span className="arr">→</span>
                  </button>
                </div>
              </>
            ) : (
              <>
                <div className="hire-summary">
                  <span>
                    <b>{planText}</b>
                  </span>
                  <button type="button" onClick={() => setStep(1)}>
                    Change
                  </button>
                </div>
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
                    Website
                    <input autoComplete="url" value={f.website} onChange={set("website")} placeholder="yourbusiness.com" />
                  </label>
                </div>
                <label>
                  About your business and goals
                  <textarea rows={4} value={f.message} onChange={set("message")} placeholder="Trade, service area, what you want more of…" />
                </label>
                {status === "error" && <p className="hire-err">{error}</p>}
                <p className="hire-trust">
                  <svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true">
                    <path d="M12 3 5 6v5c0 4.5 3 8.3 7 9.5 4-1.2 7-5 7-9.5V6z" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinejoin="round" />
                  </svg>
                  Your details stay private. I reply personally within 24 hours.
                </p>
                <div className="hire-foot">
                  <button type="button" className="hire-back" onClick={() => setStep(1)} aria-label="Back to plans">
                    <span aria-hidden="true">←</span>
                  </button>
                  <button className={`hire-send${status === "sending" ? " busy" : ""}`} disabled={status === "sending"}>
                    <span className="hire-send-txt">{status === "sending" ? "Sending…" : "Send project details"}</span>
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
              </>
            )}
          </form>
        )}
      </div>
    </dialog>
  );
}
