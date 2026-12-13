"use client";

import { useEffect, useState, type FormEvent } from "react";
import { dhakaDay } from "@/lib/projects";
import { CONTENT_FORMATS, CONTENT_STAGES, SPONSOR_STAGES, contentStage, type WorkspacePage, type WorkspaceRecord } from "@/lib/workspace-records";
import { api, Empty, Field, Icon, Modal } from "./ui";

const INFO = {
  "youtube-content": { title: "Content", name: "Video title", date: "Publish date", create: "New content", icon: "book" },
  sponsorship: { title: "Sponsorship", name: "Sponsor or brand", date: "Deal date", create: "Add sponsorship", icon: "form" },
  "money-paid": { title: "Money I lent", name: "Borrower", date: "Date lent", create: "Add money lent", icon: "form" },
  "money-owed": { title: "My loans", name: "Lender", date: "Due date", create: "Add my loan", icon: "clock" },
} as const;

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const taka = new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 });
const shortDate = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" });
const monthName = new Intl.DateTimeFormat("en", { month: "long", timeZone: "UTC" });

export function WorkspaceRecordsView({ page }: { page: WorkspacePage }) {
  const info = INFO[page];
  const isContent = page === "youtube-content";
  const isSponsor = page === "sponsorship";
  const hasStatus = isContent || isSponsor;
  const [records, setRecords] = useState<WorkspaceRecord[] | null>(null);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [editor, setEditor] = useState<WorkspaceRecord | "new" | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState(isContent ? "Ideas" : "");
  const [deleting, setDeleting] = useState<WorkspaceRecord | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [deleteError, setDeleteError] = useState("");
  const money = (amount: number) => isSponsor ? usd.format(amount / 100) : `৳${taka.format(amount / 100)}`;

  useEffect(() => {
    setStatus(page === "youtube-content" ? "Ideas" : "");
    setQuery("");
    setRecords(null);
    let active = true;
    api<WorkspaceRecord[]>(`workspace/${page}`).then((rows) => {
      if (active) { setRecords(rows); setError(""); }
    }).catch((e: Error) => { if (active) setError(e.message); });
    return () => { active = false; };
  }, [page, refresh]);

  const term = query.trim().toLowerCase();
  const visible = records?.filter((row) => (isContent ? contentStage(row.status) === status : !status || row.status === status)
    && (!term || [row.title, row.notes, row.status, row.format].some((value) => String(value ?? "").toLowerCase().includes(term))));
  const today = dhakaDay();
  const previous = new Date(today.slice(0, 7) + "-01T00:00:00Z");
  previous.setUTCMonth(previous.getUTCMonth() - 1);
  const totals = records?.reduce((sums, row) => {
    if (row.date.slice(0, 7) === today.slice(0, 7)) sums.current++;
    if (row.date.slice(0, 7) === previous.toISOString().slice(0, 7)) sums.previous++;
    sums.paid += row.received;
    if (row.status !== "Repaid") sums.amount += row.amount;
    return sums;
  }, { current: 0, previous: 0, paid: 0, amount: 0 });
  const cards = [
    { label: `${monthName.format(new Date(today))} sponsorships`, value: totals?.current, icon: "calendar" },
    { label: `${monthName.format(previous)} sponsorships`, value: totals?.previous, icon: "clock" },
    { label: "Total sponsorships", value: records?.length, icon: "form" },
    { label: "Earnings received", value: totals && money(totals.paid), icon: "sparkle" },
  ];

  async function remove() {
    if (!deleting || deleteBusy) return;
    setDeleteBusy(true);
    setDeleteError("");
    try {
      await api(`workspace/${page}/${deleting.id}`, { method: "DELETE", body: { revision: deleting.revision } });
      setRecords((current) => current?.filter((item) => item.id !== deleting.id) ?? null);
      setDeleting(null);
    } catch (error) {
      setDeleteError((error as Error).message);
    } finally { setDeleteBusy(false); }
  }

  function saved(record: WorkspaceRecord) {
    setRecords((current) => {
      const others = (current ?? []).filter((item) => item.id !== record.id);
      return [record, ...others];
    });
    if (isContent) setStatus(contentStage(record.status));
    else if (status && status !== record.status) setStatus("");
    setQuery("");
    setEditor(null);
  }

  return (
    <div className="adm-stack adm-project-page">
      <header className="adm-head">
        <div>{hasStatus ? <h1>{info.title}</h1> : <h2>{info.title}</h2>}
          {!hasStatus && totals && <p>{page === "money-paid" ? "Total lent" : "Outstanding"} · {money(totals.amount)}</p>}
        </div>
        <button type="button" className="adm-btn primary" disabled={!records} onClick={() => setEditor("new")}>{info.create}</button>
      </header>
      {isSponsor && <div className="adm-project-summary adm-earnings-summary" aria-label="Sponsorship summary">
        {cards.map(({ label, value, icon }) => <div className="adm-project-stat" key={label}>
          <span className="adm-project-stat-icon tone-green"><Icon name={icon} size={16} /></span>
          <span>{label}</span><strong>{value ?? "—"}</strong>
        </div>)}
      </div>}
      {isContent && <div className="adm-content-filter-row">
        <div className="adm-chips" role="group" aria-label="Filter content">
          {(["Ideas", "Working", "Published"] as const).map((stage) => <button type="button" key={stage}
            className={`adm-chip${status === stage ? " on" : ""}`} aria-pressed={status === stage}
            onClick={() => setStatus(stage)}>{stage}</button>)}
        </div>
        <label className="adm-project-search"><Icon name="search" size={16} />
          <input type="search" aria-label="Search content" placeholder="Search content" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        {visible && <span className="adm-content-count" role="status">{visible.length} of {records?.length ?? 0} contents</span>}
      </div>}
      {isSponsor && <div className="adm-content-filter-row adm-sponsor-filter-row">
        <div className="adm-chips" role="group" aria-label="Filter sponsorships by stage">
          {SPONSOR_STAGES.map((stage) => <button type="button" key={stage}
            className={`adm-chip${status === stage ? " on" : ""}`} aria-pressed={status === stage}
            onClick={() => setStatus(stage)}>{stage} <span className="adm-sponsor-stage-count">{records?.filter((row) => row.status === stage).length ?? 0}</span></button>)}
          <button type="button" className={`adm-chip${status === "" ? " on" : ""}`} aria-pressed={status === ""}
            onClick={() => setStatus("")}>All <span className="adm-sponsor-stage-count">{records?.length ?? 0}</span></button>
        </div>
        <label className="adm-project-search"><Icon name="search" size={16} />
          <input type="search" aria-label="Search sponsorships" placeholder="Search sponsorships" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        {visible && <span className="adm-content-count" role="status">{visible.length} of {records?.length ?? 0} sponsorships</span>}
      </div>}
      <section className="adm-card flush" aria-label={info.title + " records"}>
        {!hasStatus && <div className="adm-project-tools">
          <div className="adm-workspace-filters">
            {visible && <span className="adm-hint" role="status">{visible.length} {visible.length === 1 ? "entry" : "entries"}</span>}
          </div>
          <label className="adm-project-search">
            <Icon name="search" size={16} />
            <input type="search" aria-label={`Search ${info.title.toLowerCase()}`} placeholder="Search records"
              value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
        </div>}
        {error ? <div className="adm-project-empty">
          <p className="adm-error" role="alert">{error}</p>
          <button type="button" className="adm-btn sm" onClick={() => { setError(""); setRefresh((n) => n + 1); }}>Retry</button>
        </div> : visible ? (
          visible.length ? <div className="adm-project-table adm-workspace-table" tabIndex={0} role="region" aria-label="Scrollable records">
            <table>
              <thead><tr>
                <th scope="col">{info.name}</th>
                {hasStatus && <th scope="col">Stage</th>}
                {isContent && <th scope="col">Format</th>}
                <th scope="col">{info.date}</th>
                {!isContent && <th scope="col">{isSponsor ? "Deal value" : "Amount"}</th>}
                {isSponsor && <th scope="col">Received</th>}
                {page === "money-owed" && <th scope="col">Status</th>}
                {!isSponsor && <th scope="col">Notes</th>}
                {hasStatus && <th scope="col">Actions</th>}
              </tr></thead>
              <tbody>{visible.map((record) => <tr key={record.id}>
                <th scope="row"><button type="button" onClick={() => setEditor(record)}>
                  <Icon name={info.icon} size={16} /><span>{record.title}</span>
                </button></th>
                {hasStatus && <td>{isContent
                  ? <button type="button" className="adm-project-status adm-content-stage" onClick={() => setEditor(record)}
                    aria-label={`Change stage for ${record.title}`}>{contentStage(record.status)}</button>
                  : <button type="button" className="adm-project-status adm-content-stage" onClick={() => setEditor(record)}
                    aria-label={`Change stage for ${record.title}`}>{record.status}</button>}</td>}
                {isContent && <td>{record.format}</td>}
                <td>{record.date ? shortDate.format(new Date(record.date)) : "—"}</td>
                {!isContent && <td>{money(record.amount)}</td>}
                {isSponsor && <td>{money(record.received)}</td>}
                {page === "money-owed" && <td>{record.status || "Outstanding"}</td>}
                {!isSponsor && <td className="adm-workspace-note">{record.notes || "—"}</td>}
                {hasStatus && <td className="adm-content-row-actions">
                  <button type="button" className="adm-btn sm" onClick={() => setEditor(record)}>Edit</button>
                  <button type="button" className="adm-btn sm danger" onClick={() => { setDeleteError(""); setDeleting(record); }}>Delete</button>
                </td>}
              </tr>)}</tbody>
            </table>
          </div> : <Empty icon={info.icon} title={records?.length ? "No matching records" : "No records yet"} />
        ) : <div className="adm-project-empty"><div className="adm-skel" role="status" aria-label="Loading records" /></div>}
      </section>
      {deleting && <Modal title={`Delete ${isSponsor ? "sponsorship" : "content"}?`} onClose={() => setDeleting(null)}>
        <div className="adm-stack">
          <p>Delete “{deleting.title}”?</p>
          {deleteError && <p className="adm-error" role="alert">{deleteError}</p>}
          <div className="adm-task-nav">
            <button type="button" className="adm-btn" onClick={() => setDeleting(null)}>Cancel</button>
            <button type="button" className="adm-btn danger" disabled={deleteBusy} onClick={() => void remove()}>{deleteBusy ? "Deleting…" : "Delete"}</button>
          </div>
        </div>
      </Modal>}
      {editor && <RecordEditor page={page} record={editor === "new" ? undefined : editor} save={saved} close={() => setEditor(null)} />}
    </div>
  );
}

