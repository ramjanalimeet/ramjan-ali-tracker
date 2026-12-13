"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { POSTS } from "@/lib/posts";
import type { DashboardBlog } from "@/lib/dashboard-blogs";
import type { AppCtx } from "./AdminApp";
import { api, Empty, Field, Icon, Modal, Status } from "./ui";

const filters = [
  { id: "all", label: "All" },
  { id: "scheduled", label: "Scheduled" },
  { id: "published", label: "Published" },
  { id: "draft", label: "Draft" },
] as const;
type FilterId = (typeof filters)[number]["id"];
type PostStatus = DashboardBlog["current_status"];

/** One row in the list: a dashboard entry, or one of the built-in articles in lib/posts.ts. */
type Row = { slug: string; title: string; status: PostStatus; at: number | null; entry?: DashboardBlog };

const TZ = "Asia/Dhaka";
const DAY_MS = 86_400_000;
const dayKey = (t: number) => new Date(t + 6 * 3600_000).toISOString().slice(0, 10);
const monthLabel = new Intl.DateTimeFormat("en-GB", { month: "long", year: "numeric", timeZone: TZ });
const dayLabel = new Intl.DateTimeFormat("en-GB", { weekday: "short", day: "numeric", month: "short", timeZone: TZ });
const timeLabel = new Intl.DateTimeFormat("en-GB", { hour: "2-digit", minute: "2-digit", timeZone: TZ });

/** Sections in display order. Upcoming posts read soonest first; published newest first. */
const SECTIONS: { status: PostStatus; title: string; asc: boolean }[] = [
  { status: "scheduled", title: "Scheduled", asc: true },
  { status: "published", title: "Published", asc: false },
  { status: "draft", title: "Drafts", asc: false },
];

function relativeDay(key: string) {
  const today = dayKey(Date.now());
  if (key === today) return "Today";
  if (key === dayKey(Date.now() + DAY_MS)) return "Tomorrow";
  if (key === dayKey(Date.now() - DAY_MS)) return "Yesterday";
  return null;
}

/** Groups rows by month, then by Dhaka calendar day. Rows without a date go last. */
function groupByDate(rows: Row[], asc: boolean) {
  const sorted = [...rows].sort((a, b) => {
    if (a.at === null || b.at === null) return a.at === null ? (b.at === null ? 0 : 1) : -1;
    return asc ? a.at - b.at : b.at - a.at;
  });
  const months: { label: string; days: { key: string; label: string; rows: Row[] }[] }[] = [];
  for (const row of sorted) {
    const month = row.at === null ? "No date" : monthLabel.format(row.at);
    const key = row.at === null ? "none" : dayKey(row.at);
    let m = months.at(-1);
    if (!m || m.label !== month) months.push((m = { label: month, days: [] }));
    let d = m.days.at(-1);
    if (!d || d.key !== key) {
      const rel = key === "none" ? null : relativeDay(key);
      const label = row.at === null ? "Not scheduled" : `${rel ? `${rel} · ` : ""}${dayLabel.format(row.at)}`;
      m.days.push((d = { key, label, rows: [] }));
    }
    d.rows.push(row);
  }
  return months;
}

