import type { ReactNode } from "react";
import "../home.css";
import "./services.css";

/** Service pages share the home page section styles. */
export default function ServicesLayout({ children }: { children: ReactNode }) {
  return children;
}
