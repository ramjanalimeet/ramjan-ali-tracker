"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { AppCtx } from "./AdminApp";
import type { Message } from "./types";
import { api, Empty, fmtDateTime, Icon, initials, Modal, timeAgo } from "./ui";

type LeadFilter = "this-month" | "month" | "all" | "spam";

const SOURCE: Record<string, string> = { form: "Website form", booking: "Booking", email: "Email" };

function fieldsOf(m: Message): Record<string, string> {
  try { return JSON.parse(m.meta || "{}").fields ?? {}; } catch { return {}; }
}

function monthKey(t: number): string {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function monthLabel(key: string): string {
  const [y, m] = key.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-US", { month: "long", year: "numeric" });
}

function monthName(key: string): string {
  const [y, m] = key.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-US", { month: "long" });
}

const leadName = (m: Message) => m.from_name || m.contact_name || m.from_addr;
const leadKey = (m: Message) => m.contact_id || m.id;

export function InboxView({ ctx }: { ctx: AppCtx }) {
  const [items, setItems] = useState<Message[] | null>(null);
  const [spamItems, setSpamItems] = useState<Message[]>([]);
  const [filter, setFilter] = useState<LeadFilter>("this-month");
  const [month, setMonth] = useState(() => monthKey(Date.now()));
  const [q, setQ] = useState("");
  const [sel, setSel] = useState<string | null>(null);

  const { toast } = ctx;
  const request = useRef(0);
  const load = useCallback(async (showError = true) => {
    const id = ++request.current;
    try {
      const [inbox, spam] = await Promise.all([api<Message[]>("inbox"), api<Message[]>("inbox?box=spam")]);
      if (id !== request.current) return;
      setItems((cur) => JSON.stringify(cur) === JSON.stringify(inbox) ? cur : inbox);
      setSpamItems((cur) => JSON.stringify(cur) === JSON.stringify(spam) ? cur : spam);
    } catch (e) {
      if (showError && id === request.current) toast((e as Error).message, "error");
    }
  }, [toast]);

  useEffect(() => {
    void load();
    const refresh = () => { if (document.visibilityState === "visible") void load(false); };
    const timer = window.setInterval(refresh, 10_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      ++request.current;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [load]);

  const thisMonth = monthKey(Date.now());
  const lastMonth = (() => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 1); return monthKey(d.getTime()); })();

  const stats = useMemo(() => {
    const list = items ?? [];
    const count = (key: string) => list.filter((m) => monthKey(m.created_at) === key).length;
    return { thisMonth: count(thisMonth), lastMonth: count(lastMonth), unread: list.filter((m) => !m.read).length, all: list.length, spam: spamItems.length };
  }, [items, spamItems, thisMonth, lastMonth]);

  const months = useMemo(() => {
    const keys = new Set((items ?? []).map((m) => monthKey(m.created_at)));
    keys.add(thisMonth);
    keys.add(month);
    return [...keys].sort().reverse();
  }, [items, thisMonth, month]);

  const monthCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const m of items ?? []) counts[monthKey(m.created_at)] = (counts[monthKey(m.created_at)] ?? 0) + 1;
    return counts;
  }, [items]);

  const shown = useMemo(() => {
    let list = filter === "spam" ? spamItems : items ?? [];
    if (filter === "this-month" || filter === "month") {
      const key = filter === "this-month" ? thisMonth : month;
      list = list.filter((m) => monthKey(m.created_at) === key);
    }
    const term = q.trim().toLowerCase();
    if (term) list = list.filter((m) => [leadName(m), m.from_addr, m.contact_company, ...Object.values(fieldsOf(m))].join(" ").toLowerCase().includes(term));
    return list;
  }, [items, spamItems, filter, month, thisMonth, q]);

  const current = [...(items ?? []), ...spamItems].find((m) => leadKey(m) === sel) ?? null;
  const change = stats.thisMonth - stats.lastMonth;

  const open = async (m: Message) => {
    setSel(leadKey(m));
    if (!m.read) {
      ++request.current;
      setItems((list) => list?.map((x) => (x.id === m.id ? { ...x, read: 1 } : x)) ?? null);
      await api(`inbox/${m.id}/read`, { body: {} }).catch(() => {});
      void load(false);
      ctx.refreshBadge();
    }
  };

  const cards = [
    { label: monthName(thisMonth), value: stats.thisMonth, icon: "calendar", tone: "green", hint: change === 0 ? `Same as ${monthName(lastMonth)}` : `${change > 0 ? "+" : "−"}${Math.abs(change)} vs ${monthName(lastMonth)}` },
    { label: monthName(lastMonth), value: stats.lastMonth, icon: "clock", tone: "neutral", hint: "Last month" },
    { label: "New (unread)", value: stats.unread, icon: "mail", tone: "amber", hint: "Not opened yet" },
    { label: "All leads", value: stats.all, icon: "users", tone: "blue", hint: "All time" },
    { label: "Spam", value: stats.spam, icon: "x", tone: "red", hint: "Filtered out" },
  ];

  return (
    <div className="adm-stack adm-project-page adm-leads">
      <header className="adm-head">
        <h1>Leads</h1>
        <div className="adm-head-actions">
          <button className="adm-btn" onClick={async () => {
            try { await api("inbox/read-all", { body: {} }); }
            catch (error) { toast((error as Error).message, "error"); return; }
            ++request.current;
            setItems((l) => l?.map((x) => ({ ...x, read: 1 })) ?? null);
            ctx.refreshBadge();
          }}><Icon name="check" size={15} /> Mark all read</button>
        </div>
      </header>

      <div className="adm-project-summary adm-compact-stats" aria-label="Lead summary">
        {cards.map(({ label, value, icon, tone, hint }) => (
          <div className="adm-project-stat" key={label}>
            <span className={`adm-project-stat-icon tone-${tone}`}><Icon name={icon} size={17} /></span>
            <span>{label}</span>
            <strong>{items ? value : "—"}</strong>
            <small>{items ? hint : "\u00a0"}</small>
          </div>
        ))}
      </div>

      <div className="adm-contact-toolbar adm-lead-toolbar">
        <div className="adm-chips" role="group" aria-label="Filter leads">
          <button type="button" className={`adm-chip${filter === "this-month" ? " on" : ""}`} aria-pressed={filter === "this-month"} onClick={() => setFilter("this-month")}>
            {monthName(thisMonth)}<span>{stats.thisMonth}</span>
          </button>
          <button type="button" className={`adm-chip${filter === "all" ? " on" : ""}`} aria-pressed={filter === "all"} onClick={() => setFilter("all")}>
            All<span>{stats.all}</span>
          </button>
          <button type="button" className={`adm-chip${filter === "spam" ? " on" : ""}`} aria-pressed={filter === "spam"} onClick={() => setFilter("spam")}>
            Spam<span>{stats.spam}</span>
          </button>
        </div>
        <div className="adm-lead-tools">
          <label className="adm-project-search">
            <Icon name="search" size={16} />
            <input type="search" aria-label="Search leads" placeholder="Search leads" value={q} onChange={(e) => setQ(e.target.value)} />
          </label>
          <select className={`adm-lead-month${filter === "month" ? " on" : ""}`} aria-label="Leads by month" value={filter === "month" ? month : ""}
            onChange={(e) => { setMonth(e.target.value); setFilter("month"); }}>
            <option value="" disabled>Leads by month</option>
            {months.map((key) => <option key={key} value={key}>{monthLabel(key)} · {monthCounts[key] ?? 0} {(monthCounts[key] ?? 0) === 1 ? "lead" : "leads"}</option>)}
          </select>
        </div>
      </div>

      {!items ? (
        <div className="adm-skel tall" />
      ) : shown.length === 0 ? (
        <Empty icon="inbox" title={filter === "spam" ? "No spam" : "No leads here yet"}>
          {q ? "No leads match your search." : filter === "spam" ? "Leads you mark as spam show up here." : "New enquiries from your website will show up here."}
        </Empty>
      ) : (
        <div className="adm-contact-table-wrap">
          <div className="adm-contact-table-meta">
            <span>Showing <b>{shown.length}</b> lead{shown.length === 1 ? "" : "s"}{filter === "this-month" || filter === "month" ? ` in ${monthLabel(filter === "this-month" ? thisMonth : month)}` : ""}</span>
            <span>Click a lead to see details</span>
          </div>
          <table className="adm-table adm-lead-table">
            <thead>
              <tr>
                <th>Name</th>
                <th className="hide-sm">Phone</th>
                <th className="hide-sm">Business</th>
                <th className="hide-sm">Service</th>
                <th className="hide-sm">Source</th>
                <th>Date</th>
              </tr>
            </thead>
            <tbody>
              {shown.map((m) => {
                const f = fieldsOf(m);
                const name = leadName(m);
                return (
                  <tr key={m.id} className={m.read ? "" : "unread"} onClick={() => void open(m)} tabIndex={0} aria-label={`Open ${name}`}
                    onKeyDown={(e) => { if (e.key === "Enter" || e.key === " ") { e.preventDefault(); void open(m); } }}>
                    <td>
                      <div className="adm-person">
                        <span className="adm-avatar">{initials(name)}</span>
                        <div>
                          <b>{!m.read && <i className="adm-lead-dot" aria-label="New" />}{name}</b>
                          <span>{m.from_addr}</span>
                        </div>
                      </div>
                    </td>
                    <td className="hide-sm">{f.phone || <span className="adm-hint">—</span>}</td>
                    <td className="hide-sm">{f.business || f.company || m.contact_company || <span className="adm-hint">—</span>}</td>
                    <td className="hide-sm adm-lead-svc">{f.services || <span className="adm-hint">—</span>}</td>
                    <td className="hide-sm"><span className="adm-tag">{SOURCE[m.channel] ?? m.channel}</span></td>
                    <td className="adm-hint" title={fmtDateTime(m.created_at)}>{timeAgo(m.created_at)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}

      {current && (
        <LeadModal
          m={current}
          ctx={ctx}
          inSpam={spamItems.some((x) => leadKey(x) === leadKey(current))}
          onClose={() => setSel(null)}
          onChanged={() => { setSel(null); void load(false); ctx.refreshBadge(); }}
        />
      )}
    </div>
  );
}

function LeadModal({ m, ctx, inSpam, onClose, onChanged }: { m: Message; ctx: AppCtx; inSpam: boolean; onClose: () => void; onChanged: () => void }) {
  const [busy, setBusy] = useState(false);
  const fields = fieldsOf(m);
  const rows = Object.entries(fields).filter(([k, v]) => v && !["page", "_form"].includes(k));

  const move = async () => {
    setBusy(true);
    try {
      if (inSpam) await api(`inbox/${m.id}/not-spam`, { body: {} });
      else await api(`inbox/${m.id}/spam`, { body: { confirm: "spam" } });
      ctx.toast(inSpam ? "Moved back to Leads" : "Moved to Spam");
      onChanged();
    } catch (e) {
      ctx.toast((e as Error).message, "error");
    } finally {
      setBusy(false);
    }
  };

  return (
    <Modal title={leadName(m)} onClose={onClose} footer={<>
      <button className="adm-btn" disabled={busy} onClick={() => void move()}>{inSpam ? "Not spam" : "Mark as spam"}</button>
      <a className="adm-btn primary" href={`mailto:${m.from_addr}`}><Icon name="mail" size={15} /> Email</a>
    </>}>
      <p className="adm-hint adm-lead-when">{SOURCE[m.channel] ?? m.channel} · {fmtDateTime(m.created_at)}</p>
      {rows.length ? (
        <dl className="adm-fields">
          {rows.map(([k, v]) => (
            <div key={k}><dt>{k.replace(/[_-]/g, " ")}</dt><dd>{v}</dd></div>
          ))}
        </dl>
      ) : (
        <>
          {m.subject && <p><b>{m.subject}</b></p>}
          <p className="adm-lead-body">{m.body}</p>
        </>
      )}
    </Modal>
  );
}
