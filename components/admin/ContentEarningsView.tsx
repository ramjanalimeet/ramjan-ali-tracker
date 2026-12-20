"use client";

import { useEffect, useState, type FormEvent } from "react";
import { BDT_PER_USD, dhakaDay } from "@/lib/projects";
import { EARNING_SOURCES, earningSource, earningState, type EarningSource, type WorkspaceRecord } from "@/lib/workspace-records";
import { api, Empty, Field, Icon, Modal } from "./ui";
import { ConfirmDelete } from "./ConfirmDelete";
import { RowMenu } from "./LoansView";

/** Content earnings (AdSense, sponsorships, Facebook…). Stored as "sponsorship" workspace records, so they count in Overview income. */
const PAGE = "workspace/sponsorship";
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const usdExact = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const money = (cents: number) => (cents % 100 ? usdExact : usd).format(cents / 100);
const taka = (cents: number) => `৳${new Intl.NumberFormat("en-BD", { maximumFractionDigits: 0 }).format(cents / 100 * BDT_PER_USD)}`;
const shortDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const monthName = new Intl.DateTimeFormat("en", { month: "long", timeZone: "UTC" });

const SOURCE_STYLE: Record<EarningSource, { tone: string; mark: string }> = {
  "YouTube AdSense": { tone: "youtube", mark: "YT" },
  Sponsorship: { tone: "sponsor", mark: "SP" },
  Facebook: { tone: "facebook", mark: "FB" },
  Affiliate: { tone: "affiliate", mark: "AF" },
};
const STATE_TONE = { Received: "done", Partial: "working", Pending: "idea" } as const;

function SourceMark({ source, card }: { source: EarningSource; card?: boolean }) {
  const { tone, mark } = SOURCE_STYLE[source];
  return <span className={`${card ? "adm-project-stat-icon " : ""}adm-earn-mark tone-${tone}`} aria-hidden>{mark}</span>;
}

