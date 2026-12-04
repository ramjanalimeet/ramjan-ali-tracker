"use client";

import { useEffect, useState } from "react";
import type { Booking } from "./types";
import { api, Empty, Icon } from "./ui";

type Meetings = {
  counts: { upcoming: number; month: number; past: number; cancelled: number };
  upcoming: Booking[];
  recent: Booking[];
};

const monthFormat = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "Asia/Dhaka" });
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
  const [tab, setTab] = useState<"upcoming" | "recent">("upcoming");
  const [result, setResult] = useState<{ data?: Meetings; error?: string } | null>(null);
  const [refresh, setRefresh] = useState(0);
  useEffect(() => {
    let active = true;
    api<Meetings>("meetings").then((data) => {
      if (active) setResult({ data });
    }).catch((error: Error) => { if (active) setResult({ error: error.message }); });
    return () => { active = false; };
  }, [refresh]);

  const data = result?.data;
  const error = result?.error;
  const labels = [
    { label: "Upcoming", value: data?.counts.upcoming, icon: "calendar", tone: "green" },
    { label: monthFormat.format(Date.now()), value: data?.counts.month, icon: "calendar", tone: "neutral" },
    { label: "Past meetings", value: data?.counts.past, icon: "clock", tone: "neutral" },
    { label: "Cancelled", value: data?.counts.cancelled, icon: "x", tone: "amber" },
  ];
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
    </div>
  );
}
