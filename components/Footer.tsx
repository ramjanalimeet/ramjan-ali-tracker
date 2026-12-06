import Link from "next/link";
import { ALL_INDUSTRIES } from "@/lib/industries";
import { LEGAL_PAGES } from "@/lib/legal";
import { AVATAR, EMAIL, SITE_NAME, SOCIAL } from "@/lib/site";
import { ALL_SERVICES } from "@/lib/services";
import { SocialIcon } from "./SocialIcon";

export function Footer() {
  return (
    <footer className="ftr">
      <div className="wrap">
        <div className="fgrid">
          <div className="fbrand">
            <Link className="logo" href="/" aria-label={`${SITE_NAME}, home`}>
              <span className="logo-img">
                {/* eslint-disable-next-line @next/next/no-img-element */}
                <img src={AVATAR} alt="" width={52} height={52} loading="lazy" />
              </span>
              <span className="logo-text">
                <b>{SITE_NAME}</b>
                <small>Local SEO &amp; AI Visibility Specialist</small>
              </span>
            </Link>
            <p>
              I help local businesses get found on Google, Maps and in AI search. Based in Dhaka, working in your time
              zone.
            </p>
            <p className="favail">
              <span className="dot"></span>Available for new projects
            </p>
            <a className="fmail" href={`mailto:${EMAIL}`}>
              <svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true">
                <path
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.8"
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 6h16v12H4zM4 7l8 6 8-6"
                />
              </svg>
              {EMAIL}
            </a>
            <ul className="social">
              {SOCIAL.map((s) => (
                <li key={s.label}>
                  <a href={s.href} aria-label={s.label} rel="me noopener" target="_blank">
                    <SocialIcon name={s.label} />
                  </a>
                </li>
              ))}
            </ul>
          </div>
          <nav aria-label="Services">
            <p className="footer-title">Services</p>
            <ul>
              {ALL_SERVICES.map((sv) => (
                <li key={sv.href}>
                  <Link href={sv.href}>{sv.name}</Link>
                </li>
              ))}
              <li>
                <Link href="/locations">Locations →</Link>
              </li>
            </ul>
          </nav>
          <nav aria-label="Industries">
            <p className="footer-title">Industries</p>
            <ul>
              {ALL_INDUSTRIES.slice(0, 6).map((t) => (
                <li key={t.slug}>
                  <Link href={`/industries/${t.slug}`}>{t.name}</Link>
                </li>
              ))}
              <li>
                <Link href="/industries">All industries →</Link>
              </li>
            </ul>
          </nav>
          <nav aria-label="Company">
            <p className="footer-title">Company</p>
            <ul>
              <li>
                <Link href="/pricing">Pricing</Link>
              </li>
              <li>
                <Link href="/case-studies">Case Studies</Link>
              </li>
              <li>
                <Link href="/about">About</Link>
              </li>
              <li>
                <Link href="/blog">Blog</Link>
              </li>
              <li>
                <Link href="/book-a-call">Book a Call</Link>
              </li>
            </ul>
          </nav>
          <nav aria-label="Legal">
            <p className="footer-title">Legal</p>
            <ul>
              {LEGAL_PAGES.map((l) => (
                <li key={l.href}>
                  <Link href={l.href}>{l.name}</Link>
                </li>
              ))}
            </ul>
          </nav>
        </div>
        <p className="fword" aria-hidden="true">
          {SITE_NAME}
        </p>
        <div className="fbot">
          <span>
            © {new Date().getFullYear()} {SITE_NAME}. All rights reserved.
          </span>
          <span>
            <Link href="/privacy-policy">Privacy</Link> · <Link href="/terms">Terms</Link> · Dhaka, Bangladesh (GMT+6)
          </span>
          <a className="ftop" href="#main">
            Back to top <span aria-hidden="true">↑</span>
          </a>
        </div>
      </div>
    </footer>
  );
}
