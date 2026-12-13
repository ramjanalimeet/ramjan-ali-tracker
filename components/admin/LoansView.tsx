"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import { dhakaDay } from "@/lib/projects";
import { LOAN_STATES, loanRepaid, loanState, type LoanState, type WorkspaceRecord } from "@/lib/workspace-records";
import { api, Empty, Field, Icon, Modal } from "./ui";

type LoanKind = "money-owed" | "money-paid";
type Rows = WorkspaceRecord[] | null;

const INFO = {
  "money-owed": {
    title: "My loans", name: "Lender", date: "Due date", create: "Add my loan", icon: "clock",
    remaining: "Still to repay", repaidVerb: "repaid", empty: "No loans taken",
  },
  "money-paid": {
    title: "Money I lent", name: "Borrower", date: "Date lent", create: "Add money lent", icon: "form",
    remaining: "Still to receive", repaidVerb: "received", empty: "No money lent",
  },
} as const;

const taka = new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 });
const shortDate = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" });
const money = (cents: number) => `৳${taka.format(cents / 100)}`;
const STATE_CLASS: Record<LoanState, string> = { Pending: "status-pending", Partial: "status-completed", Done: "status-active" };

function balances(rows: Rows) {
  return (rows ?? []).reduce((sum, row) => {
    const repaid = loanRepaid(row);
    sum.total += row.amount;
    sum.repaid += repaid;
    sum.remaining += row.amount - repaid;
    if (loanState(row) === "Done") sum.done++;
    return sum;
  }, { total: 0, repaid: 0, remaining: 0, done: 0 });
}

export function LoansView() {
  const [owed, setOwed] = useState<Rows>(null);
  const [lent, setLent] = useState<Rows>(null);
  const [errors, setErrors] = useState<Record<LoanKind, string>>({ "money-owed": "", "money-paid": "" });
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let active = true;
    const load = (kind: LoanKind, set: (rows: Rows) => void) => api<WorkspaceRecord[]>(`workspace/${kind}`)
      .then((rows) => { if (active) { set(rows); setErrors((e) => ({ ...e, [kind]: "" })); } })
      .catch((e: Error) => { if (active) setErrors((all) => ({ ...all, [kind]: e.message })); });
    void load("money-owed", setOwed);
    void load("money-paid", setLent);
    return () => { active = false; };
  }, [refresh]);

  const mine = balances(owed);
  const theirs = balances(lent);
  const ready = owed && lent;
  const net = theirs.remaining - mine.remaining;
  const loans = (owed?.length ?? 0) + (lent?.length ?? 0);
  const cards = [
    { label: "I owe", value: money(mine.remaining), hint: `${money(mine.repaid)} repaid so far`, icon: "clock", tone: "tone-amber" },
    { label: "Owed to me", value: money(theirs.remaining), hint: `${money(theirs.repaid)} received back`, icon: "form", tone: "tone-blue" },
    { label: "Net balance", value: `${net < 0 ? "−" : net > 0 ? "+" : ""}${money(Math.abs(net))}`,
      hint: net < 0 ? "You owe more than you're owed" : net > 0 ? "You're owed more than you owe" : "All square", icon: "sparkle",
      tone: net < 0 ? "tone-red" : "tone-green" },
    { label: "Settled", value: `${mine.done + theirs.done} of ${loans}`, hint: "Loans fully paid back", icon: "check", tone: "tone-green" },
  ];

  return (
    <div className="adm-stack adm-project-page adm-loans">
      <div className="adm-project-summary adm-loans-summary" aria-label="Loan summary">
        {cards.map(({ label, value, hint, icon, tone }) => <div className="adm-project-stat" key={label}>
          <span className={`adm-project-stat-icon ${tone}`}><Icon name={icon} size={16} /></span>
          <span>{label}</span><strong>{ready ? value : "—"}</strong>
          <small>{ready ? hint : "Loading…"}</small>
        </div>)}
      </div>
      <div className="adm-loans-grid">
        <LoanTable kind="money-owed" rows={owed} setRows={setOwed} error={errors["money-owed"]} retry={() => setRefresh((n) => n + 1)} />
        <LoanTable kind="money-paid" rows={lent} setRows={setLent} error={errors["money-paid"]} retry={() => setRefresh((n) => n + 1)} />
      </div>
    </div>
  );
}

