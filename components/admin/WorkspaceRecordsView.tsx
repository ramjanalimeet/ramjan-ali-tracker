"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import { dhakaDay } from "@/lib/projects";
import { CONTENT_FORMATS, CONTENT_STAGES, SPONSOR_STAGES, contentStage, type WorkspacePage, type WorkspaceRecord } from "@/lib/workspace-records";
import { api, Empty, Field, Icon, Modal } from "./ui";
import { ConfirmDelete } from "./ConfirmDelete";
import { RowMenu } from "./LoansView";
import { ResearchBoard, VideoResearch, saveVideoResearch, type ResearchPreview } from "./ResearchBoard";

const INFO = {
  "youtube-content": { title: "Content", name: "Video title", date: "Publish date", create: "New video", icon: "video" },
  sponsorship: { title: "Sponsorship", name: "Sponsor or brand", date: "Deal date", create: "Add sponsorship", icon: "form" },
  "money-paid": { title: "Money I lent", name: "Borrower", date: "Date lent", create: "Add money lent", icon: "form" },
  "money-owed": { title: "My loans", name: "Lender", date: "Due date", create: "Add my loan", icon: "clock" },
} as const;

const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const usdExact = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const taka = new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 });
const shortDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" });
const monthName = new Intl.DateTimeFormat("en", { month: "long", timeZone: "UTC" });

const STAGE_TONE: Record<string, string> = {
  Ideas: "idea", Working: "working", Published: "done",
  "In discussion": "idea", Confirmed: "working", Delivered: "blue", Closed: "done",
};
const FORMAT_ICON: Record<string, string> = { Video: "video", Short: "play", Live: "sparkle" };
const daysBetween = (from: string, to: string) => Math.round((Date.parse(to) - Date.parse(from)) / 86_400_000);

function whenLabel(date: string, today: string) {
  if (!date) return "";
  const days = daysBetween(today, date);
  if (days === 0) return "Today";
  if (days === 1) return "Tomorrow";
  if (days === -1) return "Yesterday";
  if (days > 1 && days <= 14) return `In ${days} days`;
  if (days < -1 && days >= -14) return `${-days} days ago`;
  return "";
}

function saveRecord(page: WorkspacePage, record: WorkspaceRecord, patch: Partial<WorkspaceRecord>) {
  const next = { ...record, ...patch };
  return api<WorkspaceRecord>(`workspace/${page}/${record.id}`, {
    body: { title: next.title, notes: next.notes, date: next.date, status: next.status, format: next.format || "Video",
      link: next.link, amount: next.amount, received: next.received, revision: record.revision },
  });
}

