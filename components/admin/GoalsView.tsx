"use client";

import { useEffect, useState, type FormEvent } from "react";
import { goalProgress, type GoalEntry, type GoalPeriod, type GoalRecord } from "@/lib/vault";
import { api, Empty, Field, Icon, Modal } from "./ui";
import { ConfirmDelete } from "./ConfirmDelete";
import { RowMenu } from "./LoansView";

// Dhaka is UTC+6 all year, so "this month" follows the owner's clock.
const nowKey = () => new Date(Date.now() + 6 * 3600_000).toISOString().slice(0, 7);
const monthLabel = (key: string, style: "long" | "short" = "long") =>
  new Date(`${key}-01T00:00:00Z`).toLocaleDateString("en-US", { month: style, year: "numeric", timeZone: "UTC" });
const shiftKey = (period: GoalPeriod, key: string, by: number) => {
  if (period === "year") return String(Number(key) + by);
  const [y, m] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + by, 1)).toISOString().slice(0, 7);
};
const periodName = (period: GoalPeriod, key: string, style: "long" | "short" = "long") => period === "year" ? key : monthLabel(key, style);
const fmt = (n: number) => new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(n);

function saveGoal(goal: GoalEntry & { id?: string; revision?: number }) {
  return api<GoalRecord>(goal.id ? `vault/goals/${goal.id}` : "vault/goals", {
    body: { title: goal.title, period: goal.period, periodKey: goal.periodKey, target: goal.target, current: goal.current,
      unit: goal.unit, done: goal.done, notes: goal.notes, revision: goal.revision },
  });
}

