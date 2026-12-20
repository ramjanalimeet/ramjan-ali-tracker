"use client";

import { useEffect, useState } from "react";
import type { AppCtx } from "./AdminApp";
import type { Overview } from "./types";
import { api, Icon } from "./ui";
import { BDT_PER_USD } from "@/lib/projects";

const money = (cents: number) => new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 }).format(cents / 100);
const taka = (cents: number) => `৳${new Intl.NumberFormat("en-BD", { maximumFractionDigits: 0 }).format(cents / 100 * BDT_PER_USD)}`;
const monthName = (month: number) => new Date(Date.UTC(2020, month, 1)).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
const todayDhaka = () => new Date(Date.now() + 6 * 3600_000).toISOString().slice(0, 7);

type Period = Overview["growth"]["periods"][number];
const emptyPeriod = (): Omit<Period, "month"> => ({ incomeCents: 0, meetings: 0, clients: 0, inbounds: 0, sponsorships: 0, published: 0 });

export function OverviewView({ ctx, initial }: { ctx: AppCtx; initial?: Promise<Overview> }) {
  const [overview, setOverview] = useState<Overview | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(() => todayDhaka());
  const [yearMode, setYearMode] = useState(false);
  const [selectedYear, setSelectedYear] = useState(() => Number(todayDhaka().slice(0, 4)));
  const [error, setError] = useState("");
  const [attempt, setAttempt] = useState(0);
  useEffect(() => {
    let active = true;
    setError("");
    (attempt === 0 && initial ? initial : api<Overview>("overview")).then((data) => { if (active) setOverview(data); })
      .catch((e: Error) => { if (active) setError(e.message); });
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [attempt]);
  if (!overview) return error
    ? <div className="adm-load-error" role="alert"><p>{error}</p><button className="adm-btn sm" onClick={() => setAttempt((n) => n + 1)}>Try again</button></div>
    : <div className="adm-skel tall" />;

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
  const incomeLabel = yearMode ? String(selectedYear) : new Date(`${selectedMonth}-01T00:00:00Z`).toLocaleDateString("en-US", { month: "long", timeZone: "UTC" });
  const shortLabel = yearMode ? String(selectedYear) : new Date(`${selectedMonth}-01T00:00:00Z`).toLocaleDateString("en-US", { month: "short", timeZone: "UTC" });
  const shiftMonth = (offset: number) => {
    const [currentYear, currentMonth] = selectedMonth.split("-").map(Number);
    const date = new Date(Date.UTC(currentYear, currentMonth - 1 + offset, 1));
    setSelectedMonth(date.toISOString().slice(0, 7));
    setSelectedYear(date.getUTCFullYear());
  };

  return <div className="adm-overview adm-growth">
    <div className="adm-growth-heading"><h1>Overview</h1>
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
    <div className="adm-project-summary adm-compact-stats adm-overview-summary" aria-label="Overview summary">
      <Metric tone="green" icon="folder" label="Active projects" value={String(g.activeProjects)} detail="Current status" />
      <Metric tone="blue" icon="calendar" label="Meetings" value={String(selected.meetings)} detail="Scheduled meetings" />
      <Metric tone="neutral" icon="users" label="New clients" value={String(selected.clients)} detail="From project start dates" />
      <Metric tone="amber" icon="inbox" label="Website leads" value={String(selected.inbounds)} detail="Website form enquiries" />
      <Metric tone="neutral" icon="video" label="Videos published" value={String(selected.published)} detail="Published content" />
      <Metric tone="green" icon="form" label={`${shortLabel} income`} value={money(selected.incomeCents)} detail={`Total ${incomeLabel} income · project payments + content earnings`} />
      <Metric tone="green" icon="swap" label={`${shortLabel} in Taka`} value={taka(selected.incomeCents)} detail={`${incomeLabel} income in Taka · fixed rate ৳${BDT_PER_USD} per USD`} />
    </div>
    <section className="adm-card adm-growth-chart"><div className="adm-growth-cardhead"><div><span className="adm-section-kicker">Income · {year}</span><h2>January to December</h2><p>Project payments and content earnings recorded by month</p></div><strong className="adm-growth-chart-total">{periodLabel}: {money(selected.incomeCents)}</strong></div>
      <div className="adm-growth-bars" role="img" aria-label={`${year} monthly income: ${chart.map((m, index) => `${monthName(index)} ${money(m.amountCents)}`).join(", ")}`}>
        {chart.map((m, index) => <div className={`adm-growth-barcol${!yearMode && m.month === selectedMonth ? " selected" : ""}`} key={m.month}><span>{m.amountCents ? money(m.amountCents) : ""}</span><div className="adm-growth-track"><i style={{ height: `${m.amountCents ? Math.max(5, m.amountCents / max * 100) : 0}%` }} /></div><small>{monthName(index)}</small></div>)}
      </div>
    </section>

  </div>;
}

function Metric({ icon, label, value, detail, note, tone }: { icon: string; label: string; value: string; detail: string; note?: string; tone: string }) {
  return <div className="adm-project-stat" title={`${label}: ${value} · ${detail}`}>
    <span className={`adm-project-stat-icon tone-${tone}`}><Icon name={icon} size={17} /></span>
    <span>{label}</span>
    <strong>{value}</strong>
    {note && <small>{note}</small>}
  </div>;
}
