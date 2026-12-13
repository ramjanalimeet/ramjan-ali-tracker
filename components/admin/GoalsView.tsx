"use client";

import { useEffect, useState, type FormEvent } from "react";
import { dhakaDay } from "@/lib/projects";
import { GOAL_CATEGORIES, goalProgress, type GoalEntry, type GoalPeriod, type GoalRecord } from "@/lib/vault";
import { api, Empty, Field, Icon, Modal } from "./ui";
import { ConfirmDelete } from "./ConfirmDelete";
import { RowMenu } from "./LoansView";

const monthLabel = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const monthShort = new Intl.DateTimeFormat("en-GB", { month: "short", timeZone: "UTC" });
const numberFmt = new Intl.NumberFormat("en-BD", { maximumFractionDigits: 2 });
const CURRENCY = new Set(["৳", "$", "€", "£", "₹"]);

type Status = "Done" | "On track" | "Behind" | "Upcoming" | "Missed";
const STATUS_CLASS: Record<Status, string> = {
  Done: "status-active", "On track": "status-completed", Behind: "status-pending", Upcoming: "", Missed: "status-missed",
};

const category = (id: string) => GOAL_CATEGORIES.find((c) => c.id === id) ?? GOAL_CATEGORIES[GOAL_CATEGORIES.length - 1];
export const amount = (value: number, unit: string) => CURRENCY.has(unit) ? `${unit}${numberFmt.format(value)}` : `${numberFmt.format(value)}${unit ? ` ${unit}` : ""}`;

function shiftKey(period: GoalPeriod, key: string, by: number) {
  if (period === "year") return String(Number(key) + by);
  const date = new Date(`${key}-01T00:00:00Z`);
  date.setUTCMonth(date.getUTCMonth() + by);
  return date.toISOString().slice(0, 7);
}

/** Share of the period already gone (0–1), or -1 before it starts / 2 after it ends. */
function elapsed(period: GoalPeriod, key: string, today: string) {
  const start = new Date(period === "year" ? `${key}-01-01T00:00:00Z` : `${key}-01T00:00:00Z`);
  const end = new Date(start);
  if (period === "year") end.setUTCFullYear(end.getUTCFullYear() + 1); else end.setUTCMonth(end.getUTCMonth() + 1);
  const now = new Date(`${today}T12:00:00Z`);
  if (now < start) return -1;
  if (now >= end) return 2;
  return (now.getTime() - start.getTime()) / (end.getTime() - start.getTime());
}

function daysLeft(period: GoalPeriod, key: string, today: string) {
  const end = new Date(period === "year" ? `${Number(key) + 1}-01-01T00:00:00Z` : `${shiftKey("month", key, 1)}-01T00:00:00Z`);
  return Math.max(0, Math.ceil((end.getTime() - new Date(`${today}T00:00:00Z`).getTime()) / 86_400_000));
}

function statusOf(goal: GoalRecord, today: string): Status {
  const progress = goalProgress(goal);
  if (progress >= 1) return "Done";
  const time = elapsed(goal.period, goal.periodKey, today);
  if (time < 0) return "Upcoming";
  if (time > 1) return "Missed";
  if (goal.target === 0) return "On track";
  return progress + 0.1 >= time ? "On track" : "Behind";
}

function Ring({ value, size = 44, stroke = 5, color = "var(--a-green)" }: { value: number; size?: number; stroke?: number; color?: string }) {
  const r = (size - stroke) / 2;
  const c = 2 * Math.PI * r;
  return <svg className="adm-ring" width={size} height={size} viewBox={`0 0 ${size} ${size}`} aria-hidden="true">
    <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="var(--a-hover)" strokeWidth={stroke} />
    <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke={color} strokeWidth={stroke} strokeLinecap="round"
      strokeDasharray={`${c * Math.min(1, value)} ${c}`} transform={`rotate(-90 ${size / 2} ${size / 2})`} />
  </svg>;
}