function LoanTable({ kind, rows, setRows, error, retry }: {
  kind: LoanKind;
  rows: Rows;
  setRows: (update: (rows: Rows) => Rows) => void;
  error: string;
  retry: () => void;
}) {
  const info = INFO[kind];
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<LoanState | "All">("All");
  const [editor, setEditor] = useState<WorkspaceRecord | "new" | null>(null);
  const [repaying, setRepaying] = useState<WorkspaceRecord | null>(null);
  const [deleting, setDeleting] = useState<WorkspaceRecord | null>(null);
  const [actionError, setActionError] = useState("");
  const today = dhakaDay();
  const sums = balances(rows);

  const term = query.trim().toLowerCase();
  const visible = rows?.filter((row) => (filter === "All" || loanState(row) === filter)
    && (!term || [row.title, row.notes].some((value) => value.toLowerCase().includes(term))));
  const count = (state: LoanState | "All") => rows?.filter((row) => state === "All" || loanState(row) === state).length ?? 0;

  function saved(record: WorkspaceRecord) {
    setRows((current) => [record, ...(current ?? []).filter((item) => item.id !== record.id)]);
    if (filter !== "All" && loanState(record) !== filter) setFilter("All");
    setEditor(null);
    setRepaying(null);
  }

  async function settle(record: WorkspaceRecord) {
    setActionError("");
    try { saved(await saveLoan(kind, record, record.amount)); }
    catch (e) { setActionError((e as Error).message); }
  }

  return (
    <div className="adm-stack adm-loan-panel">
      <header className="adm-head">
        <div><h2>{info.title}</h2>
          {rows && <p>{info.remaining} · <b>{money(sums.remaining)}</b> of {money(sums.total)}</p>}
        </div>
        <button type="button" className="adm-btn primary" disabled={!rows} onClick={() => setEditor("new")}>
          <Icon name="plus" size={15} />{info.create}
        </button>
      </header>
      <section className="adm-card flush" aria-label={`${info.title} records`}>
        <div className="adm-project-tools adm-loan-tools">
          <div className="adm-chips" role="group" aria-label={`Filter ${info.title.toLowerCase()}`}>
            {(["All", ...LOAN_STATES] as const).map((state) => <button type="button" key={state}
              className={`adm-chip${filter === state ? " on" : ""}`} aria-pressed={filter === state}
              onClick={() => setFilter(state)}>{state} <span className="adm-sponsor-stage-count">{count(state)}</span></button>)}
          </div>
          <label className="adm-project-search">
            <Icon name="search" size={16} />
            <input type="search" aria-label={`Search ${info.title.toLowerCase()}`} placeholder="Search"
              value={query} onChange={(e) => setQuery(e.target.value)} />
          </label>
        </div>
        {actionError && <p className="adm-error adm-loan-action-error" role="alert">{actionError}</p>}
        {error ? <div className="adm-project-empty">
          <p className="adm-error" role="alert">{error}</p>
          <button type="button" className="adm-btn sm" onClick={retry}>Retry</button>
        </div> : visible ? (
          visible.length ? <div className="adm-project-table adm-workspace-table adm-loan-table" tabIndex={0} role="region" aria-label="Scrollable records">
            <table>
              <thead><tr>
                <th scope="col">{info.name}</th>
                <th scope="col">{info.date}</th>
                <th scope="col">Amount</th>
                <th scope="col">Status</th>
                <th scope="col"><span className="sr-only">Actions</span></th>
              </tr></thead>
              <tbody>{visible.map((record) => {
                const state = loanState(record);
                const repaid = loanRepaid(record);
                const overdue = kind === "money-owed" && state !== "Done" && record.date && record.date < today;
                return <tr key={record.id} className={state === "Done" ? "is-done" : undefined}>
                  <th scope="row"><button type="button" onClick={() => setEditor(record)}>
                    <Icon name={info.icon} size={16} /><span>{record.title}</span>
                  </button>{record.notes && <small className="adm-loan-note">{record.notes}</small>}</th>
                  <td>{record.date ? shortDate.format(new Date(record.date)) : "—"}
                    {overdue && <small className="adm-loan-overdue">Overdue</small>}</td>
                  <td className="adm-loan-amount">
                    <b>{money(record.amount)}</b>
                    <span className="adm-loan-bar" aria-hidden="true"><i style={{ width: `${Math.round((repaid / record.amount) * 100)}%` }} /></span>
                    <small>{state === "Done" ? `Fully ${info.repaidVerb}` : state === "Partial"
                      ? `${money(repaid)} ${info.repaidVerb} · ${money(record.amount - repaid)} left` : `Nothing ${info.repaidVerb} yet`}</small>
                  </td>
                  <td><span className={`adm-project-status ${STATE_CLASS[state]}`}>{state}</span></td>
                  <td className="adm-loan-actions">
                    <RowMenu label={record.title} items={[
                      { label: "Edit", icon: "form", run: () => setEditor(record) },
                      ...(state !== "Done" ? [
                        { label: kind === "money-owed" ? "Add repayment" : "Add amount received", icon: "plus", run: () => setRepaying(record) },
                        { label: "Mark as done", icon: "check", run: () => void settle(record) },
                      ] : []),
                      { label: "Delete", icon: "trash", danger: true, run: () => setDeleting(record) },
                    ]} />
                  </td>
                </tr>;
              })}</tbody>
            </table>
          </div> : <Empty icon={info.icon} title={rows?.length ? "No matching records" : info.empty} />
        ) : <div className="adm-project-empty"><div className="adm-skel" role="status" aria-label="Loading records" /></div>}
      </section>
      {editor && <LoanEditor kind={kind} record={editor === "new" ? undefined : editor} save={saved} close={() => setEditor(null)} />}
      {repaying && <RepaymentModal kind={kind} record={repaying} save={saved} close={() => setRepaying(null)} />}
      {deleting && <DeleteModal kind={kind} record={deleting} close={() => setDeleting(null)}
        removed={() => { setRows((current) => current?.filter((item) => item.id !== deleting.id) ?? null); setDeleting(null); }} />}
    </div>
  );
}

