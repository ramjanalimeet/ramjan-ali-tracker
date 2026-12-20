"use client";

import { useEffect, useState, type FormEvent } from "react";
import { dhakaDay } from "@/lib/projects";
import { EARNING_SOURCES, earningSource, earningState, type EarningSource, type WorkspaceRecord } from "@/lib/workspace-records";
import { api, Empty, Field, Icon, Modal } from "./ui";
import { ConfirmDelete } from "./ConfirmDelete";
import { RowMenu } from "./LoansView";

/** Content earnings (AdSense, sponsorships, Facebook…). Stored as "sponsorship" workspace records, so they count in Overview income. */
const PAGE = "workspace/sponsorship";
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const usdExact = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const money = (cents: number) => (cents % 100 ? usdExact : usd).format(cents / 100);
const shortDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const monthName = new Intl.DateTimeFormat("en", { month: "long", timeZone: "UTC" });

const SOURCE_STYLE: Record<EarningSource, { tone: string; mark: string }> = {
  "YouTube AdSense": { tone: "youtube", mark: "YT" },
  Sponsorship: { tone: "sponsor", mark: "SP" },
  Facebook: { tone: "facebook", mark: "FB" },
  TikTok: { tone: "tiktok", mark: "TT" },
  Affiliate: { tone: "affiliate", mark: "AF" },
  Other: { tone: "other", mark: "•" },
};
const STATE_TONE = { Received: "done", Partial: "working", Pending: "idea" } as const;

function SourceMark({ source }: { source: EarningSource }) {
  const { tone, mark } = SOURCE_STYLE[source];
  return <span className={`adm-earn-mark tone-${tone}`} aria-hidden>{mark}</span>;
}

export function ContentEarningsView() {
  const [records, setRecords] = useState<WorkspaceRecord[] | null>(null);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [editor, setEditor] = useState<WorkspaceRecord | "new" | null>(null);
  const [deleting, setDeleting] = useState<WorkspaceRecord | null>(null);
  const [source, setSource] = useState<EarningSource | "">("");
  const [query, setQuery] = useState("");

  useEffect(() => {
    let active = true;
    api<WorkspaceRecord[]>(PAGE).then((rows) => { if (active) { setRecords(rows); setError(""); } })
      .catch((e: Error) => { if (active) setError(e.message); });
    return () => { active = false; };
  }, [refresh]);

  const today = dhakaDay();
  const thisMonth = today.slice(0, 7);
  const thisYear = today.slice(0, 4);
  const term = query.trim().toLowerCase();
  const sourceOf = (row: WorkspaceRecord) => earningSource(row.format);

  const totals = records?.reduce((t, row) => {
    if (row.date.slice(0, 7) === thisMonth) t.month += row.received;
    if (row.date.slice(0, 4) === thisYear) t.year += row.received;
    t.all += row.received;
    t.due += Math.max(0, row.amount - row.received);
    if (row.date.slice(0, 4) === thisYear) t.bySource[sourceOf(row)] = (t.bySource[sourceOf(row)] ?? 0) + row.received;
    return t;
  }, { month: 0, year: 0, all: 0, due: 0, bySource: {} as Partial<Record<EarningSource, number>> });
  const breakdown = EARNING_SOURCES.map((name) => ({ name, cents: totals?.bySource[name] ?? 0 }))
    .filter((item) => item.cents > 0).sort((a, b) => b.cents - a.cents);
  const breakdownMax = Math.max(1, ...breakdown.map((item) => item.cents));

  const cards = [
    { label: `${monthName.format(new Date(today))} earnings`, value: totals && money(totals.month), icon: "calendar", tone: "green" },
    { label: `${thisYear} earnings`, value: totals && money(totals.year), icon: "sparkle", tone: "green" },
    { label: "All-time earnings", value: totals && money(totals.all), icon: "form", tone: "neutral" },
    { label: "Still to receive", value: totals && money(totals.due), icon: "clock", tone: "amber" },
  ];

  const count = (name: EarningSource) => records?.filter((row) => sourceOf(row) === name).length ?? 0;
  const visible = records?.filter((row) => (!source || sourceOf(row) === source)
    && (!term || [row.title, row.notes, sourceOf(row)].some((value) => value.toLowerCase().includes(term))))
    .sort((a, b) => (b.date || "").localeCompare(a.date || ""));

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
        <button type="button" className="adm-btn primary" disabled={!records} onClick={() => setEditor("new")}><Icon name="plus" size={15} /> Add earning</button>
      </header>

      <div className="adm-project-summary adm-compact-stats adm-yt-stats" aria-label="Content earnings summary">
        {cards.map(({ label, value, icon, tone }) => <div className="adm-project-stat" key={label}>
          <span className={`adm-project-stat-icon tone-${tone}`}><Icon name={icon} size={16} /></span>
          <span>{label}</span><strong>{value ?? "—"}</strong>
        </div>)}
      </div>

      {breakdown.length > 0 && <section className="adm-card adm-earn-sources" aria-label={`${thisYear} earnings by source`}>
        <h2>{thisYear} by source</h2>
        <ul>{breakdown.map(({ name, cents }) => <li key={name}>
          <SourceMark source={name} />
          <span className="adm-earn-source-name">{name}</span>
          <i className="adm-earn-bar" aria-hidden><i className={`tone-${SOURCE_STYLE[name].tone}`} style={{ width: `${Math.max(3, cents / breakdownMax * 100)}%` }} /></i>
          <b>{money(cents)}</b>
          <small>{totals?.year ? Math.round(cents / totals.year * 100) : 0}%</small>
        </li>)}</ul>
      </section>}

      <div className="adm-yt-toolbar">
        <div className="adm-chips" role="group" aria-label="Filter by source">
          <button type="button" className={`adm-chip${source === "" ? " on" : ""}`} aria-pressed={source === ""}
            onClick={() => setSource("")}>All <span className="adm-sponsor-stage-count">{records?.length ?? 0}</span></button>
          {EARNING_SOURCES.map((name) => <button type="button" key={name} className={`adm-chip${source === name ? " on" : ""}`}
            aria-pressed={source === name} onClick={() => setSource(name)}>
            {name} <span className="adm-sponsor-stage-count">{count(name)}</span></button>)}
        </div>
        <label className="adm-project-search"><Icon name="search" size={16} />
          <input type="search" aria-label="Search earnings" placeholder="Search earnings" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      </div>

      {actionError && <p className="adm-error" role="alert">{actionError}</p>}

      <section className="adm-card flush" aria-label="Earnings list">
        {error ? <div className="adm-project-empty">
          <p className="adm-error" role="alert">{error}</p>
          <button type="button" className="adm-btn sm" onClick={() => { setError(""); setRefresh((n) => n + 1); }}>Retry</button>
        </div> : !visible ? <div className="adm-project-empty"><div className="adm-skel" role="status" aria-label="Loading" /></div>
          : !visible.length ? <Empty icon="form" title={records?.length ? (term ? "Nothing matches your search" : `No ${source} earnings yet`) : "No earnings yet"}>
            {!records?.length && "Add your first AdSense payout, sponsorship or Facebook payment."}
          </Empty>
          : <div className="adm-project-table adm-sponsor-table adm-stack-table" tabIndex={0} role="region" aria-label="Content earnings">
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
      {editor && <EarningEditor record={editor === "new" ? undefined : editor} defaultSource={source || undefined}
        close={() => setEditor(null)} save={(record) => { put(record); setQuery(""); setEditor(null); }} />}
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