export function GoalsView() {
  const today = dhakaDay();
  const [rows, setRows] = useState<GoalRecord[] | null>(null);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [period, setPeriod] = useState<GoalPeriod>("month");
  const [key, setKey] = useState(today.slice(0, 7));
  const [editor, setEditor] = useState<GoalRecord | "new" | null>(null);
  const [updating, setUpdating] = useState<GoalRecord | null>(null);
  const [deleting, setDeleting] = useState<GoalRecord | null>(null);
  const [busy, setBusy] = useState(false);
  const [actionError, setActionError] = useState("");

  useEffect(() => {
    let active = true;
    api<GoalRecord[]>("vault/goals").then((list) => { if (active) { setRows(list); setError(""); } })
      .catch((e: Error) => { if (active) setError(e.message); });
    return () => { active = false; };
  }, [refresh]);

  const currentKey = period === "month" ? today.slice(0, 7) : today.slice(0, 4);
  const goals = (rows ?? []).filter((g) => g.period === period && g.periodKey === key)
    .sort((a, b) => Number(goalProgress(a) >= 1) - Number(goalProgress(b) >= 1) || a.title.localeCompare(b.title));
  const previousKey = shiftKey(period, key, -1);
  const previous = (rows ?? []).filter((g) => g.period === period && g.periodKey === previousKey);
  const overall = goals.length ? goals.reduce((sum, g) => sum + goalProgress(g), 0) / goals.length : 0;
  const statuses = goals.map((g) => statusOf(g, today));
  const doneCount = statuses.filter((s) => s === "Done").length;
  const onTrack = statuses.filter((s) => s === "On track").length;
  const behind = statuses.filter((s) => s === "Behind" || s === "Missed").length;
  const time = elapsed(period, key, today);
  const label = period === "month" ? monthLabel.format(new Date(`${key}-01T00:00:00Z`)) : key;

  function switchPeriod(next: GoalPeriod) {
    setPeriod(next);
    setKey(next === "month" ? (period === "year" && key !== today.slice(0, 4) ? `${key}-01` : today.slice(0, 7)) : key.slice(0, 4));
  }

  function saved(goal: GoalRecord) {
    setRows((list) => list?.some((g) => g.id === goal.id) ? list.map((g) => g.id === goal.id ? goal : g) : [goal, ...(list ?? [])]);
    setEditor(null);
    setUpdating(null);
  }

  async function quickSave(goal: GoalRecord, patch: Partial<GoalEntry>) {
    setActionError("");
    try { saved(await saveGoal({ ...goal, ...patch })); }
    catch (e) { setActionError((e as Error).message); }
  }

  async function copyPrevious() {
    if (busy) return;
    setBusy(true);
    setActionError("");
    try {
      for (const g of previous) {
        saved(await saveGoal({ ...g, id: undefined, revision: undefined, periodKey: key, current: 0, done: false }));
      }
    } catch (e) { setActionError((e as Error).message); }
    finally { setBusy(false); }
  }

  const months = period === "year" ? Array.from({ length: 12 }, (_, i) => {
    const monthKey = `${key}-${String(i + 1).padStart(2, "0")}`;
    const list = (rows ?? []).filter((g) => g.period === "month" && g.periodKey === monthKey);
    const progress = list.length ? list.reduce((sum, g) => sum + goalProgress(g), 0) / list.length : 0;
    return { monthKey, list, progress, done: list.filter((g) => goalProgress(g) >= 1).length };
  }) : [];

  return (
    <div className="adm-stack adm-project-page adm-goals">
      <div className="adm-vault-bar">
        <div className="adm-seg" role="tablist" aria-label="Goal period">
          {(["month", "year"] as const).map((p) => <button key={p} type="button" role="tab" aria-selected={period === p}
            className={period === p ? "on" : undefined} onClick={() => switchPeriod(p)}>{p === "month" ? "Monthly" : "Yearly"}</button>)}
        </div>
        <div className="adm-period-nav">
          <button type="button" className="adm-icon-btn" aria-label="Previous" onClick={() => setKey(shiftKey(period, key, -1))}><Icon name="left" size={16} /></button>
          <strong>{label}</strong>
          <button type="button" className="adm-icon-btn" aria-label="Next" onClick={() => setKey(shiftKey(period, key, 1))}><Icon name="right" size={16} /></button>
          {key !== currentKey && <button type="button" className="adm-btn sm" onClick={() => setKey(currentKey)}>{period === "month" ? "This month" : "This year"}</button>}
        </div>
        <button type="button" className="adm-btn primary" disabled={!rows} onClick={() => setEditor("new")}><Icon name="plus" size={15} />Add goal</button>
      </div>

      <div className="adm-project-summary adm-loans-summary adm-goal-summary" aria-label="Goal summary">
        <div className="adm-project-stat adm-goal-overall">
          <span className="adm-goal-ring"><Ring value={overall} size={40} /><b>{Math.round(overall * 100)}%</b></span>
          <span>Overall progress</span><strong>{goals.length ? `${Math.round(overall * 100)}%` : "—"}</strong>
          <small>{time >= 0 && time <= 1 ? `${Math.round(time * 100)}% of the ${period} gone` : time > 1 ? `${label} has ended` : "Hasn't started yet"}</small>
        </div>
        <div className="adm-project-stat">
          <span className="adm-project-stat-icon tone-green"><Icon name="check" size={16} /></span>
          <span>Completed</span><strong>{doneCount} of {goals.length}</strong><small>{goals.length ? "goals reached" : "No goals yet"}</small>
        </div>
        <div className="adm-project-stat">
          <span className="adm-project-stat-icon tone-blue"><Icon name="sparkle" size={16} /></span>
          <span>On track</span><strong>{onTrack}</strong><small>{behind ? `${behind} need attention` : "Nothing falling behind"}</small>
        </div>
        <div className="adm-project-stat">
          <span className="adm-project-stat-icon tone-amber"><Icon name="clock" size={16} /></span>
          <span>Days left</span><strong>{time > 1 ? "0" : daysLeft(period, key, today)}</strong><small>in {label}</small>
        </div>
      </div>

      {period === "year" && <section className="adm-card adm-goal-months" aria-label="Monthly goals this year">
        <h3 className="adm-doc-section">Month by month</h3>
        <div className="adm-goal-month-grid">
          {months.map(({ monthKey, list, progress, done }) => <button type="button" key={monthKey}
            className={`adm-goal-month${monthKey === today.slice(0, 7) ? " now" : ""}`} onClick={() => { setPeriod("month"); setKey(monthKey); }}>
            <span>{monthShort.format(new Date(`${monthKey}-01T00:00:00Z`))}</span>
            <i><b style={{ height: `${Math.round(progress * 100)}%` }} /></i>
            <small>{list.length ? `${done}/${list.length}` : "—"}</small>
          </button>)}
        </div>
      </section>}

      {actionError && <p className="adm-error" role="alert">{actionError}</p>}
      {error ? <div className="adm-card adm-project-empty">
        <p className="adm-error" role="alert">{error}</p>
        <button type="button" className="adm-btn sm" onClick={() => { setError(""); setRefresh((n) => n + 1); }}>Retry</button>
      </div> : !rows ? <div className="adm-goal-grid">{[0, 1, 2].map((n) => <div key={n} className="adm-goal-card adm-skel" />)}</div>
        : goals.length ? <div className="adm-goal-grid">
          {goals.map((goal) => {
            const cat = category(goal.category);
            const progress = goalProgress(goal);
            const status = statusOf(goal, today);
            return <article key={goal.id} className={`adm-goal-card${progress >= 1 ? " is-done" : ""}`} style={{ "--goal": cat.color } as React.CSSProperties}>
              <header>
                <span className="adm-goal-cat"><Icon name={cat.icon} size={13} />{cat.id}</span>
                <span className={`adm-project-status ${STATUS_CLASS[status]}`}>{status}</span>
                <RowMenu label={goal.title} items={[
                  { label: "Edit goal", icon: "form", run: () => setEditor(goal) },
                  ...(progress < 1 ? [{ label: "Mark as done", icon: "check", run: () => void quickSave(goal, { done: true }) }]
                    : [{ label: "Mark as not done", icon: "refresh", run: () => void quickSave(goal, { done: false, current: goal.target > 0 && goal.current >= goal.target ? 0 : goal.current }) }]),
                  { label: "Delete goal", icon: "trash", danger: true, run: () => setDeleting(goal) },
                ]} />
              </header>
              <h3>{goal.title}</h3>
              {goal.target > 0 ? <div className="adm-goal-progress">
                <div className="adm-goal-numbers">
                  <strong>{Math.round(progress * 100)}%</strong>
                  <span>{amount(goal.current, goal.unit)} <em>of {amount(goal.target, goal.unit)}</em></span>
                </div>
                <span className="adm-goal-bar"><i style={{ width: `${progress * 100}%` }} /></span>
              </div> : <p className="adm-goal-yesno">{progress >= 1 ? "Achieved" : "Not done yet"}</p>}
              {goal.notes && <p className="adm-goal-notes">{goal.notes}</p>}
              <footer>
                {goal.target > 0 && progress < 1 && <button type="button" className="adm-btn sm" onClick={() => setUpdating(goal)}><Icon name="plus" size={14} />Update progress</button>}
                {goal.target === 0 && <button type="button" className={`adm-btn sm${progress >= 1 ? "" : " primary"}`} onClick={() => void quickSave(goal, { done: progress < 1 })}>
                  <Icon name={progress >= 1 ? "refresh" : "check"} size={14} />{progress >= 1 ? "Undo" : "Mark done"}</button>}
                {goal.target > 0 && progress >= 1 && <span className="adm-goal-win"><Icon name="check" size={14} />Goal reached</span>}
              </footer>
            </article>;
          })}
        </div> : <div className="adm-card adm-doc-empty">
          <Empty icon="sparkle" title={`No ${period === "month" ? "monthly" : "yearly"} goals for ${label}`}>
            Set a few clear targets, like a savings amount, videos to publish or books to read, and track them here.
          </Empty>
          <div className="adm-doc-actions">
            <button type="button" className="adm-btn primary" onClick={() => setEditor("new")}><Icon name="plus" size={15} />Add a goal</button>
            {previous.length > 0 && <button type="button" className="adm-btn" disabled={busy} onClick={() => void copyPrevious()}>
              <Icon name="copy" size={15} />{busy ? "Copying…" : `Copy ${previous.length} ${previous.length === 1 ? "goal" : "goals"} from ${period === "month" ? monthLabel.format(new Date(`${previousKey}-01T00:00:00Z`)) : previousKey}`}
            </button>}
          </div>
        </div>}

      {editor && <GoalEditor goal={editor === "new" ? undefined : editor} period={period} periodKey={key} save={saved} close={() => setEditor(null)} />}
      {updating && <ProgressModal goal={updating} save={saved} close={() => setUpdating(null)} />}
      {deleting && <ConfirmDelete title="Delete this goal?" close={() => setDeleting(null)} onConfirm={async () => {
        await api(`vault/goals/${deleting.id}`, { method: "DELETE", body: { revision: deleting.revision } });
        setRows((list) => list?.filter((g) => g.id !== deleting.id) ?? null);
        setDeleting(null);
      }}>This permanently removes the goal <b>{deleting.title}</b>.</ConfirmDelete>}
    </div>
  );
}

