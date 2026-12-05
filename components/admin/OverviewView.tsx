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
  const [selectedMonth, setSelectedMonth] = useState(() => todayDhaka());
  const [yearMode, setYearMode] = useState(false);
  const [selectedYear, setSelectedYear] = useState(() => Number(todayDhaka().slice(0, 4)));
  useEffect(() => {
    let active = true;
    (initial ?? api<Overview>("overview")).then((data) => { if (active) setOverview(data); })
      .catch((error: Error) => { if (active) ctx.toast(error.message, "error"); });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  if (!overview) return <div className="adm-skel tall" />;

  const g = overview.growth;
  const year = yearMode ? selectedYear : Number(selectedMonth.slice(0, 4));
  const selected = g.periods.filter((p) => yearMode ? p.month.startsWith(`${selectedYear}-`) : p.month === selectedMonth)
    .reduce((total, p) => ({ incomeCents: total.incomeCents + p.incomeCents, meetings: total.meetings + p.meetings,
      clients: total.clients + p.clients, inbounds: total.inbounds + p.inbounds, sponsorships: total.sponsorships + p.sponsorships,
      published: total.published + p.published }), emptyPeriod());
  const chart = Array.from({ length: 12 }, (_, index) => ({ month: `${year}-${String(index + 1).padStart(2, "0")}`,
    amountCents: g.periods.find((p) => p.month === `${year}-${String(index + 1).padStart(2, "0")}`)?.incomeCents ?? 0 }));
  const max = Math.max(1, ...chart.map((m) => m.amountCents));
  const monthLabel = new Date(`${selectedMonth}-01T00:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
  const periodLabel = yearMode ? String(selectedYear) : monthLabel;
  const shiftMonth = (offset: number) => {
    const [currentYear, currentMonth] = selectedMonth.split("-").map(Number);
    const date = new Date(Date.UTC(currentYear, currentMonth - 1 + offset, 1));
    setSelectedMonth(date.toISOString().slice(0, 7));
    setSelectedYear(date.getUTCFullYear());
  };

  return <div className="adm-overview adm-growth">
    <div className="adm-growth-heading"><div><span className="adm-section-kicker">Your workspace at a glance</span><h1>Overview</h1><p>Income, clients, projects and content in one place.</p></div>
      <div className="adm-growth-period-controls">
        <div className={`adm-growth-month-nav${yearMode ? " inactive" : ""}`} aria-label="Select month">
          <button type="button" aria-label="Previous month" disabled={yearMode} onClick={() => shiftMonth(-1)}>←</button>
          <button type="button" className="adm-growth-period-label" aria-pressed={!yearMode} onClick={() => setYearMode(false)}>{monthLabel}</button>
          <button type="button" aria-label="Next month" disabled={yearMode} onClick={() => shiftMonth(1)}>→</button>
        </div>
        <div className={`adm-growth-year-nav${yearMode ? " active" : ""}`} aria-label="Select year">
          <button type="button" aria-label="Previous year" disabled={!yearMode} onClick={() => setSelectedYear((value) => value - 1)}>←</button>
          <button type="button" className="adm-growth-period-label" aria-pressed={yearMode} onClick={() => { setSelectedYear(Number(selectedMonth.slice(0, 4))); setYearMode(true); }}>Year · {selectedYear}</button>
          <button type="button" aria-label="Next year" disabled={!yearMode} onClick={() => setSelectedYear((value) => value + 1)}>→</button>
        </div>
      </div>
    </div>
    <div className="adm-growth-stats">
      <Metric icon="checklist" label="Total income" value={money(selected.incomeCents)} detail="Project payments + sponsorships" onClick={() => ctx.go("earnings")} featured />
      <Metric icon="sparkle" label="Monthly recurring" value={money(g.monthlyRecurringCents)} detail="Current active monthly projects" onClick={() => ctx.go("earnings")} />
      <Metric icon="folder" label="Active projects" value={String(g.activeProjects)} detail="Current status" onClick={() => ctx.go("projects")} />
      <Metric icon="calendar" label="Meetings" value={String(selected.meetings)} detail="Scheduled meetings" onClick={() => ctx.go("meetings")} />
      <Metric icon="users" label="New clients" value={String(selected.clients)} detail="From project start dates" onClick={() => ctx.go("projects")} />
      <Metric icon="inbox" label="Website inbounds" value={String(selected.inbounds)} detail="Website form enquiries" onClick={() => ctx.go("inbox")} />
      <Metric icon="sparkle" label="Sponsorships" value={String(selected.sponsorships)} detail="Deals recorded" onClick={() => ctx.go("sponsorship")} />
      <Metric icon="video" label="Videos published" value={String(selected.published)} detail="Published content" onClick={() => ctx.go("youtube-content")} />
    </div>
    <section className="adm-card adm-growth-chart"><div className="adm-growth-cardhead"><div><span className="adm-section-kicker">Income · {year}</span><h2>January to December</h2><p>Project payments and sponsorship income recorded by month</p></div><strong className="adm-growth-chart-total">{periodLabel}: {money(selected.incomeCents)}</strong></div>
      <div className="adm-growth-bars" role="img" aria-label={`${year} monthly income: ${chart.map((m, index) => `${monthName(index)} ${money(m.amountCents)}`).join(", ")}`}>
        {chart.map((m, index) => <div className={`adm-growth-barcol${!yearMode && m.month === selectedMonth ? " selected" : ""}`} key={m.month}><span>{m.amountCents ? money(m.amountCents) : ""}</span><div className="adm-growth-track"><i style={{ height: `${m.amountCents ? Math.max(5, m.amountCents / max * 100) : 0}%` }} /></div><small>{monthName(index)}</small></div>)}
      </div>
    </section>

  </div>;
}

function Metric({ icon, label, value, detail, onClick, featured = false }: { icon: string; label: string; value: string; detail: string; onClick: () => void; featured?: boolean }) {
  return <button className={`adm-growth-metric${featured ? " featured" : ""}`} onClick={onClick}><span className="adm-growth-metric-icon"><Icon name={icon} size={17} /></span><span className="adm-growth-metric-label">{label}</span><b>{value}</b><small>{detail}</small></button>;
}
