"use client";

import { useCallback, useEffect, useRef, useState, type FormEvent } from "react";
import { goalProgress, type GoalEntry, type GoalPeriod, type GoalRecord } from "@/lib/vault";
import { api, Empty, Field, Icon, Modal } from "./ui";
import { ConfirmDelete } from "./ConfirmDelete";
import { RowMenu } from "./LoansView";

// Dhaka is UTC+6 all year, so "this month" follows the owner's clock.
const nowKey = () => new Date(Date.now() + 6 * 3600_000).toISOString().slice(0, 7);
const currentKey = (period: GoalPeriod) => period === "month" ? nowKey() : nowKey().slice(0, 4);
const monthLabel = (key: string, style: "long" | "short" = "long") =>
  new Date(`${key}-01T00:00:00Z`).toLocaleDateString("en-US", { month: style, year: "numeric", timeZone: "UTC" });
const shiftKey = (period: GoalPeriod, key: string, by: number) => {
  if (period === "year") return String(Number(key) + by);
  const [y, m] = key.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1 + by, 1)).toISOString().slice(0, 7);
};
const periodName = (period: GoalPeriod, key: string, style: "long" | "short" = "long") => period === "year" ? key : monthLabel(key, style);
const fmt = (n: number) => new Intl.NumberFormat("en-US", { maximumFractionDigits: 2 }).format(n);
const order = (g: GoalRecord) => g.createdAt ?? g.updatedAt;
const stepOf = (target: number) => target >= 50 ? Math.max(1, Math.round(target / 20)) : 1;

type Draft = GoalEntry & { id?: string; revision?: number };
const toBody = (g: Draft) => ({ title: g.title, period: g.period, periodKey: g.periodKey, target: g.target, current: g.current,
  unit: g.unit ?? "", done: g.done, notes: g.notes ?? "", revision: g.revision });