function saveLoan(kind: LoanKind, record: WorkspaceRecord, received: number) {
  return api<WorkspaceRecord>(`workspace/${kind}/${record.id}`, {
    body: { title: record.title, notes: record.notes, date: record.date, status: "", format: "", link: "",
      amount: record.amount, received, revision: record.revision },
  });
}

type MenuItem = { label: string; icon: string; danger?: boolean; run: () => void };

function RowMenu({ label, items }: { label: string; items: MenuItem[] }) {
  const [at, setAt] = useState<{ top: number; right: number } | null>(null);
  const button = useRef<HTMLButtonElement>(null);
  const menu = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!at) return;
    menu.current?.querySelector("button")?.focus({ preventScroll: true });
    const close = () => setAt(null);
    const outside = (e: MouseEvent) => {
      if (!menu.current?.contains(e.target as Node) && !button.current?.contains(e.target as Node)) close();
    };
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") { close(); button.current?.focus(); } };
    document.addEventListener("mousedown", outside);
    document.addEventListener("keydown", key);
    window.addEventListener("scroll", close, true);
    window.addEventListener("resize", close);
    return () => {
      document.removeEventListener("mousedown", outside);
      document.removeEventListener("keydown", key);
      window.removeEventListener("scroll", close, true);
      window.removeEventListener("resize", close);
    };
  }, [at]);

  function toggle() {
    if (at) return setAt(null);
    const rect = button.current!.getBoundingClientRect();
    const height = items.length * 34 + 12;
    const below = rect.bottom + 4 + height < window.innerHeight;
    setAt({ top: below ? rect.bottom + 4 : rect.top - height - 4, right: window.innerWidth - rect.right });
  }

  return <>
    <button ref={button} type="button" className="adm-icon-btn adm-loan-more" aria-haspopup="menu" aria-expanded={!!at}
      aria-label={`Actions for ${label}`} onClick={toggle}><Icon name="more" size={16} /></button>
    {at && <div ref={menu} className="adm-menu adm-loan-menu" role="menu" style={{ top: at.top, right: at.right }}>
      {items.map((item) => <button type="button" role="menuitem" key={item.label} className={item.danger ? "danger" : undefined}
        onClick={() => { setAt(null); item.run(); }}><Icon name={item.icon} size={15} />{item.label}</button>)}
    </div>}
  </>;
}

