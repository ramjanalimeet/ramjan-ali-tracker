"use client";

import { useEffect, useState, type DragEvent, type FormEvent } from "react";
import { dhakaDay } from "@/lib/projects";
import { CONTENT_FORMATS, contentStage, type WorkspaceRecord } from "@/lib/workspace-records";
import { api, Field, Icon, Modal } from "./ui";
import { ConfirmDelete } from "./ConfirmDelete";
import { RowMenu, type MenuItem } from "./LoansView";
import { RecordEditor } from "./WorkspaceRecordsView";

type Page = "youtube-content" | "sponsorship";
const DRAG = "application/x-workspace-record";
const usd = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });
const usdExact = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const shortDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const fullDate = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" });
const money = (cents: number) => (cents % 100 ? usdExact : usd).format(cents / 100);

const COLUMNS = {
  "youtube-content": [
    { id: "Ideas", label: "Ideas", icon: "sparkle", tone: "amber" },
    { id: "Working", label: "In production", icon: "video", tone: "blue" },
    { id: "Published", label: "Published", icon: "check", tone: "green" },
  ],
  sponsorship: [
    { id: "In discussion", label: "In discussion", icon: "mail", tone: "amber" },
    { id: "Confirmed", label: "Confirmed", icon: "check", tone: "blue" },
    { id: "Delivered", label: "Delivered", icon: "send", tone: "purple" },
    { id: "Closed", label: "Closed", icon: "sparkle", tone: "green" },
  ],
} as const;
const FORMAT_TONE: Record<string, string> = { Video: "red", Short: "purple", Live: "blue" };

const stageOf = (page: Page, row: WorkspaceRecord) => page === "youtube-content" ? contentStage(row.status) : row.status;

function saveRecord(page: Page, row: WorkspaceRecord, patch: Partial<WorkspaceRecord>) {
  const next = { ...row, ...patch };
  return api<WorkspaceRecord>(`workspace/${page}/${row.id}`, {
    body: {
      title: next.title, notes: next.notes, date: next.date, status: next.status, format: next.format, link: next.link,
      amount: next.amount, received: next.received, revision: row.revision,
    },
  });
}