export function RecordEditor({ page, record, initialStage, save, close }: {
  page: WorkspacePage;
  record?: WorkspaceRecord;
  initialStage?: string;
  save: (record: WorkspaceRecord) => void;
  close: () => void;
}) {
  const info = INFO[page];
  const isContent = page === "youtube-content";
  const isSponsor = page === "sponsorship";
  const [markPaid, setMarkPaid] = useState(record?.status === "Repaid");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const today = dhakaDay();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    const get = (name: string) => String(fields.get(name) ?? "");
    const cents = (name: string) => Math.round(Number(get(name)) * 100);
    setError("");
    setBusy(true);
    try {
      const saved = await api<WorkspaceRecord>(record ? `workspace/${page}/${record.id}` : `workspace/${page}`, {
        body: {
          title: get("title"), notes: get("notes"), date: get("date"), status: page === "money-owed" && markPaid ? "Repaid" : get("status"),
          format: get("format"), link: get("link"), amount: cents("amount"), received: cents("received"),
          revision: record?.revision,
        },
      });
      save(saved);
    } catch (e) {
      setError((e as Error).message);
    } finally { setBusy(false); }
  }

  return (
    <Modal title={record ? `Edit ${info.title.toLowerCase()} entry` : info.create} onClose={close}>
      <form className="adm-stack" onSubmit={submit}>
        <Field label={info.name}><input name="title" maxLength={160} defaultValue={record?.title} required /></Field>
        {isContent && <Field label="Format">
          <select name="format" aria-label="Format" defaultValue={record?.format}>
            {CONTENT_FORMATS.map((format) => <option key={format}>{format}</option>)}
          </select>
        </Field>}
        {(isContent || isSponsor) && <Field label="Stage">
          <select name="status" aria-label="Stage" defaultValue={isContent ? contentStage(record?.status ?? initialStage ?? "Ideas") : record?.status ?? initialStage}>
            {(isContent ? CONTENT_STAGES : SPONSOR_STAGES).map((stage) => <option key={stage}>{stage}</option>)}
          </select>
        </Field>}
        {!isContent && <Field label={isSponsor ? "Deal value (USD)" : "Amount (BDT)"}>
          <input name="amount" type="number" min={isSponsor ? 0 : ".01"} max={1000000000} step=".01" defaultValue={record ? record.amount / 100 : undefined} required />
        </Field>}
        {isSponsor && <Field label="Received (USD)"><input name="received" type="number" min={0} max={1000000000}
          step=".01" defaultValue={(record?.received ?? 0) / 100} /></Field>}
        {record && page === "money-owed" && <label className="adm-workspace-check">
          <input type="checkbox" checked={markPaid} onChange={(e) => setMarkPaid(e.target.checked)} /> Loan repaid
        </label>}
        <Field label={info.date}>
          <input name="date" type="date" required={isSponsor || page === "money-paid"}
            max={page === "money-paid" ? today : undefined}
            defaultValue={record?.date ?? (isSponsor || page === "money-paid" ? today : "")} />
        </Field>
        {isContent && <Field label="YouTube link"><input name="link" type="url" maxLength={500} defaultValue={record?.link} /></Field>}
        <Field label="Notes"><textarea name="notes" aria-label="Notes" rows={4} maxLength={12000}
          placeholder={isContent ? "Hook, outline or production notes" : isSponsor ? "Deliverables or payment terms" : "Reason or reference"} defaultValue={record?.notes} /></Field>
        {error && <p className="adm-error" role="alert">{error}</p>}
        <button type="submit" className="adm-btn primary self-start" disabled={busy}>{busy ? "Saving…" : "Save entry"}</button>
      </form>
    </Modal>
  );
}
