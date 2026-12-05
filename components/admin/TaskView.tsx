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
  const [editor, setEditor] = useState<(TaskInput & Partial<Pick<WeekTask, "id" | "revision">>) | null>(null);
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
        ...current, data: { ...current.data, tasks: current.data.tasks.map((item) => item.id === updated.id ? updated : item) },
      }));
    }
    replaceTask({ ...task, done });
    try {
      replaceTask(await api<WeekTask>(`tasks/${task.id}`, { body: { ...task, done } }));
    } catch (error) {
      replaceTask(task);
      setError((error as Error).message);
    } finally { setChecking(null); }
  }

  return (
    <div className="adm-stack adm-project-page">
      <header className="adm-head">
        <div><h1>Task</h1><p>Weekly planner · Dhaka time</p></div>
        <button className="adm-btn primary" onClick={() => add(days.includes(today) ? today : week, "Project tasks")}>New task</button>
      </header>
      <div className="adm-card adm-task-toolbar">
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
      </div>
      {error && <p className="adm-error" role="alert">{error} <button className="adm-btn sm" onClick={() => { setError(""); setRefresh((n) => n + 1); }}>Reload week</button></p>}
      {!data && !error && <span className="adm-hint" role="status">Loading week…</span>}
      <div className="adm-task-scroll adm-card" tabIndex={0} role="region" aria-label="Saturday to Friday task board">
        <div className="adm-task-board">
          <div className="adm-task-days">
            {days.map((day) => <div key={day} className={day === today ? "today" : ""} aria-current={day === today ? "date" : undefined}>
              <strong>{dayName.format(new Date(day))}</strong><span>{dateLabel(day)}</span>
            </div>)}
          </div>
          {TASK_CATEGORIES.map((category) => <section key={category} className="adm-task-section" aria-label={category}>
            <h2><Icon name={category === "Meetings" ? "calendar" : category === "Marketing" ? "sparkle" : "folder"} size={16} />{category}</h2>
            <div className="adm-task-cells">
              {days.map((day) => <div key={day} className="adm-task-cell">
                {data?.tasks.filter((item) => item.day === day && item.category === category).map((item) => <div className="adm-task-item" key={item.id}>
                  <input type="checkbox" aria-label={`Complete ${item.title}`} checked={item.done} disabled={checking !== null} onChange={(event) => void toggle(item, event.target.checked)} />
                  <button type="button" className="adm-task-title" disabled={checking === item.id} onClick={() => setEditor(item)}>
                    {item.title}{item.time && <small>{item.time}</small>}
                  </button>
                </div>)}
                {category === "Meetings" && data?.meetings.filter((meeting) => dhakaDay(meeting.start_at) === day).map((meeting) => <div className="adm-task-booking" key={meeting.id}>
                  <strong>{meeting.title || "Meeting"}</strong>
                  <small>{timeOfDay.format(meeting.start_at)}{meeting.name && ` · ${meeting.name}`}</small>
                  {/^https?:\/\//i.test(meeting.meeting_url) && <a href={meeting.meeting_url} target="_blank" rel="noreferrer">Join meeting</a>}
                </div>)}
                <button type="button" className="adm-task-add" aria-label={`Add ${category} for ${dateLabel(day)}`} onClick={() => add(day, category)}>
                  <span aria-hidden="true">+</span> {category === "Meetings" ? "Add meeting" : "Add task"}
                </button>
              </div>)}
            </div>
          </section>)}
        </div>
      </div>
      {editor && <TaskEditor task={editor} close={() => setEditor(null)} saved={(day) => {
        if (day && !days.includes(day)) changeWeek(saturdayOf(day), day.slice(0, 7));
        setEditor(null);
        setError("");
        setRefresh((n) => n + 1);
      }} />}
    </div>
  );
}

function TaskEditor({ task, close, saved }: {
  task: TaskInput & Partial<Pick<WeekTask, "id" | "revision">>;
  close: () => void;
  saved: (day?: string) => void;
}) {
  const [category, setCategory] = useState(task.category);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      await api(task.id ? `tasks/${task.id}` : "tasks", { body: {
        title: fields.get("title"), day: fields.get("day"), time: fields.get("time") ?? "",
        category, done: task.done, revision: task.revision,
      } });
      saved(String(fields.get("day")));
    } catch (error) { setError((error as Error).message); }
    finally { setBusy(false); }
  }

  async function remove() {
    if (busy || !window.confirm(`Remove “${task.title}” from the task board?`)) return;
    setBusy(true);
    setError("");
    try {
      await api(`tasks/${task.id}`, { method: "DELETE", body: { revision: task.revision } });
      saved();
    } catch (error) { setError((error as Error).message); }
    finally { setBusy(false); }
  }

  return <Modal title={task.id ? "Edit item" : category === "Meetings" ? "Add meeting" : "Add task"} onClose={close}>
    <form className="adm-stack" onSubmit={submit}>
      <Field label="Title"><input name="title" required maxLength={160} defaultValue={task.title} /></Field>
      <Field label="Category"><select value={category} onChange={(event) => setCategory(event.target.value as TaskCategory)}>
        {TASK_CATEGORIES.map((item) => <option key={item}>{item}</option>)}
      </select></Field>
      <Field label="Date"><input name="day" type="date" min={FIRST_WEEK} max={shiftDay(LAST_WEEK,6)} required defaultValue={task.day} /></Field>
      {category === "Meetings" && <Field label="Time (Dhaka, optional)"><input name="time" type="time" defaultValue={task.time} /></Field>}
      {error && <p className="adm-error" role="alert">{error}</p>}
      <div className="adm-task-nav">
        <button className="adm-btn primary" disabled={busy}>Save</button>
        {task.id && <button type="button" className="adm-btn" disabled={busy} onClick={() => void remove()}>Remove</button>}
      </div>
    </form>
  </Modal>;
}
