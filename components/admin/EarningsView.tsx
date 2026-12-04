"use client";

import { useEffect, useState } from "react";
import { dhakaDay, type BdtRate, type EarningsEntry } from "@/lib/projects";
import { api, Empty, Icon } from "./ui";

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const bdt = new Intl.NumberFormat("en-BD", { maximumFractionDigits: 0 });
const monthName = new Intl.DateTimeFormat("en", { month: "long", timeZone: "UTC" });
const shortDate = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" });

export function EarningsView() {
  const [entries, setEntries] = useState<EarningsEntry[] | null>(null);
  const [rate, setRate] = useState<BdtRate | null | undefined>(undefined);
  const [error, setError] = useState("");
  const today = dhakaDay();
  const month = today.slice(0, 7);
  const previousDate = new Date(`${month}-01T00:00:00Z`);
  previousDate.setUTCMonth(previousDate.getUTCMonth() - 1);
  const previous = previousDate.toISOString().slice(0, 7);

  useEffect(() => {
    let active = true;
    api<EarningsEntry[]>("earnings").then((items) => {
      if (active) setEntries(items);
    }).catch((e: Error) => { if (active) setError(e.message); });
    api<BdtRate | null>("earnings/rate").then((value) => {
      if (active) setRate(value);
    }).catch(() => { if (active) setRate(null); });
    return () => { active = false; };
  }, []);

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
    { label: "Total earnings", value: totals && usd.format(totals.all / 100), icon: "form", tone: "green" },
    { label: "Total in Bangladeshi taka", value: totals && rate ? `৳${bdt.format(totals.all / 100 * rate.rate)}` : undefined, icon: "globe", tone: "amber" },
  ];

  return (
    <div className="adm-stack adm-project-page">
      <header className="adm-head"><h1>Earnings</h1></header>
      <div className="adm-project-summary adm-earnings-summary" aria-label="Earnings summary">
        {stats.map(({ label, value, icon, tone }) => (
          <div className="adm-project-stat" key={label}>
            <span className={`adm-project-stat-icon tone-${tone}`}><Icon name={icon} size={17} /></span>
            <span>{label}</span>
            <strong>{value ?? "—"}</strong>
            {icon === "globe" && (rate
              ? <small>Estimate at ৳{rate.rate.toFixed(2)}/USD · {shortDate.format(new Date(rate.date))}</small>
              : rate === null && <small>Exchange rate unavailable</small>)}
          </div>
        ))}
      </div>
      <section className="adm-card flush" aria-label="Earnings history">
        <div className="adm-project-tools">
          <h2>Payment history</h2>
          {entries && <span className="adm-hint">{entries.length} {entries.length === 1 ? "entry" : "entries"}</span>}
        </div>
        {error ? <p className="adm-project-empty adm-error" role="alert">{error}</p> : entries ? (
          entries.length ? (
            <div className="adm-project-table adm-earnings-table" role="region" aria-label="Payment history table" tabIndex={0}>
              <table>
                <thead><tr>
                  <th scope="col">Date received</th><th scope="col">Project</th><th scope="col">Client</th>
                  <th scope="col">Note</th><th scope="col">Amount</th>
                </tr></thead>
                <tbody>{entries.map((entry) => <tr key={entry.id}>
                  <td>{entry.paidOn ? shortDate.format(new Date(entry.paidOn)) : "Undated"}</td>
                  <th scope="row">{entry.project}</th>
                  <td>{entry.client || "—"}</td>
                  <td>{entry.note || "—"}</td>
                  <td>{usd.format(entry.amountCents / 100)}</td>
                </tr>)}</tbody>
              </table>
            </div>
          ) : <Empty icon="form" title="No earnings recorded yet">Record a payment in a project to see it here.</Empty>
        ) : <div className="adm-project-empty"><div className="adm-skel" role="status" aria-label="Loading earnings" /></div>}
      </section>
      {entries?.some(({ paidOn }) => !paidOn) && <p className="adm-hint">Undated balances count toward total earnings. Monthly totals use payment dates in Dhaka time.</p>}
    </div>
  );
}