export function ContentEarningsView() {
  const [records, setRecords] = useState<WorkspaceRecord[] | null>(null);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [editor, setEditor] = useState<WorkspaceRecord | "new" | null>(null);
  const [deleting, setDeleting] = useState<WorkspaceRecord | null>(null);
  const [selectedMonth, setSelectedMonth] = useState(() => dhakaDay().slice(0, 7));
  const [yearMode, setYearMode] = useState(true); // opens on the whole year; clicking the month switches to monthly
  const [selectedYear, setSelectedYear] = useState(() => Number(dhakaDay().slice(0, 4)));

  useEffect(() => {
    let active = true;
    api<WorkspaceRecord[]>(PAGE).then((rows) => { if (active) { setRecords(rows); setError(""); } })
      .catch((e: Error) => { if (active) setError(e.message); });
    return () => { active = false; };
  }, [refresh]);

  const sourceOf = (row: WorkspaceRecord) => earningSource(row.format);
  const inPeriod = (row: WorkspaceRecord) => yearMode ? row.date.startsWith(`${selectedYear}-`) : row.date.startsWith(`${selectedMonth}-`);
  const monthLabel = new Date(`${selectedMonth}-01T00:00:00Z`).toLocaleDateString("en-US", { month: "long", year: "numeric", timeZone: "UTC" });
  const periodLabel = yearMode ? String(selectedYear) : monthLabel;
  const periodName = yearMode ? String(selectedYear) : new Date(`${selectedMonth}-01T00:00:00Z`).toLocaleDateString("en-US", { month: "long", timeZone: "UTC" });
  const shiftMonth = (offset: number) => {
    const [year, month] = selectedMonth.split("-").map(Number);
    const date = new Date(Date.UTC(year, month - 1 + offset, 1));
    setSelectedMonth(date.toISOString().slice(0, 7));
    setSelectedYear(date.getUTCFullYear());
  };

  const bySource = records?.reduce((totals, row) => {
    if (inPeriod(row)) totals[sourceOf(row)] = (totals[sourceOf(row)] ?? 0) + row.received;
    return totals;
  }, {} as Partial<Record<EarningSource, number>>);
  const periodTotal = bySource && Object.values(bySource).reduce((sum, cents) => sum + (cents ?? 0), 0);
  // The period filter drives the cards only; the list always shows every transaction, newest first.
  const visible = records?.slice().sort((a, b) => (b.date || "").localeCompare(a.date || ""));

  function put(record: WorkspaceRecord) {
    setRecords((current) => current?.some((item) => item.id === record.id)
      ? current.map((item) => item.id === record.id ? record : item) : [record, ...(current ?? [])]);
  }

  async function markReceived(record: WorkspaceRecord) {
    setActionError("");
    try {
      put(await api<WorkspaceRecord>(`${PAGE}/${record.id}`, { body: { title: record.title, notes: record.notes, date: record.date,
        status: "", format: sourceOf(record), link: "", amount: record.amount, received: record.amount, revision: record.revision } }));
    } catch (e) { setActionError((e as Error).message); setRefresh((n) => n + 1); }
  }

  return (
    <div className="adm-stack adm-project-page adm-yt adm-earn">
      <header className="adm-head">
        <div><h1>Content Earnings</h1><p className="adm-hint">YouTube AdSense, sponsorships, Facebook and every other content income</p></div>
        <div className="adm-earn-head-actions">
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
          <button type="button" className="adm-btn primary" disabled={!records} onClick={() => setEditor("new")}><Icon name="plus" size={15} /> Add earning</button>
        </div>
      </header>

      <div className="adm-project-summary adm-compact-stats adm-earn-cards" aria-label={`${periodLabel} earnings by source`}>
        {EARNING_SOURCES.map((name) => <div className="adm-project-stat" key={name} title={`${name} · received in ${periodLabel}`}>
          <SourceMark source={name} card />
          <span>{name}</span><strong>{bySource ? money(bySource[name] ?? 0) : "—"}</strong>
        </div>)}
        <div className="adm-project-stat" title={`All content income received in ${periodLabel}`}>
          <span className="adm-project-stat-icon tone-green"><Icon name="form" size={16} /></span>
          <span>Total {periodName} income</span><strong>{periodTotal === undefined ? "—" : money(periodTotal)}</strong>
        </div>
        <div className="adm-project-stat" title={`${periodLabel} income in Taka · fixed rate ৳${BDT_PER_USD} per USD`}>
          <span className="adm-project-stat-icon tone-green"><Icon name="swap" size={16} /></span>
          <span>{periodName} in BDT</span><strong>{periodTotal === undefined ? "—" : taka(periodTotal)}</strong>
        </div>
      </div>

      {actionError && <p className="adm-error" role="alert">{actionError}</p>}

      <section className="adm-card flush" aria-label="All transactions">
        {error ? <div className="adm-project-empty">
          <p className="adm-error" role="alert">{error}</p>
          <button type="button" className="adm-btn sm" onClick={() => { setError(""); setRefresh((n) => n + 1); }}>Retry</button>
        </div> : !visible ? <div className="adm-project-empty"><div className="adm-skel" role="status" aria-label="Loading" /></div>
          : !visible.length ? <Empty icon="form" title="No earnings yet">
            {!records?.length && "Add your first AdSense payout, sponsorship or Facebook payment."}
          </Empty>
          : <div className="adm-project-table adm-sponsor-table adm-stack-table" tabIndex={0} role="region" aria-label="All transactions">
            <table>
              <thead><tr>
                <th scope="col">Earning</th><th scope="col">Source</th><th scope="col">Date</th>
                <th scope="col" className="adm-num-cell">Amount</th><th scope="col">Status</th><th scope="col"><span className="sr-only">Actions</span></th>
              </tr></thead>
              <tbody>{visible.map((record) => {
                const name = sourceOf(record);
                const state = earningState(record);
                return <tr key={record.id}>
                  <th scope="row"><button type="button" onClick={() => setEditor(record)}>
                    <SourceMark source={name} />
                    <span className="adm-sponsor-name"><b>{record.title}</b>{record.notes && <small>{record.notes}</small>}</span>
                  </button></th>
                  <td data-label="Source">{name}</td>
                  <td data-label="Date">{record.date ? shortDate.format(new Date(record.date)) : "—"}</td>
                  <td data-label="Amount" className="adm-num-cell"><b>{money(record.amount)}</b></td>
                  <td data-label="Status"><span className={`adm-yt-stage tone-${STATE_TONE[state]}`}>
                    {state === "Partial" ? `${money(record.received)} received` : state}</span></td>
                  <td className="adm-content-row-actions adm-stack-full">
                    <RowMenu label={`Actions for ${record.title}`} items={[
                      ...(state !== "Received" ? [{ label: "Mark received", icon: "check", run: () => void markReceived(record) }] : []),
                      { label: "Edit", icon: "form", run: () => setEditor(record) },
                      { label: "Delete", icon: "trash", danger: true, run: () => setDeleting(record) },
                    ]} />
                  </td>
                </tr>;
              })}</tbody>
            </table>
          </div>}
      </section>

      {deleting && <ConfirmDelete title="Delete earning?" close={() => setDeleting(null)} onConfirm={async () => {
        await api(`${PAGE}/${deleting.id}`, { method: "DELETE", body: { revision: deleting.revision } });
        setRecords((current) => current?.filter((item) => item.id !== deleting.id) ?? null);
        setDeleting(null);
      }}>This removes <b>{deleting.title}</b>.</ConfirmDelete>}
      {editor && <EarningEditor record={editor === "new" ? undefined : editor} 
        close={() => setEditor(null)} save={(record) => { put(record); setEditor(null); }} />}
    </div>
  );
}

