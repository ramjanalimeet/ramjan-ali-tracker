"use client";

import { useEffect, useState } from "react";
import type { AppCtx } from "./AdminApp";
import type { Overview } from "./types";
import { api, Icon } from "./ui";

const money = (cents: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(cents / 100);
const monthLabel = (month: string) => new Date(`${month}-01T00:00:00Z`).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });

export function OverviewView({ ctx, initial }: { ctx: AppCtx; initial?: Promise<Overview> }) {
  const [overview, setOverview] = useState<Overview | null>(null);
  useEffect(() => {
    let active = true;
    (initial ?? api<Overview>("overview")).then((data) => { if (active) setOverview(data); })
      .catch((error: Error) => { if (active) ctx.toast(error.message, "error"); });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!overview) return <div className="adm-skel tall" />;

  const g = overview.growth;
  const max = Math.max(1, ...g.months.map((m) => m.amountCents));
  const currentMonthName = new Date(`${g.months[5].month}-01T00:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
  const trend = g.priorMonthCents ? Math.round(((g.currentMonthCents - g.priorMonthCents) / g.priorMonthCents) * 100) : null;

  return <div className="adm-overview adm-growth">
    <div className="adm-growth-heading"><div><span className="adm-section-kicker">Your workspace at a glance</span><h1>Overview</h1><p>Projects, revenue, content and opportunities in one place.</p></div><span className="adm-growth-period">{currentMonthName}</span></div>
    <div className="adm-growth-stats">
      <Metric icon="checklist" label="Earned this month" value={money(g.currentMonthCents)} detail={trend === null ? "No previous month comparison" : `${trend >= 0 ? "+" : ""}${trend}% vs previous month`} onClick={() => ctx.go("earnings")} featured />
      <Metric icon="sparkle" label="Monthly recurring" value={money(g.monthlyRecurringCents)} detail="Active monthly projects" onClick={() => ctx.go("earnings")} />
      <Metric icon="folder" label="Active projects" value={String(g.activeProjects)} detail={`${g.totalProjects} projects in total`} onClick={() => ctx.go("projects")} />
      <Metric icon="calendar" label="Upcoming meetings" value={String(g.upcomingMeetings)} detail="Scheduled calls" onClick={() => ctx.go("meetings")} />
    </div>
    <div className="adm-growth-main">
      <section className="adm-card adm-growth-chart"><div className="adm-growth-cardhead"><div><span className="adm-section-kicker">Revenue</span><h2>Earnings over time</h2><p>Payments recorded in the last six months</p></div><button className="adm-link" onClick={() => ctx.go("earnings")}>View earnings →</button></div>
        <div className="adm-growth-bars" role="img" aria-label={`Monthly earnings: ${g.months.map((m) => `${monthLabel(m.month)} ${money(m.amountCents)}`).join(", ")}`}>
          {g.months.map((m) => <div className="adm-growth-barcol" key={m.month}><span>{m.amountCents ? money(m.amountCents) : ""}</span><div className="adm-growth-track"><i style={{ height: `${m.amountCents ? Math.max(5, m.amountCents / max * 100) : 0}%` }} /></div><small>{monthLabel(m.month)}</small></div>)}
        </div>
      </section>
      <section className="adm-card adm-growth-pipeline"><div className="adm-growth-cardhead"><div><span className="adm-section-kicker">Pipeline</span><h2>Project health</h2><p>Current work and opportunities</p></div><button className="adm-link" onClick={() => ctx.go("projects")}>Projects →</button></div>
        <div className="adm-growth-pipeline-row"><span>Active</span><strong>{g.activeProjects}</strong></div><div className="adm-growth-pipeline-row"><span>Pending</span><strong>{g.pendingProjects}</strong></div><div className="adm-growth-pipeline-row"><span>All projects</span><strong>{g.totalProjects}</strong></div>
        <div className="adm-growth-total"><span>Total earned</span><b>{money(g.totalEarningsCents)}</b></div>
      </section>
    </div>
    <div className="adm-growth-bottom">
      <section className="adm-card"><div className="adm-growth-cardhead"><div><span className="adm-section-kicker">Projects</span><h2>Recently updated</h2></div><button className="adm-link" onClick={() => ctx.go("projects")}>View all →</button></div>
        {g.recentProjects.length ? <div className="adm-growth-projects">{g.recentProjects.map((project) => <button key={project.id} onClick={() => ctx.go("projects")}><span><b>{project.title}</b><small>{project.client || "No client"}</small></span><em>{project.status}</em></button>)}</div> : <p className="adm-growth-empty">No projects yet. Add your first project to track progress here.</p>}
      </section>
      <section className="adm-card"><div className="adm-growth-cardhead"><div><span className="adm-section-kicker">YouTube</span><h2>Content progress</h2></div><button className="adm-link" onClick={() => ctx.go("youtube-content")}>View content →</button></div>
        <div className="adm-growth-content"><div><strong>{g.contentIdeas}</strong><span>Ideas</span></div><div><strong>{g.contentWorking}</strong><span>Working</span></div><div><strong>{g.contentPublished}</strong><span>Published</span></div></div>
        <button className="adm-growth-sponsors" onClick={() => ctx.go("sponsorship")}><span>Sponsorships tracked</span><b>{g.sponsors} →</b></button>
      </section>
    </div>
  </div>;
}

function Metric({ icon, label, value, detail, onClick, featured = false }: { icon: string; label: string; value: string; detail: string; onClick: () => void; featured?: boolean }) {
  return <button className={`adm-growth-metric${featured ? " featured" : ""}`} onClick={onClick}><span className="adm-growth-metric-icon"><Icon name={icon} size={18} /></span><span className="adm-growth-metric-label">{label}</span><b>{value}</b><small>{detail}</small></button>;
}