function DeleteModal({ kind, record, close, removed }: { kind: LoanKind; record: WorkspaceRecord; close: () => void; removed: () => void }) {
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const confirmed = typed.trim().toLowerCase() === "confirm";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!confirmed || busy) return;
    setBusy(true);
    setError("");
    try {
      await api(`workspace/${kind}/${record.id}`, { method: "DELETE", body: { revision: record.revision } });
      removed();
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return <Modal title="Delete this entry?" onClose={close}>
    <form className="adm-stack" onSubmit={submit}>
      <p>This permanently removes <b>{record.title}</b> ({money(record.amount)}). It can&apos;t be undone.</p>
      <Field label="Type Confirm to delete">
        <input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Confirm" autoComplete="off" autoFocus />
      </Field>
      {error && <p className="adm-error" role="alert">{error}</p>}
      <div className="adm-task-nav">
        <button type="button" className="adm-btn" onClick={close}>Cancel</button>
        <button type="submit" className="adm-btn danger" disabled={!confirmed || busy}>{busy ? "Deleting…" : "Delete"}</button>
      </div>
    </form>
  </Modal>;
}

function RepaymentModal({ kind, record, save, close }: { kind: LoanKind; record: WorkspaceRecord; save: (r: WorkspaceRecord) => void; close: () => void }) {
  const repaid = loanRepaid(record);
  const left = record.amount - repaid;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const add = Math.round(Number(new FormData(event.currentTarget).get("amount")) * 100);
    setBusy(true);
    setError("");
    try { save(await saveLoan(kind, record, Math.min(record.amount, repaid + add))); }
    catch (e) { setError((e as Error).message); setBusy(false); }
  }

  return <Modal title={kind === "money-owed" ? `Repay ${record.title}` : `Received from ${record.title}`} onClose={close}>
    <form className="adm-stack" onSubmit={submit}>
      <p className="adm-loan-repay-note">{money(repaid)} {INFO[kind].repaidVerb} of {money(record.amount)} · <b>{money(left)} left</b></p>
      <Field label="Amount (BDT)">
        <input name="amount" type="number" min=".01" max={left / 100} step=".01" required autoFocus placeholder={String(left / 100)} />
      </Field>
      {error && <p className="adm-error" role="alert">{error}</p>}
      <button type="submit" className="adm-btn primary self-start" disabled={busy}>{busy ? "Saving…" : "Add payment"}</button>
    </form>
  </Modal>;
}

function LoanEditor({ kind, record, save, close }: { kind: LoanKind; record?: WorkspaceRecord; save: (r: WorkspaceRecord) => void; close: () => void }) {
  const info = INFO[kind];
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const today = dhakaDay();

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    const get = (name: string) => String(fields.get(name) ?? "");
    const cents = (name: string) => Math.round(Number(get(name)) * 100);
    const amount = cents("amount");
    if (cents("received") > amount) return setError(`The ${info.repaidVerb} amount can't be more than the loan`);
    setError("");
    setBusy(true);
    try {
      save(await api<WorkspaceRecord>(record ? `workspace/${kind}/${record.id}` : `workspace/${kind}`, {
        body: { title: get("title"), notes: get("notes"), date: get("date"), status: "", format: "", link: "",
          amount, received: cents("received"), revision: record?.revision },
      }));
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return <Modal title={record ? `Edit ${record.title}` : info.create} onClose={close}>
    <form className="adm-stack" onSubmit={submit}>
      <Field label={info.name}><input name="title" maxLength={160} defaultValue={record?.title} required /></Field>
      <div className="adm-loan-form-row">
        <Field label="Amount (BDT)">
          <input name="amount" type="number" min=".01" max={1000000000} step=".01" defaultValue={record ? record.amount / 100 : undefined} required />
        </Field>
        <Field label={kind === "money-owed" ? "Repaid so far (BDT)" : "Received back (BDT)"}>
          <input name="received" type="number" min={0} max={1000000000} step=".01" defaultValue={record ? loanRepaid(record) / 100 : 0} />
        </Field>
      </div>
      <Field label={info.date}>
        <input name="date" type="date" required={kind === "money-paid"} max={kind === "money-paid" ? today : undefined}
          defaultValue={record?.date ?? (kind === "money-paid" ? today : "")} />
      </Field>
      <Field label="Notes"><textarea name="notes" aria-label="Notes" rows={3} maxLength={12000}
        placeholder="Reason or reference" defaultValue={record?.notes} /></Field>
      {error && <p className="adm-error" role="alert">{error}</p>}
      <button type="submit" className="adm-btn primary self-start" disabled={busy}>{busy ? "Saving…" : "Save entry"}</button>
    </form>
  </Modal>;
}