export function YouTubeBoard({ page }: { page: Page }) {
  const isContent = page === "youtube-content";
  const today = dhakaDay();
  const [rows, setRows] = useState<WorkspaceRecord[] | null>(null);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [query, setQuery] = useState("");
  const [format, setFormat] = useState("All");
  const [editor, setEditor] = useState<{ record?: WorkspaceRecord; stage?: string } | null>(null);
  const [paying, setPaying] = useState<WorkspaceRecord | null>(null);
  const [deleting, setDeleting] = useState<WorkspaceRecord | null>(null);
  const [dropCol, setDropCol] = useState<string | null>(null);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    let active = true;
    setRows(null);
    setQuery("");
    setFormat("All");
    api<WorkspaceRecord[]>(`workspace/${page}`).then((list) => { if (active) { setRows(list); setError(""); } })
      .catch((e: Error) => { if (active) setError(e.message); });
    return () => { active = false; };
  }, [page, refresh]);

  const term = query.trim().toLowerCase();
  const visible = (rows ?? []).filter((row) => (!isContent || format === "All" || row.format === format)
    && (!term || [row.title, row.notes, row.format].some((v) => String(v ?? "").toLowerCase().includes(term))));

  function saved(record: WorkspaceRecord) {
    setRows((list) => list?.some((r) => r.id === record.id) ? list.map((r) => r.id === record.id ? record : r) : [record, ...(list ?? [])]);
    setEditor(null);
    setPaying(null);
  }

  async function move(row: WorkspaceRecord, stage: string) {
    if (stageOf(page, row) === stage) return;
    setActionError("");
    // Optimistic: show it in the new column straight away.
    setRows((list) => list?.map((r) => r.id === row.id ? { ...r, status: stage } : r) ?? null);
    try {
      const patch: Partial<WorkspaceRecord> = { status: stage };
      if (isContent && stage === "Published" && !row.date) patch.date = today;
      saved(await saveRecord(page, row, patch));
    } catch (e) {
      setRows((list) => list?.map((r) => r.id === row.id ? row : r) ?? null);
      setActionError((e as Error).message);
    }
  }

  // ----- summary -----
  const month = today.slice(0, 7);
  const cards = isContent ? (() => {
    const all = rows ?? [];
    const upcoming = all.filter((r) => contentStage(r.status) !== "Published" && r.date && r.date >= today).sort((a, b) => a.date.localeCompare(b.date))[0];
    return [
      { label: "Ideas", value: String(all.filter((r) => contentStage(r.status) === "Ideas").length), hint: "waiting to be made", icon: "sparkle", tone: "tone-amber" },
      { label: "In production", value: String(all.filter((r) => contentStage(r.status) === "Working").length), hint: "being scripted, shot or edited", icon: "video", tone: "tone-blue" },
      { label: "Published this month", value: String(all.filter((r) => contentStage(r.status) === "Published" && r.date.startsWith(month)).length),
        hint: `${all.filter((r) => contentStage(r.status) === "Published").length} published in total`, icon: "check", tone: "tone-green" },
      { label: "Next up", value: upcoming ? shortDate.format(new Date(upcoming.date)) : "—", hint: upcoming ? upcoming.title : "Nothing scheduled", icon: "calendar", tone: "tone-red" },
    ];
  })() : (() => {
    const all = rows ?? [];
    const open = all.filter((r) => r.status === "In discussion" || r.status === "Confirmed");
    const owed = all.filter((r) => r.status !== "In discussion").reduce((n, r) => n + Math.max(0, r.amount - r.received), 0);
    const year = today.slice(0, 4);
    return [
      { label: "Open pipeline", value: money(open.reduce((n, r) => n + r.amount, 0)), hint: `${open.length} ${open.length === 1 ? "deal" : "deals"} in progress`, icon: "sparkle", tone: "tone-blue" },
      { label: "Waiting for payment", value: money(owed), hint: "confirmed but not yet received", icon: "clock", tone: "tone-amber" },
      { label: `Received in ${year}`, value: money(all.filter((r) => r.date.startsWith(year)).reduce((n, r) => n + r.received, 0)),
        hint: `${money(all.reduce((n, r) => n + r.received, 0))} all time`, icon: "check", tone: "tone-green" },
      { label: "Deals this month", value: String(all.filter((r) => r.date.startsWith(month)).length), hint: `${all.length} sponsorships in total`, icon: "calendar", tone: "tone-red" },
    ];
  })();

  const dropProps = (stage: string) => ({
    onDragOver: (e: DragEvent) => { if (e.dataTransfer.types.includes(DRAG)) { e.preventDefault(); setDropCol(stage); } },
    onDragLeave: (e: DragEvent) => { if (!e.currentTarget.contains(e.relatedTarget as Node)) setDropCol((c) => (c === stage ? null : c)); },
    onDrop: (e: DragEvent) => {
      e.preventDefault();
      setDropCol(null);
      const row = rows?.find((r) => r.id === e.dataTransfer.getData(DRAG));
      if (row) void move(row, stage);
    },
  });

  const columns = COLUMNS[page];

  return (
    <div className="adm-stack adm-project-page adm-yt">
      <div className="adm-project-summary adm-loans-summary" aria-label="Summary">
        {cards.map((c) => <div className="adm-project-stat" key={c.label}>
          <span className={`adm-project-stat-icon ${c.tone}`}><Icon name={c.icon} size={16} /></span>
          <span>{c.label}</span><strong>{rows ? c.value : "—"}</strong><small>{rows ? c.hint : "Loading…"}</small>
        </div>)}
      </div>

      <div className="adm-vault-bar">
        {isContent ? <div className="adm-chips" role="group" aria-label="Filter by format">
          {[...CONTENT_FORMATS, "All"].map((f) => <button type="button" key={f} className={`adm-chip${format === f ? " on" : ""}`} aria-pressed={format === f}
            onClick={() => setFormat(f)}>{f === "All" ? "All formats" : `${f}s`} <span className="adm-sponsor-stage-count">{f === "All" ? rows?.length ?? 0 : rows?.filter((r) => r.format === f).length ?? 0}</span></button>)}
        </div> : <p className="adm-vault-count">Drag a deal to move it through the pipeline</p>}
        <label className="adm-project-search">
          <Icon name="search" size={16} />
          <input type="search" aria-label={isContent ? "Search content" : "Search sponsorships"} placeholder={isContent ? "Search videos" : "Search brands"}
            value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <button type="button" className="adm-btn primary" disabled={!rows} onClick={() => setEditor({})}>
          <Icon name="plus" size={15} />{isContent ? "New video" : "Add sponsorship"}
        </button>
      </div>
      {actionError && <p className="adm-error" role="alert">{actionError}</p>}

      {error ? <div className="adm-card adm-project-empty">
        <p className="adm-error" role="alert">{error}</p>
        <button type="button" className="adm-btn sm" onClick={() => { setError(""); setRefresh((n) => n + 1); }}>Retry</button>
      </div> : <div className={`adm-board cols-${columns.length}`}>
        {columns.map((col) => {
          const items = visible.filter((r) => stageOf(page, r) === col.id)
            .sort((a, b) => (col.id === "Published" || col.id === "Closed" ? b.date.localeCompare(a.date) : (a.date || "9999").localeCompare(b.date || "9999")));
          const total = items.reduce((n, r) => n + r.amount, 0);
          return <section key={col.id} className={`adm-board-col tone-${col.tone}${dropCol === col.id ? " drop" : ""}`} aria-label={col.label} {...dropProps(col.id)}>
            <header>
              <span className="adm-board-dot"><Icon name={col.icon} size={13} /></span>
              <strong>{col.label}</strong>
              <span className="adm-board-count">{rows ? items.length : "…"}</span>
              {!isContent && rows && <span className="adm-board-total">{money(total)}</span>}
              <button type="button" className="adm-icon-btn" aria-label={`Add to ${col.label}`} onClick={() => setEditor({ stage: col.id })}><Icon name="plus" size={15} /></button>
            </header>
            <div className="adm-board-list">
              {!rows ? [0, 1].map((n) => <div key={n} className="adm-board-card adm-skel" />)
                : items.map((row) => <BoardCard key={row.id} page={page} row={row} today={today} columns={columns.map((c) => c)}
                  open={() => setEditor({ record: row })} move={(stage) => void move(row, stage)} pay={() => setPaying(row)} remove={() => setDeleting(row)} />)}
              {rows && !items.length && <button type="button" className="adm-board-empty" onClick={() => setEditor({ stage: col.id })}>
                {term || format !== "All" ? "Nothing matches here" : <><Icon name="plus" size={14} />Add {isContent ? "a video" : "a deal"}</>}
              </button>}
            </div>
          </section>;
        })}
      </div>}

      {editor && <RecordEditor page={page} record={editor.record} initialStage={editor.stage} save={saved} close={() => setEditor(null)} />}
      {paying && <PaymentModal row={paying} save={saved} close={() => setPaying(null)} />}
      {deleting && <ConfirmDelete close={() => setDeleting(null)} onConfirm={async () => {
        await api(`workspace/${page}/${deleting.id}`, { method: "DELETE", body: { revision: deleting.revision } });
        setRows((list) => list?.filter((r) => r.id !== deleting.id) ?? null);
        setDeleting(null);
      }}>This permanently removes <b>{deleting.title}</b>.</ConfirmDelete>}
    </div>
  );
}