export function GoalsView() {
  const [rows, setRows] = useState<GoalRecord[] | null>(null);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState<GoalPeriod>("month");
  const [monthKey, setMonthKey] = useState(nowKey);
  const [yearKey, setYearKey] = useState(() => nowKey().slice(0, 4));
  const [busy, setBusy] = useState<Set<string>>(new Set());
  const [editing, setEditing] = useState<GoalRecord | null>(null);
  const [deleting, setDeleting] = useState<GoalRecord | null>(null);
  const [title, setTitle] = useState("");
  const [target, setTarget] = useState("");
  const [adding, setAdding] = useState(false);
  const [copying, setCopying] = useState(false);

  const load = () => api<GoalRecord[]>("vault/goals").then((list) => { setRows([...list].reverse()); setError(""); }).catch((e: Error) => setError(e.message));
  useEffect(() => { void load(); }, []);

  const key = period === "month" ? monthKey : yearKey;
  const setKey = period === "month" ? setMonthKey : setYearKey;
  const current = period === "month" ? nowKey() : nowKey().slice(0, 4);
  const inPeriod = (rows ?? []).filter((g) => g.period === period && g.periodKey === key);
  const open = inPeriod.filter((g) => !g.done);
  const done = inPeriod.filter((g) => g.done);
  const score = inPeriod.length ? inPeriod.reduce((sum, g) => sum + goalProgress(g), 0) / inPeriod.length : 0;
  const previousKey = shiftKey(period, key, -1);
  const leftover = (rows ?? []).filter((g) => g.period === period && g.periodKey === previousKey && !g.done)
    .filter((g) => !inPeriod.some((n) => n.title.toLowerCase() === g.title.toLowerCase()));

  const replace = (record: GoalRecord) => setRows((list) => list?.some((g) => g.id === record.id)
    ? list.map((g) => g.id === record.id ? record : g) : [...(list ?? []), record]);

  async function update(goal: GoalRecord, change: Partial<GoalEntry>) {
    if (busy.has(goal.id)) return;
    const next = { ...goal, ...change };
    if (next.target > 0) next.done = next.current >= next.target;
    setBusy((s) => new Set(s).add(goal.id));
    replace(next);
    try { replace(await saveGoal(next)); }
    catch (e) { setError((e as Error).message); replace(goal); void load(); }
    finally { setBusy((s) => { const n = new Set(s); n.delete(goal.id); return n; }); }
  }

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim() || adding) return;
    setAdding(true);
    try {
      const goalTarget = Math.max(0, Number(target) || 0);
      replace(await saveGoal({ title: title.trim(), period, periodKey: key, target: goalTarget, current: 0, unit: "", done: false, notes: "" }));
      setTitle(""); setTarget(""); setError("");
    } catch (e) { setError((e as Error).message); }
    finally { setAdding(false); }
  }

  async function bringForward() {
    setCopying(true);
    try {
      for (const g of leftover) replace(await saveGoal({ ...g, id: undefined, revision: undefined, periodKey: key, current: g.target ? g.current : 0, done: false }));
    } catch (e) { setError((e as Error).message); }
    finally { setCopying(false); }
  }

  const row = (goal: GoalRecord) => {
    const pct = Math.round(goalProgress(goal) * 100);
    const saving = busy.has(goal.id);
    const step = goal.target >= 50 ? Math.max(1, Math.round(goal.target / 20)) : 1;
    return <li key={goal.id} className={`adm-goal${goal.done ? " done" : ""}`}>
      <button type="button" className="adm-goal-check" disabled={saving || (goal.done && goal.target > 0)}
        aria-label={goal.done ? `Mark "${goal.title}" as not done` : `Mark "${goal.title}" as done`} aria-pressed={goal.done}
        title={goal.done && goal.target > 0 ? "Lower the progress to reopen this goal" : undefined}
        onClick={() => void update(goal, goal.target > 0 ? { current: goal.target } : { done: !goal.done })}>
        {goal.done && <Icon name="check" size={14} />}
      </button>
      <div className="adm-goal-main">
        <b>{goal.title}</b>
        {goal.notes && <p>{goal.notes}</p>}
        {goal.target > 0 && <div className="adm-goal-bar" aria-hidden><i style={{ width: `${pct}%` }} /></div>}
      </div>
      {goal.target > 0 && <div className="adm-goal-step" aria-label={`Progress for ${goal.title}`}>
        <button type="button" aria-label="Decrease progress" disabled={saving || goal.current <= 0}
          onClick={() => void update(goal, { current: Math.max(0, goal.current - step) })}>−</button>
        <button type="button" className="adm-goal-count" title="Set an exact number" onClick={() => setEditing(goal)}><b>{fmt(goal.current)}</b> / {fmt(goal.target)}{goal.unit && ` ${goal.unit}`}</button>
        <button type="button" aria-label="Increase progress" disabled={saving || goal.current >= goal.target}
          onClick={() => void update(goal, { current: Math.min(goal.target, goal.current + step) })}>+</button>
      </div>}
      <RowMenu label={`Actions for ${goal.title}`} items={[
        { label: "Edit", icon: "form", run: () => setEditing(goal) },
        { label: "Delete", icon: "trash", danger: true, run: () => setDeleting(goal) },
      ]} />
    </li>;
  };

  return <div className="adm-stack adm-project-page adm-goals">
    <div className="adm-goals-bar">
      <div className="adm-chips" role="group" aria-label="Goal period">
        {(["month", "year"] as const).map((p) => <button key={p} type="button" className={`adm-chip${period === p ? " on" : ""}`}
          aria-pressed={period === p} onClick={() => setPeriod(p)}>{p === "month" ? "Monthly" : "Yearly"}</button>)}
      </div>
      <div className="adm-goals-nav">
        <button type="button" className="adm-icon-btn" aria-label={`Previous ${period}`} onClick={() => setKey(shiftKey(period, key, -1))}><Icon name="left" size={16} /></button>
        <b>{periodName(period, key)}</b>
        <button type="button" className="adm-icon-btn" aria-label={`Next ${period}`} onClick={() => setKey(shiftKey(period, key, 1))}><Icon name="right" size={16} /></button>
        {key !== current && <button type="button" className="adm-btn sm" onClick={() => setKey(current)}>{period === "month" ? "This month" : "This year"}</button>}
      </div>
    </div>

    <section className="adm-card adm-goals-score">
      <div>
        <span className="adm-section-kicker">{period === "month" ? "Monthly goals" : "Yearly goals"} · {periodName(period, key)}</span>
        <h2>{inPeriod.length ? `${done.length} of ${inPeriod.length} done` : "No goals yet"}</h2>
        <p className="adm-hint">{!inPeriod.length ? "Add what you want to finish, then tick it off as you go." : open.length
          ? `${open.length} still to do${key === current ? ` this ${period}` : ""}. Keep going.` : "Everything is done. Great work!"}</p>
      </div>
      <strong>{Math.round(score * 100)}%</strong>
      <div className="adm-goal-bar big" aria-hidden><i style={{ width: `${Math.round(score * 100)}%` }} /></div>
    </section>

    <form className="adm-card adm-goals-add" onSubmit={add}>
      <Icon name="plus" size={17} />
      <input aria-label="New goal" placeholder={`Add a goal for ${periodName(period, key)}…`} maxLength={160} value={title} onChange={(e) => setTitle(e.target.value)} />
      <input aria-label="Target number (optional)" className="adm-goals-target" type="number" min={0} step="any" inputMode="decimal"
        placeholder="Target" title="Optional: a number to count towards, like 4 videos" value={target} onChange={(e) => setTarget(e.target.value)} />
      <button className="adm-btn primary sm" disabled={!title.trim() || adding}>{adding ? "Adding…" : "Add"}</button>
    </form>

    {error && <p className="adm-error" role="alert">{error}</p>}

    {!rows ? !error && <div className="adm-skel tall" /> : <>
      {leftover.length > 0 && <div className="adm-goals-carry">
        <span><b>{leftover.length}</b> unfinished {leftover.length === 1 ? "goal" : "goals"} from {periodName(period, previousKey)}</span>
        <button type="button" className="adm-btn sm" disabled={copying} onClick={() => void bringForward()}>{copying ? "Adding…" : `Add to ${periodName(period, key, "short")}`}</button>
      </div>}
      {inPeriod.length === 0 ? <section className="adm-card"><Empty icon="target" title={`No goals for ${periodName(period, key)}`}>Type a goal above and press Add. Give it a target number if you want to count progress.</Empty></section> : <>
        {open.length > 0 && <section className="adm-card adm-goals-list"><h3>To do <small>{open.length}</small></h3><ul>{open.map(row)}</ul></section>}
        {done.length > 0 && <section className="adm-card adm-goals-list"><h3>Done <small>{done.length}</small></h3><ul>{done.map(row)}</ul></section>}
      </>}
    </>}

    {editing && <GoalEditor goal={editing} close={() => setEditing(null)} saved={(g) => { replace(g); setEditing(null); }} />}
    {deleting && <ConfirmDelete title="Delete this goal?" close={() => setDeleting(null)} onConfirm={async () => {
      await api(`vault/goals/${deleting.id}`, { method: "DELETE", body: { revision: deleting.revision } });
      setRows((list) => list?.filter((g) => g.id !== deleting.id) ?? null);
      setDeleting(null);
    }}>This removes <b>{deleting.title}</b>.</ConfirmDelete>}
  </div>;
}

