"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState } from "react";
import { ALL_SERVICES, SERVICE_GROUPS } from "@/lib/services";
import { EMAIL, LOGO, SITE_NAME } from "@/lib/site";
import { TOOLS, TOOLS_PATH } from "@/lib/tools";
import { Icon } from "./Icon";

const CASES = { href: "/case-studies", label: "Case Studies" };
/** Shown after Resources. */
const LAST = [
  { href: "/about", label: "About" },
  { href: "/contact", label: "Contact" },
];

const RESOURCES = [
  { href: TOOLS_PATH, label: "Free Tools", text: `${TOOLS.length} free tools for local SEO` },
  { href: "/blog", label: "Blog", text: "Plain guides to local SEO" },
];

function Caret() {
  return (
    <svg className="car" viewBox="0 0 10 10" aria-hidden="true">
      <path d="M1.5 3.5 5 7l3.5-3.5" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
    </svg>
  );
}

export function Header() {
  const pathname = usePathname();
  const [open, setOpen] = useState(false);

  // Close the mobile menu on navigation.
  useEffect(() => setOpen(false), [pathname]);

  useEffect(() => {
    document.body.classList.toggle("menu-open", open);
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    addEventListener("keydown", onKey);
    return () => removeEventListener("keydown", onKey);
  }, [open]);

  const page = (on: boolean) => (on ? ("page" as const) : undefined);
  const isCurrent = (href: string) => pathname === href || pathname.startsWith(`${href}/`);
  const onResources = isCurrent(TOOLS_PATH) || isCurrent("/blog");
  const onServices = pathname === "/seo-services" || ALL_SERVICES.some((s) => pathname === s.href);

  return (
    <>
      <header className="hdr" id="hdr">
        <div className="topbar">
          <div className="wrap">
            <Link href="/?book">
              <Icon name="call" />
              <span>
                <b>Free strategy call</b> for local businesses
              </span>
            </Link>
            <span>
              <Icon name="globe" />
              Working in your time zone
            </span>
            <span>
              <Icon name="clock" />
              <b>Replies within 24 hours</b>
            </span>
          </div>
        </div>
        <div className="wrap nav">
          <Link className="logo" href="/" aria-label={`${SITE_NAME}, home`}>
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img className="logo-img" src={LOGO} alt="" width={40} height={40} />
            <span>{SITE_NAME}</span>
          </Link>
          <nav aria-label="Main">
            <ul className="links">
              <li>
                <Link href="/" aria-current={page(pathname === "/")}>
                  Home
                </Link>
              </li>
              <li>
                <Link href="/seo-services" aria-current={page(onServices)} aria-haspopup="true">
                  Services
                  <Caret />
                </Link>
                <div className="dd mega">
                  <div className="mega-box">
                    <div className="mega-cols">
                      {[false, true].map((specialist) => (
                        <div className="mega-column" key={String(specialist)}>
                          {SERVICE_GROUPS.filter((group) => (group.title === "SEO by specialization") === specialist).map((group) => (
                            <div key={group.title}>
                              <p className="mega-title">{group.title}</p>
                              <ul>
                                {group.items.map((service) => (
                                  <li key={service.href}>
                                    <Link href={service.href}>
                                      {service.name}
                                      <small>{service.blurb}</small>
                                    </Link>
                                  </li>
                                ))}
                              </ul>
                            </div>
                          ))}
                        </div>
                      ))}
                    </div>
                    <div className="all">
                      <Link href="/seo-services">All services →</Link>
                    </div>
                  </div>
                </div>
              </li>
              <li>
                <Link href={CASES.href} aria-current={page(isCurrent(CASES.href))}>
                  {CASES.label}
                </Link>
              </li>
              <li>
                <Link href={TOOLS_PATH} aria-current={page(onResources)} aria-haspopup="true">
                  Resources
                  <Caret />
                </Link>
                <div className="dd">
                  <ul>
                    {RESOURCES.map((r) => (
                      <li key={r.href}>
                        <Link href={r.href} aria-current={page(isCurrent(r.href))}>
                          {r.label}
                          <small>{r.text}</small>
                        </Link>
                      </li>
                    ))}
                  </ul>
                </div>
              </li>
              {LAST.map((l) => (
                <li key={l.href}>
                  <Link href={l.href} aria-current={page(isCurrent(l.href))}>
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>
          <div className="nav-cta">
            <a className="hdr-mail" href={`mailto:${EMAIL}`}>
              <i>
                <Icon name="mail" />
              </i>
              <span>
                <small>Questions? Email me</small>
                {EMAIL}
              </span>
            </a>
            <Link className="btn btn-accent btn-sm" href="/?book">
              Book a Free Call
            </Link>
            <button
              className="menu-btn"
              aria-label={open ? "Close menu" : "Open menu"}
              aria-expanded={open}
              aria-controls="mnav"
              onClick={() => setOpen((o) => !o)}
            >
              <span></span>
              <span></span>
            </button>
          </div>
        </div>
      </header>
      <nav
        className="mnav"
        id="mnav"
        aria-label="Mobile"
        onClick={(e) => (e.target as HTMLElement).closest("a") && setOpen(false)}
      >
        <Link href="/">Home</Link>
        <details>
          <summary>Services</summary>
          <ul>
            {ALL_SERVICES.map((s) => (
              <li key={s.href}>
                <Link href={s.href}>{s.name}</Link>
              </li>
            ))}
            <li>
              <Link href="/seo-services">All services</Link>
            </li>
          </ul>
        </details>
        <Link href={CASES.href}>{CASES.label}</Link>
        <details>
          <summary>Resources</summary>
          <ul>
            {RESOURCES.map((r) => (
              <li key={r.href}>
                <Link href={r.href}>{r.label}</Link>
              </li>
            ))}
          </ul>
        </details>
        {LAST.map((l) => (
          <Link key={l.href} href={l.href}>
            {l.label}
          </Link>
        ))}
        <Link className="btn btn-dark" href="/?book">
          Book a Call →
        </Link>
      </nav>
    </>
  );
}
