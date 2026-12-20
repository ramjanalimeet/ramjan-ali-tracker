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
  const prevKey = yearMode ? String(selectedYear - 1)
    : new Date(Date.UTC(Number(selectedMonth.slice(0, 4)), Number(selectedMonth.slice(5, 7)) - 2, 1)).toISOString().slice(0, 7);
  const prevCents = g.periods.filter((p) => yearMode ? p.month.startsWith(`${prevKey}-`) : p.month === prevKey).reduce((sum, p) => sum + p.incomeCents, 0);
  const yearCents = chart.reduce((sum, m) => sum + m.amountCents, 0);
  const earnedMonths = chart.filter((m) => m.amountCents > 0).length;
  const change = prevCents ? Math.round((selected.incomeCents - prevCents) / prevCents * 100) : null;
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
    <div className="adm-growth-stats">
      <Metric icon="folder" label="Active projects" value={String(g.activeProjects)} detail="Current status" />
      <Metric icon="calendar" label="Meetings" value={String(selected.meetings)} detail="Scheduled meetings" />
      <Metric icon="users" label="New clients" value={String(selected.clients)} detail="From project start dates" />
      <Metric icon="inbox" label="Website leads" value={String(selected.inbounds)} detail="Website form enquiries" />
      <Metric icon="video" label="Videos published" value={String(selected.published)} detail="Published content" />
    </div>
    <div className="adm-growth-main">
    <section className="adm-card adm-growth-chart"><div className="adm-growth-cardhead"><div><span className="adm-section-kicker">Income · {year}</span><h2>January to December</h2><p>Project payments and sponsorship income recorded by month</p></div></div>
      <div className="adm-growth-bars" role="img" aria-label={`${year} monthly income: ${chart.map((m, index) => `${monthName(index)} ${money(m.amountCents)}`).join(", ")}`}>
        {chart.map((m, index) => <div className={`adm-growth-barcol${!yearMode && m.month === selectedMonth ? " selected" : ""}`} key={m.month}><span>{m.amountCents ? money(m.amountCents) : ""}</span><div className="adm-growth-track"><i style={{ height: `${m.amountCents ? Math.max(5, m.amountCents / max * 100) : 0}%` }} /></div><small>{monthName(index)}</small></div>)}
      </div>
    </section>
    <section className="adm-card adm-growth-earnings" aria-label="Earnings">
      <div className="adm-growth-earnings-head"><span className="adm-growth-metric-icon"><Icon name="checklist" size={17} /></span><span className="adm-section-kicker">Earnings</span></div>
      <div className="adm-growth-earnings-hero">
        <span>Total {incomeLabel} income</span>
        <b>{money(selected.incomeCents)}</b>
        <small className={change ? change > 0 ? "up" : "down" : ""}>
          {change === null ? `Nothing recorded in ${yearMode ? prevKey : "the previous month"}` : change === 0 ? `Same as ${yearMode ? prevKey : "previous month"}` : `${change > 0 ? "+" : ""}${change}% vs ${yearMode ? prevKey : "previous month"}`}
        </small>
      </div>
      <dl className="adm-growth-earnings-rows">
        <div><dt>{year} total</dt><dd>{money(yearCents)}</dd></div>
        <div><dt>Monthly average</dt><dd>{money(earnedMonths ? yearCents / earnedMonths : 0)}</dd></div>
        <div><dt>All-time earnings</dt><dd>{money(g.totalEarningsCents)}</dd></div>
      </dl>
      <button type="button" className="adm-btn sm adm-growth-earnings-link" onClick={() => ctx.go("earnings")}>View earnings →</button>
    </section>
    </div>
  </div>;
}

function Metric({ icon, label, value, detail }: { icon: string; label: string; value: string; detail: string }) {
  return <div className="adm-growth-metric" title={detail}><span className="adm-growth-metric-icon"><Icon name={icon} size={17} /></span><span className="adm-growth-metric-label">{label}</span><b>{value}</b></div>;
}