export function GoalsView() {
  const [rows, setRows] = useState<GoalRecord[] | null>(null);
  const [error, setError] = useState("");
  const [period, setPeriod] = useState<GoalPeriod>("month");
  const [keys, setKeys] = useState<Record<GoalPeriod, string>>(() => ({ month: currentKey("month"), year: currentKey("year") }));
  const [saving, setSaving] = useState(0);
  const [editor, setEditor] = useState<GoalRecord | "new" | null>(null);
  const [deleting, setDeleting] = useState<GoalRecord | null>(null);
  const [title, setTitle] = useState("");
  const [target, setTarget] = useState("");
  const [adding, setAdding] = useState(false);
  const [copying, setCopying] = useState(false);

  // Clicks change the goal on screen at once; saves run one at a time per goal
  // and always send the newest version, so quick +/+/+ taps are never lost.
  const latest = useRef(new Map<string, GoalRecord>());
  const inFlight = useRef(new Set<string>());
  const dirty = useRef(new Set<string>());

  const load = useCallback(() => api<GoalRecord[]>("vault/goals")
    .then((list) => { setRows(list); latest.current = new Map(list.map((g) => [g.id, g])); setError(""); })
    .catch((e: Error) => setError(e.message)), []);
  useEffect(() => { void load(); }, [load]);

  const put = (record: GoalRecord) => {
    latest.current.set(record.id, record);
    setRows((list) => list?.some((g) => g.id === record.id) ? list.map((g) => g.id === record.id ? record : g) : [...(list ?? []), record]);
  };

  async function flush(id: string) {
    if (inFlight.current.has(id)) return;
    inFlight.current.add(id);
    setSaving((n) => n + 1);
    try {
      while (dirty.current.has(id)) {
        dirty.current.delete(id);
        const goal = latest.current.get(id);
        if (!goal) break;
        const saved = await api<GoalRecord>(`vault/goals/${id}`, { body: toBody(goal) });
        // Keep any change made while this save was on its way; just take the new revision.
        const now = latest.current.get(id);
        put(dirty.current.has(id) && now ? { ...now, revision: saved.revision, updatedAt: saved.updatedAt } : saved);
      }
    } catch (e) {
      dirty.current.delete(id);
      setError(`Couldn't save: ${(e as Error).message}`);
      void load();
    } finally {
      inFlight.current.delete(id);
      setSaving((n) => n - 1);
    }
  }

  function change(goal: GoalRecord, patch: Partial<GoalEntry>) {
    const base = latest.current.get(goal.id) ?? goal;
    const next = { ...base, ...patch };
    // Reaching the target ticks the goal; dropping below it un-ticks it.
    if (next.target > 0 && "current" in patch) next.done = next.current >= next.target;
    put(next);
    dirty.current.add(goal.id);
    setError("");
    void flush(goal.id);
  }

  const key = keys[period];
  const setKey = (value: string) => setKeys((k) => ({ ...k, [period]: value }));
  const current = currentKey(period);
  const inPeriod = (rows ?? []).filter((g) => g.period === period && g.periodKey === key).sort((a, b) => order(a) - order(b));
  const open = inPeriod.filter((g) => !g.done);
  const done = inPeriod.filter((g) => g.done);
  const score = inPeriod.length ? inPeriod.reduce((sum, g) => sum + goalProgress(g), 0) / inPeriod.length : 0;
  const pct = Math.round(score * 100);
  const previousKey = shiftKey(period, key, -1);
  const leftover = (rows ?? []).filter((g) => g.period === period && g.periodKey === previousKey && !g.done)
    .filter((g) => !inPeriod.some((n) => n.title.trim().toLowerCase() === g.title.trim().toLowerCase()));

  async function create(draft: Draft) {
    const saved = await api<GoalRecord>("vault/goals", { body: toBody({ ...draft, revision: undefined }) });
    put(saved);
    return saved;
  }

  async function quickAdd(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!title.trim() || adding) return;
    setAdding(true);
    try {
      await create({ title: title.trim(), period, periodKey: key, target: Math.max(0, Number(target) || 0), current: 0, unit: "", done: false, notes: "" });
      setTitle(""); setTarget(""); setError("");
    } catch (e) { setError(`Couldn't add the goal: ${(e as Error).message}`); }
    finally { setAdding(false); }
  }

  async function bringForward() {
    setCopying(true);
    try {
      for (const g of leftover) await create({ ...g, periodKey: key, current: g.target ? g.current : 0, done: false });
    } catch (e) { setError((e as Error).message); }
    finally { setCopying(false); }
  }

  const row = (goal: GoalRecord) => {
    const progress = Math.round(goalProgress(goal) * 100);
    const step = stepOf(goal.target);
    return <li key={goal.id} className={`adm-goal${goal.done ? " done" : ""}`}>
      <button type="button" className="adm-goal-check" aria-pressed={goal.done}
        aria-label={goal.done ? `Mark "${goal.title}" as not done` : `Mark "${goal.title}" as done`}
        onClick={() => change(goal, { done: !goal.done })}>
        <Icon name="check" size={13} />
      </button>
      <button type="button" className="adm-goal-main" onClick={() => setEditor(goal)} aria-label={`Edit ${goal.title}`}>
        <b>{goal.title}</b>
        {goal.notes && <span className="adm-goal-notes">{goal.notes}</span>}
        {goal.target > 0 && <span className="adm-goal-bar" aria-hidden><i style={{ width: `${progress}%` }} /></span>}
      </button>
      {goal.target > 0 && <div className="adm-goal-step" role="group" aria-label={`Progress for ${goal.title}`}>
        <button type="button" aria-label="Decrease progress" disabled={goal.current <= 0}
          onClick={() => change(goal, { current: Math.max(0, goal.current - step) })}>−</button>
        <span><b>{fmt(goal.current)}</b>/{fmt(goal.target)}{goal.unit && <small> {goal.unit}</small>}</span>
        <button type="button" aria-label="Increase progress" disabled={goal.current >= goal.target}
          onClick={() => change(goal, { current: Math.min(goal.target, goal.current + step) })}>+</button>
      </div>}
      <RowMenu label={`Actions for ${goal.title}`} items={[
        { label: "Edit", icon: "form", run: () => setEditor(goal) },
        { label: "Delete", icon: "trash", danger: true, run: () => setDeleting(goal) },
      ]} />
    </li>;
  };

  return <div className="adm-stack adm-project-page adm-goals">
    <header className="adm-head">
      <div><h1>Goals</h1><p className="adm-hint">Set what you want to finish, then tick it off as you go</p></div>
      <button type="button" className="adm-btn primary" onClick={() => setEditor("new")}><Icon name="plus" size={15} /> New goal</button>
    </header>

    <div className="adm-goals-bar">
      <div className="adm-goals-seg" role="group" aria-label="Goal period">
        {(["month", "year"] as const).map((p) => <button key={p} type="button" className={period === p ? "on" : ""}
          aria-pressed={period === p} onClick={() => setPeriod(p)}>{p === "month" ? "Monthly" : "Yearly"}</button>)}
      </div>
      <div className="adm-goals-nav">
        <button type="button" aria-label={`Previous ${period}`} onClick={() => setKey(shiftKey(period, key, -1))}><Icon name="left" size={16} /></button>
        <b>{periodName(period, key)}</b>
        <button type="button" aria-label={`Next ${period}`} onClick={() => setKey(shiftKey(period, key, 1))}><Icon name="right" size={16} /></button>
      </div>
      {key !== current && <button type="button" className="adm-btn sm" onClick={() => setKey(current)}>Back to {period === "month" ? "this month" : "this year"}</button>}
      <span className="adm-goals-saving" aria-live="polite">{saving > 0 ? "Saving…" : rows ? "All changes saved" : ""}</span>
    </div>

    <section className="adm-card adm-goals-score">
      <div className="adm-goals-ring" style={{ background: `conic-gradient(var(--a-green) ${pct * 3.6}deg, #eef0ec 0)` }} aria-hidden><span>{pct}%</span></div>
      <div className="adm-goals-score-text">
        <span className="adm-section-kicker">{key === current ? (period === "month" ? "This month" : "This year") : periodName(period, key)}</span>
        <h2>{inPeriod.length ? `${done.length} of ${inPeriod.length} goals done` : "No goals yet"}</h2>
        <p className="adm-hint">{!inPeriod.length ? "Add your first goal below." : open.length ? `${open.length} left to do. Keep going.` : "Everything is done. Great work!"}</p>
      </div>
    </section>

    <form className="adm-goals-add" onSubmit={quickAdd}>
      <input aria-label="New goal" placeholder={`New goal for ${periodName(period, key)}`} maxLength={160} value={title} onChange={(e) => setTitle(e.target.value)} />
      <input aria-label="Target number (optional)" className="adm-goals-target" type="number" min={0} step="any" inputMode="decimal"
        placeholder="Target (optional)" title="A number to count towards, like 4 videos" value={target} onChange={(e) => setTarget(e.target.value)} />
      <button className="adm-btn primary" disabled={!title.trim() || adding}><Icon name="plus" size={15} /> {adding ? "Adding…" : "Add"}</button>
    </form>

    {error && <div className="adm-load-error" role="alert"><p>{error}</p><button type="button" className="adm-btn sm" onClick={() => { setError(""); void load(); }}>Reload</button></div>}

    {!rows ? !error && <div className="adm-skel tall" /> : <>
      {leftover.length > 0 && <div className="adm-goals-carry">
        <span><b>{leftover.length}</b> unfinished {leftover.length === 1 ? "goal" : "goals"} from {periodName(period, previousKey)}</span>
        <button type="button" className="adm-btn sm" disabled={copying} onClick={() => void bringForward()}>{copying ? "Adding…" : `Move to ${periodName(period, key, "short")}`}</button>
      </div>}
      {inPeriod.length === 0 ? <section className="adm-card"><Empty icon="target" title={`No goals for ${periodName(period, key)}`}>Type a goal above and press Add. Give it a target if you want to count progress, like 4 videos.</Empty></section> : <>
        {open.length > 0 && <section className="adm-card adm-goals-list"><h3>To do <small>{open.length}</small></h3><ul>{open.map(row)}</ul></section>}
        {done.length > 0 && <section className="adm-card adm-goals-list"><h3>Done <small>{done.length}</small></h3><ul>{done.map(row)}</ul></section>}
      </>}
    </>}

    {editor && <GoalEditor goal={editor === "new" ? undefined : latest.current.get(editor.id) ?? editor} period={period} periodKey={key}
      close={() => setEditor(null)}
      submit={async (draft) => {
        if (editor === "new") await create(draft);
        else {
          const base = latest.current.get(editor.id) ?? editor;
          put(await api<GoalRecord>(`vault/goals/${editor.id}`, { body: toBody({ ...draft, revision: base.revision }) }));
        }
        if (draft.period !== period || draft.periodKey !== key) { setPeriod(draft.period); setKeys((k) => ({ ...k, [draft.period]: draft.periodKey })); }
        setEditor(null);
      }} />}
    {deleting && <ConfirmDelete title="Delete this goal?" close={() => setDeleting(null)} onConfirm={async () => {
      const base = latest.current.get(deleting.id) ?? deleting;
      await api(`vault/goals/${deleting.id}`, { method: "DELETE", body: { revision: base.revision } });
      latest.current.delete(deleting.id);
      setRows((list) => list?.filter((g) => g.id !== deleting.id) ?? null);
      setDeleting(null);
    }}>This removes <b>{deleting.title}</b>.</ConfirmDelete>}
  </div>;
}

