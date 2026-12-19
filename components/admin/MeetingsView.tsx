"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { Booking } from "./types";
import { api, Empty, Icon, Modal } from "./ui";

type Meetings = {
  counts: { upcoming: number; month: number; past: number; cancelled: number };
  upcoming: Booking[];
  all: Booking[];
  calReady: boolean;
};

const meetingTime = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeStyle: "short", timeZone: "Asia/Dhaka" });
const monthFormat = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: "Asia/Dhaka" });
const timeFormat = new Intl.DateTimeFormat("en-GB", { hour: "numeric", minute: "2-digit", timeZone: "Asia/Dhaka" });

function joinLink(url: string) {
  try { const link = new URL(url); return link.protocol === "https:" ? link.href : null; }
  catch { return null; }
}

function MeetingRows({ meetings }: { meetings: Booking[] }) {
  return <ul className="adm-list adm-meeting-list">
    {meetings.map((meeting) => {
      const href = joinLink(meeting.meeting_url);
      const cancelled = meeting.status.toLowerCase().includes("cancel");
      const now = Date.now();
      // A call stays joinable until it ends, not just until it starts.
      const ends = meeting.end_at || meeting.start_at;
      const live = !cancelled && meeting.start_at <= now && ends >= now;
      const upcoming = !cancelled && ends >= now;
      return <li key={meeting.id}>
        <span className="adm-meeting-row-icon"><Icon name="calendar" size={17} /></span>
        <div className="adm-meeting-row-main"><b>{meeting.title || "Meeting"}</b><span>{meeting.name || meeting.email || "Guest"}</span></div>
        <time>{meetingTime.format(meeting.start_at)}</time>
        <span className={`adm-project-status ${cancelled ? "status-cancelled" : upcoming ? "status-active" : ""}${live ? " status-live" : ""}`}>{cancelled ? "Cancelled" : live ? "Live now" : upcoming ? "Upcoming" : "Completed"}</span>
        {href && upcoming && <a className="adm-btn sm" href={href} target="_blank" rel="noreferrer">Join</a>}
      </li>;
    })}
  </ul>;
}