export function WorkspaceRecordsView({ page }: { page: WorkspacePage }) {
  const info = INFO[page];
  const isContent = page === "youtube-content";
  const isSponsor = page === "sponsorship";
  const stages: readonly string[] = isContent ? CONTENT_STAGES : SPONSOR_STAGES;
  const [records, setRecords] = useState<WorkspaceRecord[] | null>(null);
  const [error, setError] = useState("");
  const [actionError, setActionError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [editor, setEditor] = useState<WorkspaceRecord | "new" | null>(null);
  const [query, setQuery] = useState("");
  const [status, setStatus] = useState(isContent ? "Ideas" : "");
  const [deleting, setDeleting] = useState<WorkspaceRecord | null>(null);
  const [research, setResearch] = useState(false);
  const [researchCount, setResearchCount] = useState<number | null>(null);
  const countResearch = useCallback((n: number) => setResearchCount(n), []);
  const money = (amount: number) => isSponsor ? (amount % 100 ? usdExact : usd).format(amount / 100) : `৳${taka.format(amount / 100)}`;

  useEffect(() => {
    setStatus(page === "youtube-content" ? "Ideas" : "");
    setQuery("");
    setRecords(null);
    let active = true;
    api<WorkspaceRecord[]>(`workspace/${page}`).then((rows) => {
      if (active) { setRecords(rows.map((row) => isContent ? { ...row, status: contentStage(row.status) } : row)); setError(""); }
    }).catch((e: Error) => { if (active) setError(e.message); });
    if (page === "youtube-content") api<unknown[]>("research").then((rows) => { if (active) setResearchCount(rows.length); }).catch(() => {});
    return () => { active = false; };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [page, refresh]);

  const today = dhakaDay();
  const thisMonth = today.slice(0, 7);
  const term = query.trim().toLowerCase();
  const count = (stage: string) => records?.filter((row) => row.status === stage).length ?? 0;
  const visible = records?.filter((row) => (!status || row.status === status)
    && (!term || [row.title, row.notes, row.status, row.format].some((value) => String(value ?? "").toLowerCase().includes(term))))
    .sort((a, b) => {
      // Work in progress: soonest publish date first (undated last). Everything else: newest first.
      if (isContent && a.status === "Working" && b.status === "Working") return (a.date || "9999").localeCompare(b.date || "9999");
      return (b.date || "").localeCompare(a.date || "");
    });

  const prev = new Date(thisMonth + "-01T00:00:00Z");
  prev.setUTCMonth(prev.getUTCMonth() - 1);
  const prevMonth = prev.toISOString().slice(0, 7);
  const sums = records?.reduce((t, row) => {
    if (row.date.slice(0, 7) === thisMonth) t.month++;
    if (row.date.slice(0, 7) === prevMonth) t.prevMonth++;
    if (row.status === "Published" && row.date.slice(0, 7) === thisMonth) t.publishedMonth++;
    t.received += row.received;
    if (row.status !== "Closed") t.pipeline += row.amount;
    if (row.status === "Confirmed" || row.status === "Delivered") t.due += Math.max(0, row.amount - row.received);
    return t;
  }, { month: 0, prevMonth: 0, publishedMonth: 0, received: 0, pipeline: 0, due: 0 });
  const month = monthName.format(new Date(today));
  const cards = isContent ? [
    { label: "Ideas", value: count("Ideas"), detail: "Waiting to be made", icon: "sparkle", tone: "amber" },
    { label: "In production", value: count("Working"), detail: "Scripting, filming, editing", icon: "clock", tone: "blue" },
    { label: "Published", value: count("Published"), detail: "All time", icon: "video", tone: "green" },
    { label: `Published in ${month}`, value: sums?.publishedMonth, detail: "This month", icon: "calendar", tone: "neutral" },
  ] : [
    { label: `${month} sponsorships`, value: sums?.month, detail: "This month", icon: "calendar", tone: "green" },
    { label: `${monthName.format(prev)} sponsorships`, value: sums?.prevMonth, detail: "Last month", icon: "clock", tone: "neutral" },
    { label: "Total sponsorships", value: records?.length, detail: sums ? `${money(sums.due)} still to receive` : "", icon: "form", tone: "blue" },
    { label: "Earnings received", value: sums && money(sums.received), detail: "All time", icon: "sparkle", tone: "green" },
  ];

  function put(record: WorkspaceRecord) {
    setRecords((current) => current?.some((item) => item.id === record.id)
      ? current.map((item) => item.id === record.id ? record : item) : [record, ...(current ?? [])]);
  }

  async function quick(record: WorkspaceRecord, patch: Partial<WorkspaceRecord>) {
    setActionError("");
    try { put(await saveRecord(page, record, patch)); }
    catch (e) { setActionError((e as Error).message); setRefresh((n) => n + 1); }
  }

  function saved(record: WorkspaceRecord) {
    put(record);
    if (status && status !== record.status) setStatus(record.status);
    setQuery("");
    setEditor(null);
  }

  const nextStage = (stage: string) => stages[stages.indexOf(stage) + 1];

  return (
    <div className="adm-stack adm-project-page adm-yt">
      <header className="adm-head">
        <div><h1>{info.title}</h1><p className="adm-hint">{isContent ? "Plan, make and publish your YouTube videos" : "Brand deals and their payments"}</p></div>
        <button type="button" className="adm-btn primary" disabled={!records} onClick={() => setEditor("new")}><Icon name="plus" size={15} /> {info.create}</button>
      </header>

      <div className="adm-project-summary adm-compact-stats adm-yt-stats" aria-label={`${info.title} summary`}>
        {cards.map(({ label, value, detail, icon, tone }) => <div className="adm-project-stat" key={label}>
          <span className={`adm-project-stat-icon tone-${tone}`}><Icon name={icon} size={16} /></span>
          <span>{label}</span><strong>{value ?? "—"}</strong><small>{detail}</small>
        </div>)}
      </div>

      <div className="adm-yt-toolbar">
        <div className="adm-chips" role="group" aria-label={`Filter ${info.title.toLowerCase()} by stage`}>
          {stages.map((stage) => <button type="button" key={stage} className={`adm-chip${!research && status === stage ? " on" : ""}`}
            aria-pressed={!research && status === stage} onClick={() => { setResearch(false); setStatus(stage); }}>
            <i className={`adm-yt-dot tone-${STAGE_TONE[stage]}`} />{stage} <span className="adm-sponsor-stage-count">{count(stage)}</span></button>)}
          <button type="button" className={`adm-chip${!research && status === "" ? " on" : ""}`} aria-pressed={!research && status === ""}
            onClick={() => { setResearch(false); setStatus(""); }}>All <span className="adm-sponsor-stage-count">{records?.length ?? 0}</span></button>
          {isContent && <>
            <i className="adm-chip-sep" aria-hidden />
            <button type="button" className={`adm-chip${research ? " on" : ""}`} aria-pressed={research} onClick={() => setResearch(true)}>
              <Icon name="link" size={13} /> Research {researchCount !== null && <span className="adm-sponsor-stage-count">{researchCount}</span>}</button>
          </>}
        </div>
        <label className="adm-project-search"><Icon name="search" size={16} />
          <input type="search" aria-label={`Search ${info.title.toLowerCase()}`} placeholder={research ? "Search research" : isContent ? "Search videos" : "Search brands"} value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
      </div>

      {actionError && <p className="adm-error" role="alert">{actionError}</p>}

      {research ? <ResearchBoard query={query} onCount={countResearch} /> : <section className="adm-card flush" aria-label={`${info.title} list`}>
        {error ? <div className="adm-project-empty">
          <p className="adm-error" role="alert">{error}</p>
          <button type="button" className="adm-btn sm" onClick={() => { setError(""); setRefresh((n) => n + 1); }}>Retry</button>
        </div> : !visible ? <div className="adm-project-empty"><div className="adm-skel" role="status" aria-label="Loading" /></div>
          : !visible.length ? <Empty icon={info.icon} title={records?.length ? (term ? "Nothing matches your search" : `Nothing in ${status || "this view"}`) : isContent ? "No videos yet" : "No sponsorships yet"}>
            {!records?.length && (isContent ? "Add your first video idea to start planning." : "Add a brand deal to track its stage and payments.")}
          </Empty>
          : isSponsor ? <div className="adm-project-table adm-sponsor-table adm-stack-table" tabIndex={0} role="region" aria-label="Sponsorships">
            <table>
              <thead><tr>
                <th scope="col">{info.name}</th><th scope="col">Stage</th><th scope="col">{info.date}</th>
                <th scope="col" className="adm-num-cell">Deal value</th><th scope="col">Received</th><th scope="col"><span className="sr-only">Actions</span></th>
              </tr></thead>
              <tbody>{visible.map((record) => {
                const paid = record.amount ? Math.min(1, record.received / record.amount) : 0;
                return <tr key={record.id}>
                  <th scope="row"><button type="button" onClick={() => setEditor(record)}>
                    <span className={`adm-sponsor-logo tone-${STAGE_TONE[record.status] ?? "idea"}`}>{record.title.trim().charAt(0).toUpperCase() || "?"}</span>
                    <span className="adm-sponsor-name"><b>{record.title}</b>{record.notes && <small>{record.notes}</small>}</span>
                  </button></th>
                  <td data-label="Stage"><button type="button" className={`adm-yt-stage tone-${STAGE_TONE[record.status] ?? "idea"}`} onClick={() => setEditor(record)}
                    aria-label={`Change stage for ${record.title}`}>{record.status}</button></td>
                  <td data-label={info.date}>{record.date ? shortDate.format(new Date(record.date)) : "—"}</td>
                  <td data-label="Deal value" className="adm-num-cell"><b>{money(record.amount)}</b></td>
                  <td data-label="Received"><div className="adm-sponsor-paid">
                    <span>{record.amount && record.received >= record.amount ? "Paid in full" : money(record.received)}</span>
                    <i className="adm-yt-paid" aria-hidden><i style={{ width: `${paid * 100}%` }} /></i>
                  </div></td>
                  <td className="adm-content-row-actions adm-stack-full">
                    <button type="button" className="adm-btn sm" onClick={() => setEditor(record)}>Edit</button>
                    <button type="button" className="adm-btn sm danger" onClick={() => setDeleting(record)}>Delete</button>
                  </td>
                </tr>;
              })}</tbody>
            </table>
          </div>
          : <ul className="adm-yt-list">
            {visible.map((record) => {
              const when = whenLabel(record.date, today);
              const late = isContent && record.status === "Working" && record.date && record.date < today;
              const paid = record.amount ? Math.min(1, record.received / record.amount) : 0;
              const next = nextStage(record.status);
              return <li key={record.id}>
                <span className={`adm-yt-icon tone-${STAGE_TONE[record.status] ?? "idea"}`}><Icon name={isContent ? FORMAT_ICON[record.format] ?? "video" : "sparkle"} size={17} /></span>
                <button type="button" className="adm-yt-main" onClick={() => setEditor(record)} aria-label={`Edit ${record.title}`}>
                  <b>{record.title}</b>
                  <span className="adm-yt-meta">
                    {isContent && <span>{record.format || "Video"}</span>}
                    {record.date && <span className={late ? "late" : ""}>{isContent ? (record.status === "Published" ? "Published " : "Publish ") : ""}{shortDate.format(new Date(record.date))}{when && ` · ${late ? "overdue" : when}`}</span>}
                    {record.notes && <span className="adm-yt-note">{record.notes}</span>}
                  </span>
                </button>
                {isSponsor && <div className="adm-yt-money">
                  <b>{money(record.amount)}</b>
                  <span>{record.received >= record.amount && record.amount ? "Fully paid" : `${money(record.received)} received`}</span>
                  <i className="adm-yt-paid" aria-hidden><i style={{ width: `${paid * 100}%` }} /></i>
                </div>}
                <span className={`adm-yt-stage tone-${STAGE_TONE[record.status] ?? "idea"}`}>{record.status}</span>
                <RowMenu label={`Actions for ${record.title}`} items={[
                  ...(next ? [{ label: `Move to ${next}`, icon: "right", run: () => void quick(record, { status: next, ...(isContent && next === "Published" && !record.date ? { date: today } : {}) }) }] : []),
                  ...(isSponsor && record.received < record.amount ? [{ label: "Mark fully paid", icon: "check", run: () => void quick(record, { received: record.amount }) }] : []),
                  ...(isContent && record.link ? [{ label: "Open on YouTube", icon: "link", run: () => window.open(record.link, "_blank", "noopener") }] : []),
                  { label: "Edit", icon: "form", run: () => setEditor(record) },
                  { label: "Delete", icon: "trash", danger: true, run: () => setDeleting(record) },
                ]} />
              </li>;
            })}
          </ul>}
      </section>}

      {deleting && <ConfirmDelete title={`Delete ${isSponsor ? "sponsorship" : "video"}?`} close={() => setDeleting(null)} onConfirm={async () => {
        await api(`workspace/${page}/${deleting.id}`, { method: "DELETE", body: { revision: deleting.revision } });
        setRecords((current) => current?.filter((item) => item.id !== deleting.id) ?? null);
        setDeleting(null);
      }}>This removes <b>{deleting.title}</b>.</ConfirmDelete>}
      {editor && <RecordEditor page={page} record={editor === "new" ? undefined : editor} defaultStage={status || undefined} save={saved} close={() => setEditor(null)} />}
    </div>
  );
}

function RecordEditor({ page, record, defaultStage, save, close }: {
  page: WorkspacePage;
  record?: WorkspaceRecord;
  defaultStage?: string;
  save: (record: WorkspaceRecord) => void;
  close: () => void;
}) {
  const info = INFO[page];
  const isContent = page === "youtube-content";
  const isSponsor = page === "sponsorship";
  const [markPaid, setMarkPaid] = useState(record?.status === "Repaid");
  const [pendingResearch, setPendingResearch] = useState<ResearchPreview[]>([]);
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
      if (isContent && !record && pendingResearch.length) {
        try { await saveVideoResearch(saved.id, pendingResearch); }
        catch { /* the video is saved; its research can be added again from the popup */ }
      }
      save(saved);
    } catch (e) {
      setError((e as Error).message);
    } finally { setBusy(false); }
  }

  return (
    <Modal title={record ? (isContent ? "Edit video" : isSponsor ? "Edit deal" : "Edit entry") : info.create} onClose={close}>
      <form className="adm-stack" onSubmit={submit}>
        <Field label={info.name}><input name="title" maxLength={160} defaultValue={record?.title} required autoFocus={!record}
          placeholder={isContent ? "e.g. How I grew to 100k subscribers" : "e.g. Notion"} /></Field>
        <div className="adm-grid2">
          {isContent && <Field label="Format">
            <select name="format" aria-label="Format" defaultValue={record?.format}>
              {CONTENT_FORMATS.map((format) => <option key={format}>{format}</option>)}
            </select>
          </Field>}
          {(isContent || isSponsor) && <Field label="Stage">
            <select name="status" aria-label="Stage" defaultValue={isContent ? contentStage(record?.status ?? defaultStage ?? "Ideas") : record?.status ?? defaultStage}>
              {(isContent ? CONTENT_STAGES : SPONSOR_STAGES).map((stage) => <option key={stage}>{stage}</option>)}
            </select>
          </Field>}
          <Field label={info.date}>
            <input name="date" type="date" required={isSponsor || page === "money-paid"}
              max={page === "money-paid" ? today : undefined}
              defaultValue={record?.date ?? (isSponsor || page === "money-paid" ? today : "")} />
          </Field>
          {!isContent && <Field label={isSponsor ? "Deal value (USD)" : "Amount (BDT)"}>
            <input name="amount" type="number" min={isSponsor ? 0 : ".01"} max={1000000000} step=".01" defaultValue={record ? record.amount / 100 : undefined} required />
          </Field>}
          {isSponsor && <Field label="Received (USD)"><input name="received" type="number" min={0} max={1000000000}
            step=".01" defaultValue={(record?.received ?? 0) / 100} /></Field>}
        </div>
        {record && page === "money-owed" && <label className="adm-workspace-check">
          <input type="checkbox" checked={markPaid} onChange={(e) => setMarkPaid(e.target.checked)} /> Loan repaid
        </label>}
        {isContent && <Field label="YouTube link"><input name="link" type="url" maxLength={500} defaultValue={record?.link} placeholder="https://youtube.com/watch?v=…" /></Field>}
        <Field label="Notes"><textarea name="notes" aria-label="Notes" rows={4} maxLength={12000}
          placeholder={isContent ? "Hook, outline or production notes" : isSponsor ? "Deliverables or payment terms" : "Reason or reference"} defaultValue={record?.notes} /></Field>
        {isContent && <VideoResearch videoId={record?.id} pending={pendingResearch} setPending={setPendingResearch} />}
        {error && <p className="adm-error" role="alert">{error}</p>}
        <div className="adm-task-nav">
          <button type="button" className="adm-btn" onClick={close}>Cancel</button>
          <button type="submit" className="adm-btn primary" disabled={busy}>{busy ? "Saving…" : record ? "Save" : isContent ? "Add video" : isSponsor ? "Add deal" : "Save"}</button>
        </div>
      </form>
    </Modal>
  );
}
