"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { CONSENT_KEY, CONSENT_MAX_AGE } from "@/lib/consent";

type Choice = "granted" | "denied";
type Gtag = (command: "consent", action: "update", settings: { analytics_storage: Choice }) => void;

function readChoice(): Choice | null {
  try {
    const saved = JSON.parse(localStorage.getItem(CONSENT_KEY) ?? "null");
    const valid = saved?.choice === "granted" || saved?.choice === "denied";
    return valid && Date.now() - saved.at < CONSENT_MAX_AGE ? saved.choice : null;
  } catch {
    return null;
  }
}

/** Remove Google measurement cookies, on this host and on every parent domain they may be set for. */
function clearGoogleCookies() {
  const parts = location.hostname.split(".");
  const domains = ["", ...parts.map((_, i) => `; domain=.${parts.slice(i).join(".")}`)];
  for (const cookie of document.cookie.split("; ")) {
    const name = cookie.split("=")[0];
    if (!/^(_ga|_gid|_gat|_gcl)/.test(name)) continue;
    for (const domain of domains) document.cookie = `${name}=; max-age=0; path=/${domain}`;
  }
}

/**
 * Cookie banner. GoogleTag starts with analytics cookies off; the choice made here turns them on or off.
 * Any [data-cookie-settings] button (footer, Cookie Policy) opens the banner again.
 */
export function CookieConsent() {
  const [open, setOpen] = useState(false);
  const banner = useRef<HTMLElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const saved = readChoice();
    setOpen(!saved);
    if (saved === "denied") clearGoogleCookies();

    const onClick = (e: MouseEvent) => {
      const button = (e.target as Element | null)?.closest?.<HTMLElement>("[data-cookie-settings]");
      if (!button) return;
      opener.current = button;
      setOpen(true);
      requestAnimationFrame(() => banner.current?.focus());
    };
    document.addEventListener("click", onClick);
    return () => document.removeEventListener("click", onClick);
  }, []);

  const choose = (next: Choice) => {
    try {
      localStorage.setItem(CONSENT_KEY, JSON.stringify({ choice: next, at: Date.now() }));
    } catch {
      /* storage blocked: the choice lasts for this page view */
    }
    (window as Window & { gtag?: Gtag }).gtag?.("consent", "update", { analytics_storage: next });
    if (next === "denied") clearGoogleCookies();
    setOpen(false);
    opener.current?.focus();
    opener.current = null;
  };

  return (
    <>
      {open && (
        <section className="consent" ref={banner} tabIndex={-1} aria-label="Cookie consent">
          <p>
            <b>Can I use analytics cookies?</b>
            They show me which pages people find useful. Without them, Google only gets basic, cookie-free visit data.{" "}
            <Link href="/cookie-policy">Cookie Policy</Link>
          </p>
          <div className="consent-actions">
            <button type="button" className="btn btn-sm" onClick={() => choose("denied")}>
              Decline
            </button>
            <button type="button" className="btn btn-sm" onClick={() => choose("granted")}>
              Accept
            </button>
          </div>
        </section>
      )}
    </>
  );
}
