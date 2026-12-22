import Link from "next/link";
import type { ReactNode } from "react";

/** The same heading for every section: a small label like the one in the hero, a title, a line of text and a link. */
export function Head({ label, title, children, link }: {
  label: string;
  title: string;
  children?: ReactNode;
  link?: { href: string; text: string };
}) {
  return (
    <div className="hm-head rv">
      <div>
        <span className="pill">
          <span className="dot"></span>
          {label}
        </span>
        <h2>{title}</h2>
        {children && <p>{children}</p>}
      </div>
      {link && (
        <Link className="btn btn-ghost btn-sm" href={link.href}>
          {link.text} <span className="arr">→</span>
        </Link>
      )}
    </div>
  );
}