function GoalEditor({ goal, close, saved }: { goal: GoalRecord; close: () => void; saved: (goal: GoalRecord) => void }) {
  const [form, setForm] = useState({ title: goal.title, target: goal.target ? String(goal.target) : "", current: String(goal.current || ""), unit: goal.unit, notes: goal.notes });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm({ ...form, [k]: e.target.value });
  const target = Math.max(0, Number(form.target) || 0);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true); setError("");
    try {
      const currentValue = target ? Math.min(target, Math.max(0, Number(form.current) || 0)) : 0;
      saved(await saveGoal({ ...goal, title: form.title.trim(), target, current: currentValue, unit: target ? form.unit.trim() : "", notes: form.notes.trim(),
        done: target ? currentValue >= target : goal.done }));
    } catch (e) { setError((e as Error).message); setBusy(false); }
  }

  return <Modal title="Edit goal" onClose={close}>
    <form className="adm-stack" onSubmit={submit}>
      <Field label="Goal"><input required maxLength={160} value={form.title} onChange={set("title")} autoFocus /></Field>
      <div className="adm-goals-fields">
        <Field label="Target" hint="Leave empty for a simple done / not done goal"><input type="number" min={0} step="any" value={form.target} onChange={set("target")} placeholder="e.g. 4" /></Field>
        {target > 0 && <Field label="Done so far"><input type="number" min={0} max={target} step="any" value={form.current} onChange={set("current")} placeholder="0" /></Field>}
        {target > 0 && <Field label="Unit"><input maxLength={20} value={form.unit} onChange={set("unit")} placeholder="videos, ৳, kg…" /></Field>}
      </div>
      <Field label="Notes"><textarea rows={3} maxLength={4000} value={form.notes} onChange={set("notes")} placeholder="Why it matters, or the next step" /></Field>
      {error && <p className="adm-error" role="alert">{error}</p>}
      <div className="adm-task-nav">
        <button type="button" className="adm-btn" onClick={close}>Cancel</button>
        <button className="adm-btn primary" disabled={busy || !form.title.trim()}>{busy ? "Saving…" : "Save"}</button>
      </div>
    </form>
  </Modal>;
}
