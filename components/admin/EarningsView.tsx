"use client";

import { useEffect, useState } from "react";
import { BDT_PER_USD, dhakaDay, type EarningsEntry } from "@/lib/projects";
import { api, Empty, Field, Icon } from "./ui";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const bdt = new Intl.NumberFormat("en-BD", { maximumFractionDigits: 0 });
const monthName = new Intl.DateTimeFormat("en", { month: "long", timeZone: "UTC" });
const shortDate = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" });

export function EarningsView({ initial }: { initial?: { earnings: Promise<EarningsEntry[]>; recurring: Promise<{ monthlyCents: number }> } }) {
  const [recurring, setRecurring] = useState<number | null | undefined>(undefined);
  const [entries, setEntries] = useState<EarningsEntry[] | null>(null);
  const [period, setPeriod] = useState("all");
  const [query, setQuery] = useState("");
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [error, setError] = useState("");
  const today = dhakaDay();
  const month = today.slice(0, 7);
  const [selectedMonth, setSelectedMonth] = useState(month);
  const previousDate = new Date(`${month}-01T00:00:00Z`);
  previousDate.setUTCMonth(previousDate.getUTCMonth() - 1);
  const previous = previousDate.toISOString().slice(0, 7);

  useEffect(() => {
    let active = true;
    (initial?.earnings ?? api<EarningsEntry[]>("earnings")).then((items) => {
      if (active) setEntries(items);
    }).catch((e: Error) => { if (active) setError(e.message); });
    (initial?.recurring ?? api<{ monthlyCents: number }>("earnings/recurring")).then(({ monthlyCents }) => {
      if (active) setRecurring(monthlyCents);
    }).catch(() => { if (active) setRecurring(null); });
    return () => { active = false; };
  }, [initial]);

  const totals = entries?.reduce((result, payment) => {
    result.all += payment.amountCents;
    const period = payment.paidOn?.slice(0, 7);
    if (period === month) result.current += payment.amountCents;
    if (period === previous) result.previous += payment.amountCents;
    return result;
  }, { current: 0, previous: 0, all: 0 });
  const stats = [
    { label: `${monthName.format(new Date(today))} earnings`, value: totals && usd.format(totals.current / 100), icon: "calendar", tone: "green" },
    { label: `${monthName.format(previousDate)} earnings`, value: totals && usd.format(totals.previous / 100), icon: "clock", tone: "neutral" },
    { label: "Monthly Recurring", value: typeof recurring === "number" ? usd.format(recurring / 100) : undefined, icon: "clock", tone: "green", hint: recurring === null ? "Could not load monthly rates" : "Active monthly rates" },
    { label: "Total earnings", value: totals && usd.format(totals.all / 100), icon: "form", tone: "green" },
    { label: "Total in Bangladeshi taka", value: totals && `৳${bdt.format(totals.all / 100 * BDT_PER_USD)}`, icon: "globe", tone: "amber" },
  ];

  const term = query.trim().toLowerCase();
  const rows = entries?.filter((entry) => {
    if (period === "month" && entry.paidOn?.slice(0, 7) !== selectedMonth) return false;
    if (period === "dates" && (!entry.paidOn || (start && entry.paidOn < start) || (end && entry.paidOn > end))) return false;
    return !term || [entry.project, entry.client, entry.note, entry.projectType]
      .some((value) => value?.toLowerCase().includes(term));
  });
  const filteredTotal = rows?.reduce((sum, entry) => sum + entry.amountCents, 0) ?? 0;

  return (
    <div className="adm-stack adm-project-page">
      <header className="adm-head"><h1>Earnings</h1>
        <div className="adm-earnings-filters adm-earnings-header-filters">
          <Field label="Period">
            <select aria-label="Period" value={period} onChange={(e) => setPeriod(e.target.value)}>
              <option value="all">All dates</option><option value="month">By month</option><option value="dates">Date range</option>
            </select>
          </Field>
          {period === "month" && <Field label="Month"><input type="month" value={selectedMonth}
            onChange={(e) => setSelectedMonth(e.target.value || month)} /></Field>}
          {period === "dates" && <>
            <Field label="From"><input type="date" max={end || undefined} value={start} onChange={(e) => setStart(e.target.value)} /></Field>
            <Field label="To"><input type="date" min={start || undefined} value={end} onChange={(e) => setEnd(e.target.value)} /></Field>
          </>}
          <label className="adm-project-search">
            <Icon name="search" size={16} />
            <input type="search" aria-label="Search earnings" placeholder="Search earnings" value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
        </div>
      </header>
      <div className="adm-project-summary adm-earnings-summary adm-earnings-summary-five adm-compact-stats" aria-label="Earnings summary">
        {stats.map(({ label, value, icon, tone, hint }) => (
          <div className="adm-project-stat" key={label}>
            <span className={`adm-project-stat-icon tone-${tone}`}><Icon name={icon} size={17} /></span>
            <span>{label}</span>
            <strong>{value ?? "—"}</strong>
            {hint && <small>{hint}</small>}
            {icon === "globe" && <small>Fixed rate · ৳{BDT_PER_USD} per USD</small>}
          </div>
        ))}
      </div>
      <section className="adm-card flush" aria-label="Earnings history">
        <div className="adm-project-tools">
          <h2>Payment history</h2>
          {rows && <span className="adm-hint" role="status">{rows.length} {rows.length === 1 ? "entry" : "entries"} · {usd.format(filteredTotal / 100)}</span>}
        </div>
        {error ? <p className="adm-project-empty adm-error" role="alert">{error}</p> : rows ? (
          rows.length ? (
            <div className="adm-project-table adm-earnings-table adm-stack-table" role="region" aria-label="Payment history table" tabIndex={0}>
              <table>
                <thead><tr>
                  <th scope="col">Date received</th><th scope="col">Project</th><th scope="col">Client</th>
                  <th scope="col">Type</th><th scope="col">Note</th><th scope="col">Amount</th>
                </tr></thead>
                <tbody>{rows.map((entry) => <tr key={entry.id}>
                  <td data-label="Date received">{entry.paidOn ? shortDate.format(new Date(entry.paidOn)) : "Undated"}</td>
                  <th scope="row">{entry.project}</th>
                  <td data-label="Client">{entry.client || "—"}</td>
                  <td data-label="Type">{entry.projectType || "—"}</td><td data-label="Note">{entry.note || "—"}</td>
                  <td data-label="Amount" className="adm-stack-strong">{usd.format(entry.amountCents / 100)}</td>
                </tr>)}</tbody>
              </table>
            </div>
          ) : <Empty icon="form" title={entries?.length ? "No matching payments" : "No earnings recorded yet"}>{entries?.length ? "Try changing the dates or search." : "Record a payment in a project to see it here."}</Empty>
        ) : <div className="adm-project-empty"><div className="adm-skel" role="status" aria-label="Loading earnings" /></div>}
      </section>
      {entries?.some(({ paidOn }) => !paidOn) && <p className="adm-hint">Undated balances count toward total earnings. Monthly totals use payment dates in Dhaka time.</p>}
    </div>
  );
}