export function BlogsView({ ctx }: { ctx: AppCtx }) {
  const [filter, setFilter] = useState<FilterId>("all");
  const [query, setQuery] = useState("");
  const [entries, setEntries] = useState<DashboardBlog[]>([]);
  const [editor, setEditor] = useState<DashboardBlog | "new" | null>(null);
  const { toast } = ctx;
  const load = useCallback(() => api<DashboardBlog[]>("blogs").then(setEntries).catch((e) => toast(e.message, "error")), [toast]);
  useEffect(() => {
    void load();
    const timer = window.setInterval(load, 60_000);
    return () => window.clearInterval(timer);
  }, [load]);

  const rows = useMemo<Row[]>(() => {
    const managed = entries.map((entry) => ({
      slug: entry.slug, title: entry.title, status: entry.current_status,
      at: entry.current_status === "draft" ? entry.updated_at : entry.publish_at, entry,
    }));
    const taken = new Set(managed.map((r) => r.slug));
    const builtIn = POSTS.filter((p) => !taken.has(p.slug)).map((p) => ({
      slug: p.slug, title: p.title, status: "published" as const, at: Date.parse(`${p.date}T12:00:00+06:00`),
    }));
    return [...managed, ...builtIn];
  }, [entries]);

  const counts = useMemo(() => {
    const c: Record<FilterId, number> = { all: rows.length, scheduled: 0, published: 0, draft: 0 };
    for (const r of rows) c[r.status]++;
    return c;
  }, [rows]);

  const next = useMemo(
    () => rows.filter((r) => r.status === "scheduled" && r.at !== null).sort((a, b) => a.at! - b.at!)[0],
    [rows],
  );
  const lastScheduled = useMemo(
    () => rows.reduce((max, r) => (r.status === "scheduled" && r.at !== null && r.at > max ? r.at : max), 0),
    [rows],
  );

  const q = query.trim().toLowerCase();
  const visible = rows.filter(
    (r) => (filter === "all" || r.status === filter) && (!q || r.title.toLowerCase().includes(q) || r.slug.includes(q)),
  );
  const sections = SECTIONS.map((s) => ({ ...s, rows: visible.filter((r) => r.status === s.status) })).filter((s) => s.rows.length);

  return (
    <div className="adm-stack lg">
      <header className="adm-head">
        <div><h1>Blogs</h1><p className="adm-hint">Write, schedule and publish articles · Dhaka time</p></div>
        <button type="button" className="adm-btn primary" onClick={() => setEditor("new")}>New article</button>
      </header>
      <div className="adm-project-summary adm-compact-stats adm-blog-stats" aria-label="Blog summary">
        <div className="adm-project-stat"><span className="adm-project-stat-icon tone-blue"><Icon name="clock" size={16} /></span><span>Scheduled</span><strong>{counts.scheduled}</strong><small>Waiting to go live</small></div>
        <div className="adm-project-stat"><span className="adm-project-stat-icon tone-green"><Icon name="globe" size={16} /></span><span>Published</span><strong>{counts.published}</strong><small>Live on the website</small></div>
        <div className="adm-project-stat"><span className="adm-project-stat-icon tone-neutral"><Icon name="send" size={16} /></span><span>Next to publish</span>
          <strong title={next?.title}>{next ? `${dayLabel.format(next.at!)}, ${timeLabel.format(next.at!)}` : "Nothing scheduled"}</strong><small title={next?.title}>{next?.title ?? "Schedule an article"}</small></div>
        <div className="adm-project-stat"><span className="adm-project-stat-icon tone-amber"><Icon name="calendar" size={16} /></span><span>Queue runs until</span><strong>{lastScheduled ? dayLabel.format(lastScheduled) : "–"}</strong><small>{counts.draft} {counts.draft === 1 ? "draft" : "drafts"} waiting</small></div>
      </div>
      <div className="adm-blog-tools">
        <div className="adm-chips" aria-label="Blog status">
          {filters.map(({ id, label }) => (
            <button key={id} type="button" aria-pressed={filter === id} className={`adm-chip${filter === id ? " on" : ""}`} onClick={() => setFilter(id)}>
              {label} <small>{counts[id]}</small>
            </button>
          ))}
        </div>
        <input className="adm-blog-search" type="search" placeholder="Search title or slug" value={query} onChange={(e) => setQuery(e.target.value)} aria-label="Search articles" />
      </div>
      {sections.length ? sections.map((section) => (
        <section className="adm-card adm-blog-section" key={section.status} aria-label={section.title}>
          <div className="adm-card-head">
            <h2>{section.title} <span className="adm-blog-n">{section.rows.length}</span></h2>
            {section.status === "scheduled" && <span className="adm-blog-hint">Times are Dhaka time</span>}
          </div>
          {groupByDate(section.rows, section.asc).map((month) => (
            <div key={month.label} className="adm-blog-month">
              <h3>{month.label}</h3>
              {month.days.map((day) => (
                <div key={day.key} className="adm-blog-day">
                  <div className="adm-blog-dayhead"><span>{day.label}</span><small>{day.rows.length} {day.rows.length === 1 ? "article" : "articles"}</small></div>
                  <ul className="adm-list">
                    {day.rows.map((row) => (
                      <li key={row.slug}>
                        <time className="adm-blog-time">{row.at === null ? "–" : row.entry && row.status !== "draft" ? timeLabel.format(row.at) : "·"}</time>
                        <div><b>{row.title}</b><span>/blog/{row.slug}{!row.entry ? " · built-in" : row.status === "draft" ? " · last edited" : ""}</span></div>
                        <Status value={row.status} />
                        {row.status === "published" && <a className="adm-btn sm" href={`/blog/${row.slug}`} target="_blank" rel="noopener">View</a>}
                        {row.entry && <button type="button" className="adm-btn sm" onClick={() => setEditor(row.entry!)}>Edit</button>}
                      </li>
                    ))}
                  </ul>
                </div>
              ))}
            </div>
          ))}
        </section>
      )) : <section className="adm-card"><Empty icon="book" title="No articles in this view" /></section>}
      {editor && <BlogEditor ctx={ctx} entry={editor === "new" ? undefined : editor} close={() => setEditor(null)} saved={load} />}
    </div>
  );
}

