"use client";

import { useEffect, useState } from "react";
import type { AppCtx } from "./AdminApp";
import type { Overview } from "./types";
import { api, Icon } from "./ui";

const money = (cents: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(cents / 100);
const monthName = (month: number) => new Date(Date.UTC(2020, month, 1)).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
const todayDhaka = () => new Date(Date.now() + 6 * 3600_000).toISOString().slice(0, 7);

type Period = Overview["growth"]["periods"][number];
const emptyPeriod = (): Omit<Period, "month"> => ({ incomeCents: 0, meetings: 0, clients: 0, inbounds: 0, sponsorships: 0, published: 0 });

export function OverviewView({ ctx, initial }: { ctx: AppCtx; initial?: Promise<Overview> }) {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [mode, setMode] = useState<"monthly" | "yearly">("monthly");
  const [selectedMonth, setSelectedMonth] = useState(() => todayDhaka());
  useEffect(() => {
    let active = true;
    (initial ?? api<Overview>("overview")).then((data) => { if (active) setOverview(data); })
      .catch((error: Error) => { if (active) ctx.toast(error.message, "error"); });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!overview) return <div className="adm-skel tall" />;

  const g = overview.growth;
  const year = Number(selectedMonth.slice(0, 4));
  const years = Array.from(new Set([year, Number(todayDhaka().slice(0, 4)), ...g.periods.map((p) => Number(p.month.slice(0, 4)))]))
    .filter(Number.isFinite).sort((a, b) => b - a);
  const selected = g.periods.filter((p) => mode === "yearly" ? p.month.startsWith(`${year}-`) : p.month === selectedMonth)
    .reduce((total, p) => ({ incomeCents: total.incomeCents + p.incomeCents, meetings: total.meetings + p.meetings,
      clients: total.clients + p.clients, inbounds: total.inbounds + p.inbounds, sponsorships: total.sponsorships + p.sponsorships,
      published: total.published + p.published }), emptyPeriod());
  const chart = Array.from({ length: 12 }, (_, index) => ({ month: `${year}-${String(index + 1).padStart(2, "0")}`,
    amountCents: g.periods.find((p) => p.month === `${year}-${String(index + 1).padStart(2, "0")}`)?.incomeCents ?? 0 }));
  const max = Math.max(1, ...chart.map((m) => m.amountCents));
  const periodLabel = mode === "yearly" ? String(year) : new Date(`${selectedMonth}-01T00:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });

  return <div className="adm-overview adm-growth">
    <div className="adm-growth-heading"><div><span className="adm-section-kicker">Your workspace at a glance</span><h1>Overview</h1><p>Income, clients, projects and content in one place.</p></div>
      <div className="adm-growth-filters"><div className="adm-growth-mode" aria-label="Overview period"><button className={mode === "monthly" ? "active" : ""} onClick={() => setMode("monthly")}>Monthly</button><button className={mode === "yearly" ? "active" : ""} onClick={() => setMode("yearly")}>Yearly</button></div>
        <label><span className="sr-only">Year</span><select value={year} onChange={(event) => setSelectedMonth(`${event.target.value}-${selectedMonth.slice(5)}`)}>{years.map((value) => <option key={value} value={value}>{value}</option>)}</select></label>
        {mode === "monthly" && <label><span className="sr-only">Month</span><select value={selectedMonth.slice(5)} onChange={(event) => setSelectedMonth(`${year}-${event.target.value}`)}>{Array.from({ length: 12 }, (_, index) => <option key={index} value={String(index + 1).padStart(2, "0")}>{monthName(index)}</option>)}</select></label>}
      </div>
    </div>
    <div className="adm-growth-stats">
      <Metric icon="checklist" label={mode === "yearly" ? "Total income this year" : "Total income this month"} value={money(selected.incomeCents)} detail="Project payments + sponsorships" onClick={() => ctx.go("earnings")} featured />
      <Metric icon="sparkle" label="Monthly recurring" value={money(g.monthlyRecurringCents)} detail="Current active monthly projects" onClick={() => ctx.go("earnings")} />
      <Metric icon="folder" label="Active projects" value={String(g.activeProjects)} detail="Current status" onClick={() => ctx.go("projects")} />
      <Metric icon="calendar" label={mode === "yearly" ? "Meetings this year" : "Meetings this month"} value={String(selected.meetings)} detail="Scheduled meetings" onClick={() => ctx.go("meetings")} />
      <Metric icon="users" label={mode === "yearly" ? "New clients this year" : "New clients this month"} value={String(selected.clients)} detail="From project start dates" onClick={() => ctx.go("projects")} />
      <Metric icon="inbox" label={mode === "yearly" ? "Website inbounds this year" : "Website inbounds this month"} value={String(selected.inbounds)} detail="Website form enquiries" onClick={() => ctx.go("inbox")} />
      <Metric icon="sparkle" label={mode === "yearly" ? "Sponsorships this year" : "Sponsorships this month"} value={String(selected.sponsorships)} detail="Deals recorded" onClick={() => ctx.go("sponsorship")} />
      <Metric icon="video" label={mode === "yearly" ? "Videos published this year" : "Videos published this month"} value={String(selected.published)} detail="Published content" onClick={() => ctx.go("youtube-content")} />
    </div>
    <section className="adm-card adm-growth-chart"><div className="adm-growth-cardhead"><div><span className="adm-section-kicker">Income · {year}</span><h2>January to December</h2><p>Project payments and sponsorship income recorded by month</p></div><strong className="adm-growth-chart-total">{periodLabel}: {money(selected.incomeCents)}</strong></div>
      <div className="adm-growth-bars" role="img" aria-label={`${year} monthly income: ${chart.map((m, index) => `${monthName(index)} ${money(m.amountCents)}`).join(", ")}`}>
        {chart.map((m, index) => <div className={`adm-growth-barcol${mode === "monthly" && m.month === selectedMonth ? " selected" : ""}`} key={m.month}><span>{m.amountCents ? money(m.amountCents) : ""}</span><div className="adm-growth-track"><i style={{ height: `${m.amountCents ? Math.max(5, m.amountCents / max * 100) : 0}%` }} /></div><small>{monthName(index)}</small></div>)}
      </div>
    </section>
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
  return <button className={`adm-growth-metric${featured ? " featured" : ""}`} onClick={onClick}><span className="adm-growth-metric-icon"><Icon name={icon} size={17} /></span><span className="adm-growth-metric-label">{label}</span><b>{value}</b><small>{detail}</small></button>;
}
