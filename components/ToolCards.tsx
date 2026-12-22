import Link from "next/link";
import { Icon } from "@/components/Icon";
import { type Tool, toolPath } from "@/lib/tools";
import "./tools/tools.css";

/** Links to the free tools, each with its icon. */
export function ToolCards({ tools }: { tools: Tool[] }) {
  return (
    <div className="tl-cards">
      {tools.map((t) => (
        <Link className="hm-card rv" href={toolPath(t.slug)} key={t.slug}>
          <span className="hm-icon">
            <Icon name={t.icon} />
          </span>
          <span>
            <b>{t.name}</b>
            <small>{t.blurb}</small>
          </span>
        </Link>
      ))}
    </div>
  );
}