function GoalEditor({ goal, period, periodKey, close, submit }: {
  goal?: GoalRecord; period: GoalPeriod; periodKey: string; close: () => void; submit: (draft: Draft) => Promise<void>;
}) {
  const [form, setForm] = useState({
    title: goal?.title ?? "", period: goal?.period ?? period, month: (goal?.period ?? period) === "month" ? goal?.periodKey ?? periodKey : nowKey(),
    year: (goal?.period ?? period) === "year" ? goal?.periodKey ?? periodKey : (goal?.periodKey ?? periodKey).slice(0, 4),
    target: goal?.target ? String(goal.target) : "", current: goal?.current ? String(goal.current) : "", unit: goal?.unit ?? "", notes: goal?.notes ?? "",
  });
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const set = (k: keyof typeof form) => (e: { target: { value: string } }) => setForm((f) => ({ ...f, [k]: e.target.value }));
  const target = Math.max(0, Number(form.target) || 0);
  const validKey = form.period === "month" ? /^\d{4}-(0[1-9]|1[0-2])$/.test(form.month) : /^\d{4}$/.test(form.year);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!form.title.trim() || !validKey) return;
    setBusy(true); setError("");
    try {
      const value = target ? Math.min(target, Math.max(0, Number(form.current) || 0)) : 0;
      const reached = target > 0 && value >= target;
      const wasReached = !!goal && goal.target > 0 && goal.current >= goal.target;
      await submit({
        title: form.title.trim(), period: form.period, periodKey: form.period === "month" ? form.month : form.year,
        target, current: value, unit: target ? form.unit.trim() : "", notes: form.notes.trim(),
        // Numbers decide when they changed; otherwise keep the tick as it was.
        done: target > 0 && (reached !== wasReached || !goal) ? reached : goal?.done ?? false,
      });
    } catch (e) { setError((e as Error).message); setBusy(false); }
  }

  return <Modal title={goal ? "Edit goal" : "New goal"} onClose={close}>
    <form className="adm-stack" onSubmit={save}>
      <Field label="Goal"><input required maxLength={160} value={form.title} onChange={set("title")} placeholder="e.g. Publish 4 YouTube videos" autoFocus /></Field>
      <div className="adm-goals-fields">
        <Field label="Type">
          <select value={form.period} onChange={(e) => setForm((f) => ({ ...f, period: e.target.value as GoalPeriod }))}>
            <option value="month">Monthly goal</option><option value="year">Yearly goal</option>
          </select>
        </Field>
        {form.period === "month"
          ? <Field label="Month"><input type="month" required value={form.month} onChange={set("month")} /></Field>
          : <Field label="Year"><input type="number" required min={2000} max={2100} value={form.year} onChange={set("year")} /></Field>}
      </div>
      <div className="adm-goals-fields">
        <Field label="Target (optional)"><input type="number" min={0} step="any" value={form.target} onChange={set("target")} placeholder="e.g. 4" /></Field>
        {target > 0 && <Field label="Done so far"><input type="number" min={0} max={target} step="any" value={form.current} onChange={set("current")} placeholder="0" /></Field>}
        {target > 0 && <Field label="Unit"><input maxLength={20} value={form.unit} onChange={set("unit")} placeholder="videos, ৳, kg…" /></Field>}
      </div>
      <p className="adm-hint">Leave the target empty for a simple goal you just tick when it&apos;s done.</p>
      <Field label="Notes"><textarea rows={3} maxLength={4000} value={form.notes} onChange={set("notes")} placeholder="Why it matters, or the next step" /></Field>
      {error && <p className="adm-error" role="alert">{error}</p>}
      <div className="adm-task-nav">
        <button type="button" className="adm-btn" onClick={close}>Cancel</button>
        <button className="adm-btn primary" disabled={busy || !form.title.trim() || !validKey}>{busy ? "Saving…" : goal ? "Save" : "Add goal"}</button>
      </div>
    </form>
  </Modal>;
}