export function MeetingsView({ onSetup }: { onSetup?: () => void } = {}) {
  const [result, setResult] = useState<{ data?: Meetings; error?: string } | null>(null);
  const [syncing, setSyncing] = useState(false);
  const [syncNote, setSyncNote] = useState("");
  const [form, setForm] = useState({ name: "", email: "", date: "", start: "", notes: "" });
  const [slots, setSlots] = useState<string[]>([]);
  const [slotError, setSlotError] = useState("");
  const [booking, setBooking] = useState(false);
  const [booked, setBooked] = useState("");
  const [search, setSearch] = useState("");
  const [showAll, setShowAll] = useState(25);
  const [bookingOpen, setBookingOpen] = useState(false);

  const load = useCallback(async () => {
    try { setResult({ data: await api<Meetings>("meetings") }); }
    catch (error) { setResult({ error: (error as Error).message }); }
  }, []);
  const sync = useCallback(async (quiet = false) => {
    setSyncing(true);
    try {
      const response = await api<{ imported?: number; complete?: boolean }>("meetings/sync", { body: {} });
      const count = response.imported ?? 0;
      // The automatic sync on page load stays quiet unless there is more to fetch.
      if (!quiet || !response.complete) setSyncNote(response.complete ? `Synced ${count} Cal.com ${count === 1 ? "meeting" : "meetings"}` : `Synced ${count} meetings. Sync again to continue.`);
      await load();
    } catch (error) { setSyncNote((error as Error).message); }
    finally { setSyncing(false); }
  }, [load]);
  useEffect(() => { void load(); }, [load]);
  useEffect(() => { if (result?.data?.calReady) void sync(true); }, [result?.data?.calReady, sync]);
  useEffect(() => {
    if (!bookingOpen || !form.date || !result?.data?.calReady) { setSlots([]); setSlotError(""); return; }
    let active = true;
    setSlots([]); setSlotError("");
    api<{ data?: Record<string, { start: string }[]> }>(`meetings/slots?date=${encodeURIComponent(form.date)}`)
      .then((response) => { if (active) setSlots(Object.values(response.data || {}).flat().map((slot) => slot.start).filter(Boolean)); })
      .catch((error: Error) => { if (active) setSlotError(error.message); });
    return () => { active = false; };
  }, [bookingOpen, form.date, result?.data?.calReady]);

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBooking(true); setBooked("");
    try {
      const response = await api<{ booking: { start?: string } }>("meetings", { body: { name: form.name, email: form.email, start: form.start, notes: form.notes } });
      setBooked(`Booked ${form.name} for ${meetingTime.format(Date.parse(response.booking.start || form.start))} (Dhaka time). Cal.com is emailing ${form.email} the confirmation and meeting link.`);
      setForm({ name: "", email: "", date: "", start: "", notes: "" });
      await load();
    } catch (error) { setBooked((error as Error).message); }
    finally { setBooking(false); }
  }

  const data = result?.data;
  const all = data?.all.filter((meeting) => `${meeting.title} ${meeting.name} ${meeting.email}`.toLowerCase().includes(search.toLowerCase())) || [];
  const labels = [
    { label: "Upcoming", value: data?.counts.upcoming, icon: "calendar", tone: "green", detail: "Booked and not over yet" },
    { label: "This month", value: data?.counts.month, icon: "clock", tone: "neutral", detail: monthFormat.format(Date.now()) },
    { label: "Cancelled", value: data?.counts.cancelled, icon: "x", tone: "amber", detail: "All time" },
    { label: "Total meetings", value: data ? data.counts.upcoming + data.counts.past + data.counts.cancelled : undefined, icon: "users", tone: "neutral", detail: "All time" },
  ];
  return <div className="adm-stack adm-project-page adm-meetings-page">
    <header className="adm-head"><div><h1>Meetings</h1><p className="adm-hint">Bookings and client calls in one place · Dhaka time</p></div>
      <div className="adm-meeting-header-actions"><button type="button" className="adm-btn sm" onClick={() => void sync()} disabled={!data?.calReady || syncing}>{syncing ? "Syncing…" : "Sync Cal.com"}</button><button type="button" className="adm-btn primary" onClick={() => { setBooked(""); setBookingOpen(true); }}><Icon name="plus" size={15} /> Add Booking</button></div>
    </header>
    {bookingOpen && <Modal title="Add Booking" onClose={() => setBookingOpen(false)} wide className="adm-booking-modal">
      <p className="adm-hint">Choose an available Cal.com time and enter your client details. Times are shown in Dhaka time.</p>
      {!data?.calReady ? <div className="adm-meeting-setup-notice">
        <p><b>Connect Cal.com once to add bookings here.</b> When you book a client from this page, Cal.com books the call and emails the client the confirmation and meeting link.</p>
        <ol>
          <li>In Cal.com, open <a href="https://app.cal.com/settings/developer/api-keys" target="_blank" rel="noopener">Settings → Developer → API keys</a> and create a key.</li>
          <li>Paste it in <b>Settings → Website & bookings → Cal.com API key</b> and save.</li>
        </ol>
        {onSetup && <button type="button" className="adm-btn primary sm" onClick={() => { setBookingOpen(false); onSetup(); }}>Open Settings</button>}
      </div> :
        <form onSubmit={submit} className="adm-meeting-form">
          <label>Client name<input required maxLength={120} placeholder="Client name" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></label>
          <label>Client email<input required type="email" placeholder="client@example.com" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></label>
          <label>Date<input required type="date" value={form.date} min={new Date().toLocaleDateString("en-CA", { timeZone: "Asia/Dhaka" })} onChange={(e) => setForm({ ...form, date: e.target.value, start: "" })} /></label>
          <label>Available time<select required value={form.start} disabled={!slots.length} onChange={(e) => setForm({ ...form, start: e.target.value })}><option value="">{form.date ? slots.length ? "Choose a time" : "No free times" : "Select a date first"}</option>{slots.map((slot) => <option key={slot} value={slot}>{timeFormat.format(Date.parse(slot))}</option>)}</select></label>
          <label className="adm-meeting-notes">Notes for the meeting<textarea rows={2} maxLength={2000} placeholder="What will you discuss?" value={form.notes} onChange={(e) => setForm({ ...form, notes: e.target.value })} /></label>
          <div className="adm-meeting-form-footer"><span className="adm-hint">Cal.com handles the client email confirmation for this event type.</span><button className="adm-btn primary" disabled={booking || !form.start}>{booking ? "Booking…" : "Book meeting"}</button></div>
        </form>}
      {slotError && <p className="adm-error" role="alert">{slotError}</p>}{booked && <p className="adm-meeting-message" role="status">{booked}</p>}
    </Modal>}
    <div className="adm-project-summary adm-meeting-summary adm-compact-stats" aria-label="Meeting summary">{labels.map(({ label, value, icon, tone, detail }) => <div className="adm-project-stat" key={label}><span className={`adm-project-stat-icon tone-${tone}`}><Icon name={icon} size={16} /></span><span>{label}</span><strong>{value ?? "—"}</strong><small>{detail}</small></div>)}</div>
    {result?.error && <p className="adm-error" role="alert">{result.error}</p>}{syncNote && <p className="adm-hint" role="status">{syncNote}</p>}
    <section className="adm-card" aria-label="Meeting schedule"><div className="adm-project-toolbar"><h2>Meeting schedule</h2><span className="adm-hint">Next client calls</span></div>{data ? data.upcoming.length ? <MeetingRows meetings={data.upcoming} /> : <Empty icon="calendar" title="No upcoming meetings" /> : !result?.error && <div className="adm-skel" />}</section>
    <section className="adm-card" aria-label="All Meetings"><div className="adm-project-toolbar"><div><h2>All Meetings</h2><p className="adm-hint">Past, upcoming and cancelled bookings</p></div><input className="adm-meeting-search" aria-label="Search meetings" placeholder="Search meetings" value={search} onChange={(e) => { setSearch(e.target.value); setShowAll(25); }} /></div>{data ? all.length ? <><MeetingRows meetings={all.slice(0, showAll)} />{all.length > showAll && <button className="adm-btn adm-meeting-more" onClick={() => setShowAll(showAll + 25)}>Show more meetings</button>}</> : <Empty icon="calendar" title="No meetings found" /> : !result?.error && <div className="adm-skel" />}</section>
  </div>;
}