function saveGoal(goal: GoalEntry & { id?: string; revision?: number }) {
  return api<GoalRecord>(goal.id ? `vault/goals/${goal.id}` : "vault/goals", {
    body: {
      title: goal.title, period: goal.period, periodKey: goal.periodKey, category: goal.category, target: goal.target,
      current: goal.current, unit: goal.unit, done: goal.done, notes: goal.notes, revision: goal.revision,
    },
  });
}

function GoalEditor({ goal, period, periodKey, save, close }: {
  goal?: GoalRecord; period: GoalPeriod; periodKey: string; save: (g: GoalRecord) => void; close: () => void;
}) {
  const [kind, setKind] = useState<"number" | "yesno">(goal && goal.target === 0 ? "yesno" : "number");
  const [cat, setCat] = useState(goal?.category ?? GOAL_CATEGORIES[0].id);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const goalPeriod = goal?.period ?? period;
  const goalKey = goal?.periodKey ?? periodKey;

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const f = new FormData(event.currentTarget);
    const num = (name: string) => Number(f.get(name) || 0);
    const target = kind === "number" ? num("target") : 0;
    if (kind === "number" && target <= 0) return setError("Enter a target above zero");
    setBusy(true);
    setError("");
    try {
      save(await saveGoal({
        id: goal?.id, revision: goal?.revision, title: String(f.get("title")), period: goalPeriod, periodKey: String(f.get("periodKey") || goalKey),
        category: cat, target, current: kind === "number" ? num("current") : 0, unit: kind === "number" ? String(f.get("unit") ?? "") : "",
        done: kind === "yesno" ? goal?.done ?? false : goal?.done && target > 0 ? num("current") >= target : false, notes: String(f.get("notes") ?? ""),
      }));
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return <Modal title={goal ? "Edit goal" : `New ${goalPeriod === "month" ? "monthly" : "yearly"} goal`} onClose={close}>
    <form className="adm-stack" onSubmit={submit}>
      <Field label="Goal"><input name="title" maxLength={160} defaultValue={goal?.title} placeholder="e.g. Save ৳50,000 or publish 8 videos" required autoFocus /></Field>
      <div className="adm-goal-cats" role="radiogroup" aria-label="Category">
        {GOAL_CATEGORIES.map((c) => <button type="button" key={c.id} role="radio" aria-checked={cat === c.id} className={cat === c.id ? "on" : undefined}
          style={{ "--goal": c.color } as React.CSSProperties} onClick={() => setCat(c.id)}><Icon name={c.icon} size={14} />{c.id}</button>)}
      </div>
      <div className="adm-seg wide" role="tablist" aria-label="Goal type">
        <button type="button" role="tab" aria-selected={kind === "number"} className={kind === "number" ? "on" : undefined} onClick={() => setKind("number")}>Number target</button>
        <button type="button" role="tab" aria-selected={kind === "yesno"} className={kind === "yesno" ? "on" : undefined} onClick={() => setKind("yesno")}>Yes / no</button>
      </div>
      {kind === "number" && <div className="adm-goal-form-row">
        <Field label="Target"><input name="target" type="number" min="0.01" step="any" defaultValue={goal?.target || undefined} placeholder="50000" required /></Field>
        <Field label="Unit"><input name="unit" maxLength={20} list="goal-units" defaultValue={goal?.unit ?? ""} placeholder="৳, videos, kg…" /></Field>
        <Field label="Done so far"><input name="current" type="number" min="0" step="any" defaultValue={goal?.current ?? 0} /></Field>
        <datalist id="goal-units">{["৳", "$", "videos", "subscribers", "books", "kg", "hours", "clients", "%"].map((u) => <option key={u} value={u} />)}</datalist>
      </div>}
      <Field label={goalPeriod === "month" ? "Month" : "Year"}>
        {goalPeriod === "month" ? <input name="periodKey" type="month" defaultValue={goalKey} required />
          : <input name="periodKey" type="number" min={2000} max={2100} defaultValue={goalKey} required />}
      </Field>
      <Field label="Notes"><textarea name="notes" rows={2} maxLength={4000} defaultValue={goal?.notes} placeholder="Why it matters, or the plan to get there" /></Field>
      {error && <p className="adm-error" role="alert">{error}</p>}
      <button type="submit" className="adm-btn primary self-start" disabled={busy}>{busy ? "Saving…" : goal ? "Save goal" : "Add goal"}</button>
    </form>
  </Modal>;
}

function ProgressModal({ goal, save, close }: { goal: GoalRecord; save: (g: GoalRecord) => void; close: () => void }) {
  const [value, setValue] = useState(String(goal.current));
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const next = Math.max(0, Number(value) || 0);
  const steps = [goal.target * 0.1, goal.target * 0.25].map((n) => Number(n.toPrecision(2))).filter((n) => n > 0);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    setBusy(true);
    setError("");
    try { save(await saveGoal({ ...goal, current: next })); }
    catch (e) { setError((e as Error).message); setBusy(false); }
  }

  return <Modal title="Update progress" onClose={close}>
    <form className="adm-stack" onSubmit={submit}>
      <p className="adm-loan-repay-note"><b>{goal.title}</b> · target {amount(goal.target, goal.unit)}</p>
      <Field label={`Done so far${goal.unit ? ` (${goal.unit})` : ""}`}>
        <input type="number" min="0" step="any" value={value} onChange={(e) => setValue(e.target.value)} autoFocus />
      </Field>
      <div className="adm-chips">
        {[1, ...steps].map((step) => <button type="button" key={step} className="adm-chip" onClick={() => setValue(String(Number((next + step).toPrecision(12))))}>
          +{amount(step, goal.unit)}</button>)}
        <button type="button" className="adm-chip" onClick={() => setValue(String(goal.target))}>Reached it</button>
      </div>
      <div className="adm-goal-progress">
        <div className="adm-goal-numbers"><strong>{Math.round(Math.min(next / goal.target, 1) * 100)}%</strong><span>{amount(next, goal.unit)} <em>of {amount(goal.target, goal.unit)}</em></span></div>
        <span className="adm-goal-bar"><i style={{ width: `${Math.min(next / goal.target, 1) * 100}%` }} /></span>
      </div>
      {error && <p className="adm-error" role="alert">{error}</p>}
      <button type="submit" className="adm-btn primary self-start" disabled={busy}>{busy ? "Saving…" : "Save progress"}</button>
    </form>
  </Modal>;
}