function BlogEditor({ ctx, entry, close, saved }: { ctx: AppCtx; entry?: DashboardBlog; close: () => void; saved: () => Promise<unknown> }) {
  const [title, setTitle] = useState(entry?.title ?? "");
  const [slug, setSlug] = useState(entry?.slug ?? "");
  const [excerpt, setExcerpt] = useState(entry?.excerpt ?? "");
  const [body, setBody] = useState(entry?.body ?? "");
  const [status, setStatus] = useState(entry?.current_status ?? "draft");
  const [time, setTime] = useState(() => {
    if (!entry?.publish_at) return "";
    return new Date(entry.publish_at + 6 * 3600_000).toISOString().slice(0, 16);
  });
  const [busy, setBusy] = useState(false);
  return (
    <Modal title={entry ? "Edit article" : "New article"} onClose={close} wide>
      <form className="adm-stack" onSubmit={async (e) => {
        e.preventDefault();
        setBusy(true);
        try {
          await api(entry ? `blogs/${entry.slug}` : "blogs", { body: {
            title, slug, excerpt, body, status, publishAt: time ? Date.parse(time + "+06:00") : undefined,
          } });
          await saved();
          ctx.toast("Article saved");
          close();
        } catch (error) {
          ctx.toast((error as Error).message, "error");
        } finally {
          setBusy(false);
        }
      }}>
        <Field label="Title"><input required maxLength={160} value={title} onChange={(e) => setTitle(e.target.value)} /></Field>
        <Field label="URL slug"><input required maxLength={100} pattern="[a-z0-9]+(?:-[a-z0-9]+)*" readOnly={Boolean(entry)} value={slug} onChange={(e) => setSlug(e.target.value)} placeholder="my-new-article" /></Field>
        <Field label="Summary"><textarea rows={2} maxLength={500} value={excerpt} onChange={(e) => setExcerpt(e.target.value)} /></Field>
        <Field label="Article (Markdown supported)"><textarea rows={10} maxLength={100000} value={body} onChange={(e) => setBody(e.target.value)} required={status !== "draft"} /></Field>
        <Field label="Status">
          <select value={status} onChange={(e) => {
            const next = e.target.value as DashboardBlog["current_status"];
            // A time left over from an earlier publish is in the past; make the user pick a new one.
            if (next === "scheduled" && time && Date.parse(time + "+06:00") <= Date.now()) setTime("");
            setStatus(next);
          }}>
            <option value="draft">Draft</option><option value="scheduled">Scheduled</option><option value="published">Published</option>
          </select>
        </Field>
        {status === "scheduled" && <Field label="Publish time (Dhaka)"><input type="datetime-local" required min={new Date(Date.now() + 6 * 3600_000).toISOString().slice(0, 16)} value={time} onChange={(e) => setTime(e.target.value)} /></Field>}
        <button className="adm-btn primary" disabled={busy}>{busy ? "Saving…" : "Save article"}</button>
      </form>
    </Modal>
  );
}
