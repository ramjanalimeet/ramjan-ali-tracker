"use client";

import Link from "next/link";
import Script from "next/script";
import { useEffect, useRef, useState } from "react";

const GTM_ID = "GTM-NX44JFVJ";
const KEY = "cookie-consent";
/** Ask again after 12 months (stated in the Cookie Policy). */
const MAX_AGE = 365 * 24 * 60 * 60 * 1000;

type Choice = "granted" | "denied";

function readChoice(): Choice | null {
  try {
    const saved = JSON.parse(localStorage.getItem(KEY) ?? "null");
    const valid = saved?.choice === "granted" || saved?.choice === "denied";
    return valid && Date.now() - saved.at < MAX_AGE ? saved.choice : null;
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
 * Cookie banner and Google Tag Manager. GTM is requested only after the visitor accepts.
 * Any [data-cookie-settings] button (footer, Cookie Policy) opens the banner again.
 * Rendered by SiteChrome, so the private /admin dashboard is not tracked.
 */
export function CookieConsent() {
  const [choice, setChoice] = useState<Choice | null>(null);
  const [open, setOpen] = useState(false);
  const banner = useRef<HTMLElement>(null);
  const opener = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const saved = readChoice();
    setChoice(saved);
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
      localStorage.setItem(KEY, JSON.stringify({ choice: next, at: Date.now() }));
    } catch {
      /* storage blocked: the choice lasts for this page view */
    }
    // Scripts that already ran cannot be unloaded, so withdrawing consent reloads the page without them.
    if (choice === "granted" && next === "denied") {
      clearGoogleCookies();
      location.reload();
      return;
    }
    setChoice(next);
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
            They show me which pages people find useful. Nothing loads unless you accept.{" "}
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
      {choice === "granted" && (
        <>
          {/* Visitors agree to analytics only, so Google's advertising storage stays off. */}
          <Script id="gtm-init">
            {`window.dataLayer = window.dataLayer || [];
function gtag(){dataLayer.push(arguments);}
gtag('consent', 'default', {analytics_storage: 'granted', ad_storage: 'denied', ad_user_data: 'denied', ad_personalization: 'denied'});
gtag('js', new Date());`}
          </Script>
          <Script id="gtm-src" src={`https://www.googletagmanager.com/gtm.js?id=${GTM_ID}`} />
        </>
      )}
    </>
  );
}