type Payment = "Received" | "Pending" | "Partial";

function EarningEditor({ record, defaultSource, save, close }: {
  record?: WorkspaceRecord; defaultSource?: EarningSource; save: (record: WorkspaceRecord) => void; close: () => void;
}) {
  const [source, setSource] = useState<EarningSource>(record ? earningSource(record.format) : defaultSource ?? "YouTube AdSense");
  const [payment, setPayment] = useState<Payment>(record ? earningState(record) : "Received");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    const get = (name: string) => String(fields.get(name) ?? "");
    const amount = Math.round(Number(get("amount")) * 100);
    const received = payment === "Received" ? amount : payment === "Pending" ? 0 : Math.min(amount, Math.round(Number(get("received")) * 100));
    setError("");
    setBusy(true);
    try {
      save(await api<WorkspaceRecord>(record ? `${PAGE}/${record.id}` : PAGE, {
        body: { title: get("title"), notes: get("notes"), date: get("date"), status: "", format: source, link: "",
          amount, received, revision: record?.revision },
      }));
    } catch (e) { setError((e as Error).message); } finally { setBusy(false); }
  }

  const placeholder = source === "YouTube AdSense" ? "e.g. AdSense payout · November" : source === "Sponsorship" ? "e.g. Notion" : source === "Facebook" ? "e.g. Facebook payout · November" : "e.g. Payment name";
  return (
    <Modal title={record ? "Edit earning" : "Add earning"} onClose={close}>
      <form className="adm-stack" onSubmit={submit}>
        <Field label="Source">
          <div className="adm-earn-source-pick" role="radiogroup" aria-label="Source">
            {EARNING_SOURCES.map((name) => <button type="button" role="radio" aria-checked={source === name} key={name}
              className={source === name ? "on" : ""} onClick={() => setSource(name)}><SourceMark source={name} />{name}</button>)}
          </div>
        </Field>
        <Field label={source === "Sponsorship" ? "Brand" : "Title"}><input name="title" maxLength={160} defaultValue={record?.title} required autoFocus={!record} placeholder={placeholder} /></Field>
        <div className="adm-grid2">
          <Field label="Date"><input name="date" type="date" required defaultValue={record?.date ?? dhakaDay()} /></Field>
          <Field label="Amount (USD)"><input name="amount" type="number" min=".01" max={1000000000} step=".01" required defaultValue={record ? record.amount / 100 : undefined} /></Field>
          <Field label="Payment">
            <select aria-label="Payment" value={payment} onChange={(e) => setPayment(e.target.value as Payment)}>
              <option value="Received">Received</option>
              <option value="Pending">Not received yet</option>
              <option value="Partial">Partly received</option>
            </select>
          </Field>
          {payment === "Partial" && <Field label="Received so far (USD)"><input name="received" type="number" min={0} max={1000000000} step=".01"
            required defaultValue={record ? record.received / 100 : undefined} /></Field>}
        </div>
        <Field label="Notes"><textarea name="notes" aria-label="Notes" rows={3} maxLength={12000} placeholder="Deliverables, payout details or reference" defaultValue={record?.notes} /></Field>
        {error && <p className="adm-error" role="alert">{error}</p>}
        <div className="adm-task-nav">
          <button type="button" className="adm-btn" onClick={close}>Cancel</button>
          <button type="submit" className="adm-btn primary" disabled={busy}>{busy ? "Saving…" : record ? "Save" : "Add earning"}</button>
        </div>
      </form>
    </Modal>
  );
}
