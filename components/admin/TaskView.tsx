"use client";

import { useEffect, useState, type FormEvent } from "react";
import { dhakaDay } from "@/lib/projects";
import { saturdayOf, shiftDay, TASK_CATEGORIES, type TaskCategory, type TaskInput, type TaskWeek, type WeekTask } from "@/lib/tasks";
import { api, Field, Icon, Modal } from "./ui";

const dayName = new Intl.DateTimeFormat("en", { weekday: "long", timeZone: "UTC" });
const shortDate = new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", timeZone: "UTC" });
const timeOfDay = new Intl.DateTimeFormat("en", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Dhaka" });
const dateLabel = (day: string) => shortDate.format(new Date(day));
const FIRST_WEEK = saturdayOf("1900-01-01");
const LAST_WEEK = saturdayOf("9998-12-31");
const weekLabel = (day: string) => `${dateLabel(day)} – ${dateLabel(shiftDay(day, 6))}`;

export function TaskView() {
  const today = dhakaDay();
  const [week, setWeek] = useState(() => saturdayOf(today));
  const [month, setMonth] = useState(today.slice(0, 7));
  const [loaded, setLoaded] = useState<{ week: string; data: TaskWeek }>();
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [editor, setEditor] = useState<(TaskInput & Partial<Pick<WeekTask, "id" | "revision" | "startDay">>) | null>(null);
  const [deleting, setDeleting] = useState<WeekTask | null>(null);
  const [checking, setChecking] = useState<string | null>(null);
  const data = loaded?.week === week ? loaded.data : undefined;
  const days = Array.from({ length: 7 }, (_, index) => shiftDay(week, index));
  const weeks: string[] = [];
  for (let day = saturdayOf(month + "-01"); day.slice(0, 7) <= month; day = shiftDay(day, 7)) weeks.push(day);

  useEffect(() => {
    let active = true;
    api<TaskWeek>(`tasks?week=${week}`).then((data) => {
      if (active) setLoaded({ week, data });
    }).catch((error: Error) => { if (active) setError(error.message); });
    return () => { active = false; };
  }, [week, refresh]);

  function changeWeek(next: string, nextMonth = month) {
    setError("");
    setWeek(next);
    setMonth(nextMonth);
  }

  function stepWeek(offset: number) {
    const next = shiftDay(week, offset);
    changeWeek(next, weeks.includes(next) ? month : (offset > 0 ? next : shiftDay(next, 6)).slice(0, 7));
  }

  function add(day: string, category: TaskCategory) {
    setEditor({ day, category, title: "", done: false, time: "" });
  }

  async function toggle(task: WeekTask, done: boolean) {
    if (checking) return;
    setChecking(task.id);
    setError("");
    function replaceTask(updated: WeekTask) {
      setLoaded((current) => current && ({
        ...current, data: { ...current.data, tasks: current.data.tasks.map((item) => item.id === updated.id && item.day === updated.day ? updated : item) },
      }));
    }
    replaceTask({ ...task, done });
    try {
      const completion = await api<Pick<WeekTask, "done" | "revision">>(`tasks/${task.id}/completion`, {
        body: { day: task.day, revision: task.revision, done },
      });
      replaceTask({ ...task, ...completion });
    } catch (error) {
      replaceTask(task);
      setError((error as Error).message);
    } finally { setChecking(null); }
  }

  return (
    <div className="adm-stack adm-project-page">
      <header className="adm-head adm-task-head">
        <div><h1>Task</h1><p>Weekly planner · Dhaka time</p></div>
        <div className="adm-task-toolbar">
          <div className="adm-task-filters">
            <Field label="Month"><input type="month" aria-label="Month" value={month} min="1900-01" max="9998-12" onChange={(event) => {
              const next = event.target.value;
              if (/^\d{4}-(0[1-9]|1[0-2])$/.test(next) && next >= "1900-01" && next <= "9998-12") changeWeek(saturdayOf(next + "-01"), next);
            }} /></Field>
            <Field label="Week"><select aria-label="Week" value={week} onChange={(event) => changeWeek(event.target.value)}>
              {weeks.map((item) => <option value={item} key={item}>{weekLabel(item)}</option>)}
            </select></Field>
          </div>
          <div className="adm-task-nav" aria-label="Week navigation">
            <button className="adm-btn sm" aria-label="Previous week" disabled={week <= FIRST_WEEK} onClick={() => stepWeek(-7)}>←</button>
            <button className="adm-btn sm" onClick={() => changeWeek(saturdayOf(today), today.slice(0, 7))}>This week</button>
            <button className="adm-btn sm" aria-label="Next week" disabled={week >= LAST_WEEK} onClick={() => stepWeek(7)}>→</button>
          </div>
          <button className="adm-btn primary" onClick={() => add(days.includes(today) ? today : week, "Project tasks")}>New task</button>
        </div>
      </header>
      {error && <p className="adm-error" role="alert">{error} <button className="adm-btn sm" onClick={() => { setError(""); setRefresh((n) => n + 1); }}>Reload week</button></p>}
      {!data && !error && <span className="adm-hint" role="status">Loading week…</span>}
      <div className="adm-task-board" role="region" aria-label="Saturday to Friday task board">
        {days.map((day) => <article key={day} className="adm-card adm-task-day" aria-labelledby={`task-day-${day}`}>
          <header className={day === today ? "today" : undefined} aria-current={day === today ? "date" : undefined}>
            <h2 id={`task-day-${day}`}>{dayName.format(new Date(day))}</h2>
            <time dateTime={day}>{dateLabel(day)}</time>
          </header>
          {TASK_CATEGORIES.map((category) => <section key={category} className="adm-task-section" aria-label={category}>
            <h3><Icon name={category === "Meetings" ? "calendar" : category === "Marketing" ? "sparkle" : "folder"} size={15} />{category}</h3>
            {data?.tasks.filter((item) => item.day === day && item.category === category).map((item) => <div className="adm-task-item" key={item.id}>
              <input type="checkbox" aria-label={`Complete ${item.title}`} checked={item.done} disabled={checking !== null} onChange={(event) => void toggle(item, event.target.checked)} />
              <span className="adm-task-title">
                {item.title}
                {(item.daily || item.time) && <small>{[item.daily && "Daily", item.time].filter(Boolean).join(" · ")}</small>}
              </span>
              <TaskActions task={item} busy={checking === item.id}
                onEdit={() => setEditor(item)} onDelete={() => setDeleting(item)} />
            </div>)}
            {category === "Meetings" && data?.meetings.filter((meeting) => dhakaDay(meeting.start_at) === day).map((meeting) => <div className="adm-task-booking" key={meeting.id}>
              <strong>{meeting.title || "Meeting"}</strong>
              <small>{timeOfDay.format(meeting.start_at)}{meeting.name && ` · ${meeting.name}`}</small>
              {/^https?:\/\//i.test(meeting.meeting_url) && <a href={meeting.meeting_url} target="_blank" rel="noreferrer">Join meeting</a>}
            </div>)}
            <button type="button" className="adm-task-add" aria-label={`Add ${category} for ${dateLabel(day)}`} onClick={() => add(day, category)}>
              <span aria-hidden="true">+</span> {category === "Meetings" ? "Add meeting" : "Add task"}
            </button>
          </section>)}
        </article>)}
      </div>
      {deleting && <DeleteTask task={deleting} close={() => setDeleting(null)} saved={() => {
        setDeleting(null);
        setError("");
        setRefresh((n) => n + 1);
      }} />}
      {editor && <TaskEditor task={editor} close={() => setEditor(null)} saved={(day) => {
        if (day && !days.includes(day)) changeWeek(saturdayOf(day), day.slice(0, 7));
        setEditor(null);
        setError("");
        setRefresh((n) => n + 1);
      }} />}
    </div>
  );
}

function TaskActions({ task, busy, onEdit, onDelete }: {
  task: WeekTask; busy: boolean; onEdit: () => void; onDelete: () => void;
}) {
  return <details className="adm-task-actions" onBlur={(event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) event.currentTarget.open = false;
  }} onKeyDown={(event) => {
    if (event.key === "Escape" && event.currentTarget.open) {
      event.stopPropagation();
      event.currentTarget.open = false;
      event.currentTarget.querySelector("summary")?.focus();
    }
  }}>
    <summary aria-label={`Actions for ${task.title}`} title="Task actions"><Icon name="menu" size={15} /></summary>
    <div className="adm-task-menu">
      <button type="button" disabled={busy} onClick={onEdit}>Edit</button>
      <button type="button" className="danger" disabled={busy} onClick={onDelete}>Delete</button>
    </div>
  </details>;
}

function DeleteTask({ task, close, saved }: { task: WeekTask; close: () => void; saved: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function remove() {
    if (busy) return;
    setBusy(true);
    setError("");
    try {
      await api(`tasks/${task.id}`, { method: "DELETE", body: { revision: task.revision } });
      saved();
    } catch (error) {
      setError((error as Error).message);
    } finally { setBusy(false); }
  }

  return <Modal title={task.daily ? "Delete daily task?" : "Delete task?"} onClose={close}>
    <div className="adm-stack">
      <p>{task.daily ? `Delete every occurrence of “${task.title}”?` : `Delete “${task.title}” from the task board?`}</p>
      {error && <p className="adm-error" role="alert">{error}</p>}
      <div className="adm-task-nav">
        <button type="button" className="adm-btn" disabled={busy} onClick={close}>Cancel</button>
        <button type="button" className="adm-btn danger" disabled={busy} onClick={() => void remove()}>Delete</button>
      </div>
    </div>
  </Modal>;
}

function TaskEditor({ task, close, saved }: {
  task: TaskInput & Partial<Pick<WeekTask, "id" | "revision" | "startDay">>;
  close: () => void;
  saved: (day?: string) => void;
}) {
  const [category, setCategory] = useState(task.category);
  const [daily, setDaily] = useState(task.daily ?? false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    const day = String(fields.get("day"));
    setBusy(true);
    setError("");
    try {
      await api(task.id ? `tasks/${task.id}` : "tasks", { body: {
        title: fields.get("title"), day, daily, time: fields.get("time") ?? "",
        category, done: !task.daily && task.done, revision: task.revision,
      } });
      saved(daily && task.id && day <= task.day ? undefined : day);
    } catch (error) { setError((error as Error).message); }
    finally { setBusy(false); }
  }

  return <Modal title={task.id ? "Edit item" : category === "Meetings" ? "Add meeting" : "Add task"} onClose={close}>
    <form className="adm-stack" onSubmit={submit}>
      <Field label="Title"><input name="title" required maxLength={160} defaultValue={task.title} /></Field>
      <Field label="Category"><select value={category} onChange={(event) => setCategory(event.target.value as TaskCategory)}>
        {TASK_CATEGORIES.map((item) => <option key={item}>{item}</option>)}
      </select></Field>
      <Field label="Schedule"><select value={daily ? "daily" : "custom"} onChange={(event) => setDaily(event.target.value === "daily")}>
        <option value="custom">Custom date</option>
        <option value="daily">Daily</option>
      </select></Field>
      <Field label={daily ? "Start date" : "Date"}>
        <input name="day" type="date" min={FIRST_WEEK} max={shiftDay(LAST_WEEK, 6)} required defaultValue={task.startDay ?? task.day} />
      </Field>
      {category === "Meetings" && <Field label="Time (Dhaka, optional)"><input name="time" type="time" defaultValue={task.time} /></Field>}
      {error && <p className="adm-error" role="alert">{error}</p>}
      <div className="adm-task-nav">
        <button className="adm-btn primary" disabled={busy}>Save</button>
      </div>
    </form>
  </Modal>;
}