function BoardCard({ page, row, today, columns, open, move, pay, remove }: {
  page: Page; row: WorkspaceRecord; today: string; columns: { id: string; label: string }[];
  open: () => void; move: (stage: string) => void; pay: () => void; remove: () => void;
}) {
  const isContent = page === "youtube-content";
  const stage = stageOf(page, row);
  const items: MenuItem[] = [
    { label: "Edit", icon: "form", run: open },
    ...(!isContent && row.received < row.amount ? [{ label: "Record payment", icon: "plus", run: pay }] : []),
    ...columns.filter((c) => c.id !== stage).map((c) => ({ label: `Move to ${c.label}`, icon: "right", run: () => move(c.id) })),
    ...(row.link ? [{ label: "Open on YouTube", icon: "share", run: () => window.open(row.link, "_blank", "noopener") }] : []),
    { label: "Delete", icon: "trash", danger: true, run: remove },
  ];
  const dateText = !row.date ? (isContent ? "No date yet" : "")
    : isContent ? stage === "Published" ? `Published ${fullDate.format(new Date(row.date))}`
      : row.date < today ? `Was due ${shortDate.format(new Date(row.date))}` : `Planned ${shortDate.format(new Date(row.date))}`
    : fullDate.format(new Date(row.date));
  const late = isContent && stage !== "Published" && row.date && row.date < today;
  const paid = row.amount ? Math.min(1, row.received / row.amount) : 0;

  return <article className="adm-board-card" draggable onDragStart={(e) => { e.dataTransfer.setData(DRAG, row.id); e.dataTransfer.effectAllowed = "move"; }}>
    <div className="adm-board-card-top">
      {isContent ? <span className={`adm-format tone-${FORMAT_TONE[row.format] ?? "red"}`}>{row.format}</span>
        : <strong className="adm-board-value">{money(row.amount)}</strong>}
      <RowMenu label={row.title} items={items} />
    </div>
    <button type="button" className="adm-board-title" onClick={open}>{row.title}</button>
    {!isContent && row.amount > 0 && <div className="adm-board-pay">
      <span className="adm-goal-bar"><i style={{ width: `${paid * 100}%` }} /></span>
      <small>{paid >= 1 ? "Fully paid" : row.received ? `${money(row.received)} received · ${money(row.amount - row.received)} due` : "Not paid yet"}</small>
    </div>}
    {row.notes && <p className="adm-board-notes">{row.notes}</p>}
    {(dateText || row.link) && <footer>
      {dateText && <span className={late ? "late" : undefined}><Icon name="calendar" size={12} />{dateText}</span>}
      {row.link && <a href={row.link} target="_blank" rel="noopener" aria-label="Open on YouTube" onClick={(e) => e.stopPropagation()}><Icon name="play" size={12} />Watch</a>}
    </footer>}
  </article>;
}

function PaymentModal({ row, save, close }: { row: WorkspaceRecord; save: (r: WorkspaceRecord) => void; close: () => void }) {
  const left = Math.max(0, row.amount - row.received);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const add = Math.round(Number(new FormData(event.currentTarget).get("amount")) * 100);
    setBusy(true);
    setError("");
    try { save(await saveRecord("sponsorship", row, { received: Math.min(row.amount, row.received + add) })); }
    catch (e) { setError((e as Error).message); setBusy(false); }
  }

  return <Modal title={`Payment from ${row.title}`} onClose={close}>
    <form className="adm-stack" onSubmit={submit}>
      <p className="adm-loan-repay-note">{money(row.received)} received of {money(row.amount)} · <b>{money(left)} due</b></p>
      <Field label="Amount received (USD)">
        <input name="amount" type="number" min=".01" max={left / 100} step=".01" required autoFocus placeholder={String(left / 100)} />
      </Field>
      {error && <p className="adm-error" role="alert">{error}</p>}
      <button type="submit" className="adm-btn primary self-start" disabled={busy}>{busy ? "Saving…" : "Add payment"}</button>
    </form>
  </Modal>;
}
