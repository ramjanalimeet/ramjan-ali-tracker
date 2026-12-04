"use client";

import { useEffect, useState } from "react";
import { dhakaDay } from "@/lib/projects";
import type { Booking } from "./types";
import { api, Empty, Field, Icon } from "./ui";

type Meetings = {
  counts: { upcoming: number; month: number; past: number; cancelled: number };
  upcoming: Booking[];
  recent: Booking[];
  monthly: Booking[];
};

const monthFormat = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "UTC" });
const dayFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "long", timeZone: "UTC" });
const meetingTime = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" });

function joinLink(url: string) {
  try {
    const link = new URL(url);
    return ["https:", "http:"].includes(link.protocol) ? link.href : null;
  } catch { return null; }
}

function MeetingRows({ meetings }: { meetings: Booking[] }) {
  return <ul className="adm-list adm-meeting-list">
    {meetings.map((meeting) => {
      const href = joinLink(meeting.meeting_url);
      return <li key={meeting.id}>
        <Icon name="calendar" size={18} />
        <div>
          <b>{meeting.title || "Meeting"}</b>
          <span>{meetingTime.format(meeting.start_at)} · {meeting.name || meeting.email || "Guest"}</span>
        </div>
        <span className={`adm-project-status ${meeting.status === "cancelled" ? "" : "status-active"}`}>
          {meeting.status === "cancelled" ? "Cancelled" : meeting.start_at >= Date.now() ? "Upcoming" : "Past"}
        </span>
        {href && meeting.status !== "cancelled" && meeting.start_at >= Date.now() && <a className="adm-btn sm" href={href} target="_blank" rel="noreferrer">Join</a>}
      </li>;
    })}
  </ul>;
}

export function MeetingsView() {
  const today = dhakaDay();
  const [month, setMonth] = useState(today.slice(0, 7));
  const [selectedDay, setSelectedDay] = useState("");
  const [tab, setTab] = useState<"upcoming" | "recent">("upcoming");
  const [result, setResult] = useState<{ month: string; data?: Meetings; error?: string } | null>(null);
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    let active = true;
    api<Meetings>(`meetings?month=${encodeURIComponent(month)}`).then((data) => {
      if (active) setResult({ month, data });
    }).catch((error: Error) => { if (active) setResult({ month, error: error.message }); });
    return () => { active = false; };
  }, [month, refresh]);

  const data = result?.month === month ? result.data : undefined;
  const error = result?.month === month ? result.error : undefined;
  const base = new Date(`${month}-01T00:00:00Z`);
  const offset = (base.getUTCDay() + 6) % 7;
  const next = new Date(base);
  next.setUTCMonth(next.getUTCMonth() + 1);
  const days = Math.round((next.getTime() - base.getTime()) / 86400000);
  const grouped = new Map<string, Booking[]>();
  for (const item of data?.monthly ?? []) {
    const key = dhakaDay(item.start_at);
    grouped.set(key, [...(grouped.get(key) ?? []), item]);
  }
  const chosen = selectedDay.startsWith(month) ? selectedDay : "";
  const labels = [
    { label: "Upcoming", value: data?.counts.upcoming, icon: "calendar", tone: "green" },
    { label: monthFormat.format(base), value: data?.counts.month, icon: "calendar", tone: "neutral" },
    { label: "Past meetings", value: data?.counts.past, icon: "clock", tone: "neutral" },
    { label: "Cancelled", value: data?.counts.cancelled, icon: "x", tone: "amber" },
  ];
  function shiftMonth(direction: number) {
    const date = new Date(base);
    date.setUTCMonth(date.getUTCMonth() + direction);
    setMonth(date.toISOString().slice(0, 7));
    setSelectedDay("");
  }

  return (
    <div className="adm-stack adm-project-page">
      <header className="adm-head">
        <h1>Meetings</h1>
        <div className="adm-project-tools-inline"><span className="adm-hint">Dhaka time · UTC+6</span>
          <button type="button" className="adm-btn sm" onClick={() => { setResult(null); setRefresh((n) => n + 1); }}>Refresh</button>
        </div>
      </header>
      <div className="adm-project-summary adm-earnings-summary" aria-label="Meeting summary">
        {labels.map(({ label, value, icon, tone }) => <div className="adm-project-stat" key={label}>
          <span className={`adm-project-stat-icon tone-${tone}`}><Icon name={icon} size={16} /></span>
          <span>{label}</span><strong>{value ?? "—"}</strong>
        </div>)}
      </div>
      {error && <p className="adm-error" role="alert">{error}</p>}
      <section className="adm-card" aria-label="Meeting schedule">
        <div className="adm-project-toolbar">
          <h2>Meeting schedule</h2>
          <div className="adm-chips">
            <button type="button" className={`adm-chip${tab === "upcoming" ? " on" : ""}`} aria-pressed={tab === "upcoming"} onClick={() => setTab("upcoming")}>Upcoming</button>
            <button type="button" className={`adm-chip${tab === "recent" ? " on" : ""}`} aria-pressed={tab === "recent"} onClick={() => setTab("recent")}>Recent</button>
          </div>
        </div>
        {data ? data[tab].length ? <MeetingRows meetings={data[tab]} /> :
          <Empty icon="calendar" title={tab === "upcoming" ? "No upcoming meetings" : "No recent meetings"} />
          : !error && <div className="adm-skel" />}
      </section>
      <section className="adm-card adm-meetings-calendar" aria-label="Monthly meeting overview">
        <div className="adm-project-toolbar">
          <h2>Monthly overview</h2>
          <div className="adm-meeting-month-controls">
            <button type="button" className="adm-btn sm" aria-label="Previous month" onClick={() => shiftMonth(-1)}>‹</button>
            <Field label="Month"><input type="month" value={month} onChange={(e) => { if (/^\d{4}-\d{2}$/.test(e.target.value)) setMonth(e.target.value); setSelectedDay(""); }} /></Field>
            <button type="button" className="adm-btn sm" aria-label="Next month" onClick={() => shiftMonth(1)}>›</button>
          </div>
        </div>
        <div className="adm-meeting-calendar-grid">
          {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((day) => <span className="adm-meeting-weekday" key={day}>{day}</span>)}
          {Array.from({ length: offset }, (_, i) => <span aria-hidden="true" key={`empty-${i}`} />)}
          {Array.from({ length: days }, (_, i) => {
            const key = `${month}-${String(i + 1).padStart(2, "0")}`;
            const count = grouped.get(key)?.length ?? 0;
            return <button type="button" key={key} aria-pressed={chosen === key} aria-current={key === today ? "date" : undefined}
              aria-label={`${dayFormat.format(new Date(key))}, ${count} ${count === 1 ? "meeting" : "meetings"}`}
              onClick={() => setSelectedDay(key)}>
              <span>{i + 1}</span>{count > 0 && <b>{count}</b>}
            </button>;
          })}
        </div>
        <div className="adm-meeting-month-list">
          <h3>{chosen ? dayFormat.format(new Date(chosen)) : monthFormat.format(base)}</h3>
          {data && ((chosen ? grouped.get(chosen) : data.monthly)?.length
            ? <MeetingRows meetings={(chosen ? grouped.get(chosen) : data.monthly) ?? []} />
            : <p className="adm-hint">No meetings {chosen ? "on this date" : "this month"}.</p>)}
        </div>
      </section>
    </div>
  );
}
