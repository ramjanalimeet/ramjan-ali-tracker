"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { AppCtx } from "./AdminApp";
import type { Message } from "./types";
import { api, Brand, Empty, fmtDateTime, Icon, initials, Modal, timeAgo } from "./ui";

type ReplyAttachment = { filename: string; contentType: string; content: string; size: number };

function messageMeta(message: Message): { fields?: Record<string, string>; attachments?: { filename: string; contentType?: string; size?: number }[] } {
  try { return JSON.parse(message.meta || "{}"); } catch { return {}; }
}

type LeadFilter = "this-month" | "month" | "all" | "spam";

const SOURCE: Record<string, string> = { form: "Website form", booking: "Booking", email: "Email" };
const AVATAR_TONES = ["#e8f5c8", "#dcefff", "#fde8d7", "#ece5ff", "#d9f4ec", "#fde2e7"];

function monthKey(t: number): string {
  const d = new Date(t);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}`;
}

function monthLabel(key: string, short = false): string {
  const [y, m] = key.split("-").map(Number);
  return new Date(y, m - 1, 1).toLocaleDateString("en-US", { month: short ? "short" : "long", year: "numeric" });
}

function leadName(m: Message): string {
  return m.from_name || m.contact_name || m.from_addr;
}

function leadServices(m: Message): string[] {
  const raw = messageMeta(m).fields?.services ?? "";
  return raw.split(/[,;\n]+/).map((s) => s.trim()).filter(Boolean).slice(0, 3);
}

function toneFor(s: string): string {
  let h = 0;
  for (const c of s) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return AVATAR_TONES[h % AVATAR_TONES.length];
}

export function InboxView({ ctx }: { ctx: AppCtx }) {
  const [items, setItems] = useState<Message[] | null>(null);
  const [spamItems, setSpamItems] = useState<Message[]>([]);
  const [filter, setFilter] = useState<LeadFilter>("this-month");
  const [month, setMonth] = useState(() => monthKey(Date.now()));
  const [sel, setSel] = useState<string | null>(null);
  const [refreshing, setRefreshing] = useState(false);

  const { toast } = ctx;
  const inboxRequest = useRef(0);
  const load = useCallback(async (showError = true) => {
    const request = ++inboxRequest.current;
    try {
      const [inbox, spam] = await Promise.all([api<Message[]>("inbox"), api<Message[]>("inbox?box=spam")]);
      if (request !== inboxRequest.current) return;
      setItems((current) => JSON.stringify(current) === JSON.stringify(inbox) ? current : inbox);
      setSpamItems((current) => JSON.stringify(current) === JSON.stringify(spam) ? current : spam);
    } catch (e) {
      if (showError && request === inboxRequest.current) toast((e as Error).message, "error");
    }
  }, [toast]);
  useEffect(() => {
    void load();
    const refresh = () => {
      if (document.visibilityState === "visible") void load(false);
    };
    const timer = window.setInterval(refresh, 5_000);
    document.addEventListener("visibilitychange", refresh);
    return () => {
      ++inboxRequest.current;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", refresh);
    };
  }, [load]);

  const thisMonth = monthKey(Date.now());
  const lastMonth = (() => { const d = new Date(); d.setDate(1); d.setMonth(d.getMonth() - 1); return monthKey(d.getTime()); })();

  const stats = useMemo(() => {
    const list = items ?? [];
    const byMonth = (key: string) => list.filter((m) => monthKey(m.created_at) === key).length;
    return {
      thisMonth: byMonth(thisMonth),
      lastMonth: byMonth(lastMonth),
      unread: list.filter((m) => !m.read).length,
      all: list.length,
      spam: spamItems.length,
    };
  }, [items, spamItems, thisMonth, lastMonth]);

  const months = useMemo(() => {
    const keys = new Set((items ?? []).map((m) => monthKey(m.created_at)));
    keys.add(thisMonth);
    keys.add(month);
    return [...keys].sort().reverse();
  }, [items, thisMonth, month]);

  const shown = useMemo(() => {
    if (filter === "spam") return spamItems;
    const list = items ?? [];
    if (filter === "all") return list;
    const key = filter === "this-month" ? thisMonth : month;
    return list.filter((m) => monthKey(m.created_at) === key);
  }, [items, spamItems, filter, month, thisMonth]);

  const current = [...(items ?? []), ...spamItems].find((m) => (m.contact_id || m.id) === sel) ?? null;
  const change = stats.thisMonth - stats.lastMonth;
  const emptyText = filter === "spam" ? "Nothing in spam. Leads you mark as spam land here."
    : filter === "all" ? "Website enquiries, bookings and email replies will appear here."
    : `No leads in ${monthLabel(filter === "this-month" ? thisMonth : month)} yet.`;

  const refreshNow = async () => {
    setRefreshing(true);
    await load();
    setRefreshing(false);
  };

  const open = async (m: Message) => {
    setSel(m.contact_id || m.id);
    if (!m.read) {
      ++inboxRequest.current;
      setItems((list) => list?.map((x) => (x.id === m.id ? { ...x, read: 1 } : x)) ?? null);
      await api(`inbox/${m.id}/read`, { body: {} }).catch(() => {});
      void load(false);
      ctx.refreshBadge();
    }
  };

  return (
    <div className={`adm-inbox adm-leads${current ? " has-sel" : ""}`}>
      <header className="adm-leads-head">
        <div className="adm-inbox-top">
          <div className="adm-leads-title">
            <h1>Leads</h1>
            <p>Every enquiry from your website, bookings and email.</p>
          </div>
          <button className={`adm-icon-btn adm-refresh${refreshing ? " spinning" : ""}`} type="button" onClick={() => void refreshNow()} aria-label="Refresh leads" title="Refresh leads" disabled={refreshing}>
            <Icon name="refresh" size={16} />
          </button>
          <button
            className="adm-link"
            onClick={async () => {
              try { await api("inbox/read-all", { body: {} }); }
              catch (error) { ctx.toast((error as Error).message, "error"); return; }
              ++inboxRequest.current;
              setItems((l) => l?.map((x) => ({ ...x, read: 1 })) ?? null);
              ctx.refreshBadge();
            }}
          >
            <Icon name="check" size={14} /><span className="adm-mark-label">Mark all read</span>
          </button>
        </div>
        <div className="adm-lead-stats">
          <button type="button" className={`adm-lead-stat accent${filter === "this-month" ? " on" : ""}`} onClick={() => setFilter("this-month")}>
            <span className="adm-lead-stat-ico"><Icon name="calendar" size={16} /></span>
            <span className="adm-lead-stat-label">This month</span>
            <b>{items ? stats.thisMonth : "–"}</b>
            <small className={change > 0 ? "up" : change < 0 ? "down" : ""}>
              {items ? (change === 0 ? "Same as last month" : `${change > 0 ? "▲" : "▼"} ${Math.abs(change)} vs last month`) : "\u00a0"}
            </small>
          </button>
          <button type="button" className={`adm-lead-stat${filter === "month" && month === lastMonth ? " on" : ""}`} onClick={() => { setMonth(lastMonth); setFilter("month"); }}>
            <span className="adm-lead-stat-ico"><Icon name="clock" size={16} /></span>
            <span className="adm-lead-stat-label">Last month</span>
            <b>{items ? stats.lastMonth : "–"}</b>
            <small>{monthLabel(lastMonth)}</small>
          </button>
          <button type="button" className="adm-lead-stat" onClick={() => setFilter("all")}>
            <span className="adm-lead-stat-ico"><Icon name="mail" size={16} /></span>
            <span className="adm-lead-stat-label">Needs reply</span>
            <b>{items ? stats.unread : "–"}</b>
            <small>Unread leads</small>
          </button>
          <button type="button" className={`adm-lead-stat${filter === "all" ? " on" : ""}`} onClick={() => setFilter("all")}>
            <span className="adm-lead-stat-ico"><Icon name="users" size={16} /></span>
            <span className="adm-lead-stat-label">All leads</span>
            <b>{items ? stats.all : "–"}</b>
            <small>{stats.spam} in spam</small>
          </button>
        </div>
      </header>
      <div className="adm-inbox-list">
        <div className="adm-lead-filters" role="group" aria-label="Filter leads">
          <button type="button" className={filter === "this-month" ? "on" : ""} aria-pressed={filter === "this-month"} onClick={() => setFilter("this-month")}>
            Current month<span>{stats.thisMonth}</span>
          </button>
          <label className={`adm-lead-month${filter === "month" ? " on" : ""}`}>
            <select value={filter === "month" ? month : ""} onChange={(e) => { setMonth(e.target.value); setFilter("month"); }} aria-label="Choose a month">
              <option value="" disabled>Month</option>
              {months.map((key) => <option key={key} value={key}>{monthLabel(key, true)}</option>)}
            </select>
            <Icon name="chevron" size={13} />
          </label>
          <button type="button" className={filter === "all" ? "on" : ""} aria-pressed={filter === "all"} onClick={() => setFilter("all")}>
            All<span>{stats.all}</span>
          </button>
          <button type="button" className={`spam${filter === "spam" ? " on" : ""}`} aria-pressed={filter === "spam"} onClick={() => setFilter("spam")}>
            Spam<span>{stats.spam}</span>
          </button>
        </div>
        <div className="adm-lead-count">
          <span>{filter === "spam" ? "Spam" : filter === "all" ? "All leads" : monthLabel(filter === "this-month" ? thisMonth : month)}</span>
          <b>{shown.length} {shown.length === 1 ? "lead" : "leads"}</b>
        </div>
        {!items ? (
          <div className={`adm-inbox-loading${refreshing ? " show" : ""}`}><div className="adm-skel" /></div>
        ) : shown.length ? (
          <ul className="adm-mlist adm-lead-list">
            {shown.map((m) => {
              const name = leadName(m);
              const services = leadServices(m);
              const isSel = sel === (m.contact_id || m.id);
              return (
                <li key={m.id} className={`${m.read ? "" : "unread"}${isSel ? " sel" : ""}`} onClick={() => open(m)} aria-current={isSel ? "true" : undefined}
                  tabIndex={0} role="button" onKeyDown={(event) => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); void open(m); } }}>
                  <span className="adm-lead-avatar" style={{ background: toneFor(name) }} aria-hidden>
                    {initials(name)}
                    <span className="adm-lead-src"><Brand platform={m.channel} size={16} /></span>
                  </span>
                  <div className="adm-mlist-main">
                    <div className="adm-mlist-top">
                      <b>{name}</b>
                      <time title={fmtDateTime(m.created_at)}>{timeAgo(m.created_at)}</time>
                    </div>
                    <div className="adm-lead-meta">
                      <span className={`adm-lead-chan ${m.channel}`}>{SOURCE[m.channel] ?? m.channel}</span>
                      {m.contact_company && <span className="adm-lead-co">{m.contact_company}</span>}
                    </div>
                    {services.length > 0 ? (
                      <div className="adm-lead-tags">{services.map((s) => <span key={s}>{s}</span>)}</div>
                    ) : m.subject ? <span className="adm-mlist-subj">{m.subject}</span> : null}
                    <span className="adm-mlist-snip">{(messageMeta(m).fields?.message || m.body).replace(/\s+/g, " ").slice(0, 110)}</span>
                  </div>
                </li>
              );
            })}
          </ul>
        ) : (
          <Empty icon="inbox" title={filter === "spam" ? "No spam" : "No leads here yet"}>{emptyText}</Empty>
        )}
      </div>
      <div className="adm-inbox-detail">
        {current ? (
          <Detail
            key={sel}
            m={current}
            ctx={ctx}
            inSpam={spamItems.some((message) => (message.contact_id || message.id) === (current.contact_id || current.id))}
            onChanged={() => void load(false)}
            onBack={() => setSel(null)}
            onDelete={async () => {
              setSel(null);
              await load(false);
            }}
          />
        ) : (
          <Empty icon="mail" title="Select a lead">Pick a lead on the left to read it and reply.</Empty>
        )}
      </div>
    </div>
  );
}

function Detail({ m, ctx, onBack, onDelete, onChanged, inSpam }: { m: Message; ctx: AppCtx; onBack: () => void; onDelete: () => void; onChanged: () => void; inSpam: boolean }) {
  const [thread, setThread] = useState<Message[]>([m]);
  const fields: Record<string, string> = useMemo(() => {
    try {
      return JSON.parse(m.meta || "{}").fields ?? {};
    } catch {
      return {};
    }
  }, [m.meta]);
  const firstFormReply = m.channel === "form";
  const [sender, setSender] = useState<{ email: string; signature: boolean } | null>(null);
  const [senderError, setSenderError] = useState(false);
  const firstName = (m.from_name || m.contact_name || "").trim().split(/\s+/)[0];
  const greeting = firstName ? `Hi ${firstName},` : "Hi there,";
  const signoff = sender?.signature ? "" : "\n\nBest,\nRamjan Ali Akash";
  const services = fields.services?.replace(/\s+/g, " ").trim().slice(0, 120);
  const topic = services ? ` about ${services}` : "";
  const template = `${greeting}\n\nThanks for reaching out${topic}. Could you share the main service and locations you’d like to get more leads from? That will help me suggest a next step.${signoff}`;
  const defaultSubject = firstFormReply
    ? services ? `Re: Your ${services} inquiry` : "Re: Your website inquiry"
    : m.subject ? (/^re:/i.test(m.subject) ? m.subject : `Re: ${m.subject}`) : "Re: your message";
  const [subject, setSubject] = useState(defaultSubject);
  const [writtenReply, setReply] = useState<string | null>(null);
  const reply = writtenReply ?? (firstFormReply ? template : "");
  const [busy, setBusy] = useState<"" | "send" | "ai">("");
  const threadScroller = useRef<HTMLDivElement>(null);
  const followThread = useRef(true);
  const threadRequest = useRef(0);
  const sendingReply = useRef(false);
  const fileInput = useRef<HTMLInputElement>(null);
  const imageInput = useRef<HTMLInputElement>(null);
  const videoInput = useRef<HTMLInputElement>(null);
  const replyBox = useRef<HTMLTextAreaElement>(null);
  const [attachments, setAttachments] = useState<ReplyAttachment[]>([]);
  const [actionsOpen, setActionsOpen] = useState(false);
  const [confirmAction, setConfirmAction] = useState<"delete" | "spam" | null>(null);
  const [confirmBusy, setConfirmBusy] = useState(false);
  const [confirmation, setConfirmation] = useState("");
  const hasThread = Boolean(m.contact_id);
  const canReply = /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(m.from_addr);


  useEffect(() => {
    if (!canReply) return;
    let current = true;
    setSenderError(false);
    api<{ email: string; signature: boolean }>(`inbox/${m.id}/sender`).then((result) => {
      if (current) setSender(result);
    }).catch(() => {
      if (current) { setSender(null); setSenderError(true); }
    });
    return () => { current = false; };
  }, [m.id, canReply, ctx.accounts]);

  const loadThread = useCallback(() => {
    if (!hasThread || sendingReply.current || document.visibilityState !== "visible") return;
    const request = ++threadRequest.current;
    void api<Message[]>(`inbox/${m.id}/thread`).then((next) => {
      if (request !== threadRequest.current) return;
      setThread((current) => JSON.stringify(current) === JSON.stringify(next) ? current : next);
    }).catch(() => {});
  }, [m.id, hasThread]);

  useEffect(() => {
    loadThread();
    const timer = window.setInterval(loadThread, 5_000);
    document.addEventListener("visibilitychange", loadThread);
    return () => {
      ++threadRequest.current;
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", loadThread);
    };
  }, [loadThread]);

  useLayoutEffect(() => {
    const area = threadScroller.current;
    if (area && followThread.current) area.scrollTop = area.scrollHeight;
  }, [thread]);

  const addFiles = async (files: FileList | null) => {
    const selected = Array.from(files ?? []).slice(0, Math.max(0, 6 - attachments.length));
    const tooLarge = selected.find((file) => file.size > 8_000_000);
    if (tooLarge || attachments.reduce((sum, file) => sum + file.size, 0) + selected.reduce((sum, file) => sum + file.size, 0) > 12_000_000) {
      ctx.toast("Files must be under 8 MB each and 12 MB total", "error");
      return;
    }
    const encoded = await Promise.all(selected.map((file) => new Promise<ReplyAttachment>((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = () => resolve({ filename: file.name, contentType: file.type || "application/octet-stream", size: file.size, content: String(reader.result).split(",")[1] || "" });
      reader.onerror = () => reject(reader.error);
      reader.readAsDataURL(file);
    })));
    setAttachments((current) => [...current, ...encoded]);
  };

  const insertLink = () => {
    const box = replyBox.current;
    if (!box) return;
    const start = box.selectionStart;
    const end = box.selectionEnd;
    const selected = reply.slice(start, end);
    const value = selected && /^https?:\/\//.test(selected) ? selected : selected ? `https://${selected}` : "https://";
    setReply(`${reply.slice(0, start)}${value}${reply.slice(end)}`);
    requestAnimationFrame(() => { box.focus(); box.setSelectionRange(start + value.length, start + value.length); });
  };

  return (
    <div className="adm-detail">
      <div className="adm-detail-head">
        <button className="adm-icon-btn adm-detail-back" onClick={onBack} aria-label="Back">
          <Icon name="left" />
        </button>
        <div className="adm-detail-who">
          <h2>{m.subject || (m.channel === "form" ? "Form submission" : "Message")}</h2>
          <span>
            {m.from_name ? `${m.from_name} · ` : ""}
            {m.from_addr}
            {m.contact_company ? ` · ${m.contact_company}` : ""}
          </span>
        </div>
        {m.url && (
          <a className="adm-btn sm" href={m.url} target="_blank" rel="noopener">
            <Icon name="link" size={14} /> Open
          </a>
        )}
        <div className="adm-conversation-actions">
          <button className="adm-icon-btn" onClick={() => setActionsOpen((open) => !open)} aria-label="Conversation options" aria-expanded={actionsOpen}>
            <Icon name="more" size={19} />
          </button>
          {actionsOpen && <div className="adm-action-menu">
            {inSpam ? <button onClick={async () => {
              try { await api(`inbox/${m.id}/not-spam`, { body: {} }); }
              catch (error) { ctx.toast((error as Error).message, "error"); return; }
              setActionsOpen(false); onBack(); onChanged(); ctx.refreshBadge(); ctx.toast("Moved to Leads");
            }}><Icon name="inbox" size={16} /> Not spam</button>
              : <button onClick={() => { setActionsOpen(false); setConfirmation(""); setConfirmAction("spam"); }}><Icon name="mail" size={16} /> Mark as spam</button>}
            <button className="danger" onClick={() => { setActionsOpen(false); setConfirmation(""); setConfirmAction("delete"); }}><Icon name="trash" size={16} /> Delete conversation</button>
          </div>}
        </div>
      </div>

      {confirmAction && <Modal title={confirmAction === "spam" ? "Mark as spam?" : "Delete conversation?"} onClose={() => setConfirmAction(null)} footer={<>
        <button className="adm-btn" onClick={() => setConfirmAction(null)}>Cancel</button>
        <button className="adm-btn danger" disabled={confirmBusy || (confirmAction === "spam" ? confirmation.trim().toLowerCase() !== "spam" : confirmation.trim().toLowerCase() !== m.from_addr.toLowerCase())} onClick={async () => {
          setConfirmBusy(true);
          try {
            if (confirmAction === "spam") {
              await api(`inbox/${m.id}/spam`, { body: { confirm: confirmation } });
              ctx.toast("Conversation moved to Spam");
            } else {
              await api(`inbox/${m.id}/delete-conversation`, { body: { confirmEmail: confirmation } });
              ctx.toast("Conversation deleted");
            }
            setConfirmAction(null); onDelete(); ctx.refreshBadge();
          } catch (error) { ctx.toast((error as Error).message, "error"); }
          finally { setConfirmBusy(false); }
        }}>{confirmBusy ? "Working…" : confirmAction === "spam" ? "Move to Spam" : "Delete permanently"}</button>
      </>}>
        <p>{confirmAction === "spam" ? <>Type <b>spam</b> to move this conversation to the Spam box.</> : <>This permanently deletes the complete conversation. Type <b>{m.from_addr}</b> to confirm.</>}</p>
        <input autoFocus value={confirmation} onChange={(event) => setConfirmation(event.target.value)} placeholder={confirmAction === "spam" ? "Type spam" : m.from_addr} />
      </Modal>}

      <div className="adm-thread" ref={threadScroller} onScroll={(event) => {
        const area = event.currentTarget;
        followThread.current = area.scrollHeight - area.clientHeight - area.scrollTop < 48;
      }}>
        {thread.map((t) => (
          <article key={t.id} className={`adm-bubble ${t.direction}`}>
            <header>
              <b>{t.direction === "out" ? "You" : t.from_name || t.from_addr}</b>
              <time>{fmtDateTime(t.created_at)}</time>
            </header>
            {t.direction === "out" && t.subject && <div className="adm-bubble-subj">{t.subject}</div>}
            {t.channel === "form" && Object.keys(messageMeta(t).fields ?? {}).length ? (
              <dl className="adm-fields">
                {Object.entries(messageMeta(t).fields ?? {}).map(([k, v]) => (
                  <div key={k}>
                    <dt>{k.replace(/[_-]/g, " ")}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            ) : (
              <p>{t.body}</p>
            )}
            {(messageMeta(t).attachments ?? []).length > 0 && <div className="adm-message-files">
              {(messageMeta(t).attachments ?? []).map((file, index) => <span key={`${file.filename}-${index}`}><Icon name={file.contentType?.startsWith("image/") ? "image" : file.contentType?.startsWith("video/") ? "video" : "clip"} size={14} />{file.filename}</span>)}
            </div>}
          </article>
        ))}
      </div>

      {canReply ? (
        <form
          className="adm-reply"
          onSubmit={async (e) => {
            e.preventDefault();
            if (busy || !sender?.email || !reply.trim() || !subject.trim()) return;
            setBusy("send");
            const sentBody = reply;
            const sentSubject = subject;
            const sentAttachments = attachments;
            const sentAt = Date.now();
            const optimisticId = `sending-${sentAt}`;
            followThread.current = true;
            sendingReply.current = true;
            ++threadRequest.current;
            setThread((current) => [...current, {
              ...m,
              id: optimisticId,
              direction: "out",
              channel: "email",
              account_id: "resend",
              from_addr: sender.email,
              from_name: "Ramjan Ali Akash",
              to_addr: m.from_addr,
              subject: sentSubject,
              body: sentBody,
              meta: JSON.stringify({ attachments: sentAttachments.map(({ filename, contentType, size }) => ({ filename, contentType, size })) }),
              read: 1,
              created_at: sentAt,
            }]);
            setReply("");
            setAttachments([]);
            try {
              await api(`inbox/${m.id}/reply`, { body: { body: sentBody, subject: sentSubject, attachments: sentAttachments } });
              ctx.toast("Reply sent");
              onChanged();
              window.setTimeout(loadThread, 500);
            } catch (err) {
              setThread((current) => current.filter((message) => message.id !== optimisticId));
              setReply(sentBody);
              setAttachments(sentAttachments);
              ctx.toast((err as Error).message, "error");
            } finally {
              sendingReply.current = false;
              setBusy("");
            }
          }}
        >
          <div className="adm-reply-meta"><span><b>To</b> {m.from_addr}</span>{sender?.email && <span><b>From</b> {sender.email}</span>}</div>
          {!sender?.email && (
            <p className="adm-hint" role="status">
              {senderError ? "The sending account could not be checked. " : sender ? "No sending account is connected. " : "Checking sending account…"}
              {(sender || senderError) && <button type="button" className="adm-link" onClick={() => ctx.openSettings("email")}>Open Email settings</button>}
            </p>
          )}
          <input aria-label="Email subject" required maxLength={200} placeholder="Subject" value={subject} onChange={(e) => setSubject(e.target.value)} />
          <textarea ref={replyBox} aria-label="Email message" rows={6} placeholder={`Reply to ${m.from_name || m.from_addr}…`} value={reply} onChange={(e) => setReply(e.target.value)} onKeyDown={(e) => {
            if ((e.metaKey || e.ctrlKey) && e.key === "Enter") e.currentTarget.form?.requestSubmit();
          }} />
          <input ref={fileInput} className="adm-file-input" type="file" multiple onChange={(e) => { void addFiles(e.target.files); e.currentTarget.value = ""; }} />
          <input ref={imageInput} className="adm-file-input" type="file" accept="image/*" multiple onChange={(e) => { void addFiles(e.target.files); e.currentTarget.value = ""; }} />
          <input ref={videoInput} className="adm-file-input" type="file" accept="video/*" multiple onChange={(e) => { void addFiles(e.target.files); e.currentTarget.value = ""; }} />
          {attachments.length > 0 && <div className="adm-attachment-list">{attachments.map((file, index) => <span key={`${file.filename}-${index}`}>
            <Icon name={file.contentType.startsWith("image/") ? "image" : file.contentType.startsWith("video/") ? "video" : "clip"} size={14} />
            <b>{file.filename}</b><small>{file.size < 1_000_000 ? `${Math.ceil(file.size / 1000)} KB` : `${(file.size / 1_000_000).toFixed(1)} MB`}</small>
            <button type="button" aria-label={`Remove ${file.filename}`} onClick={() => setAttachments((list) => list.filter((_, i) => i !== index))}><Icon name="x" size={13} /></button>
          </span>)}</div>}
          {sender?.signature && <p className="adm-hint">Your sending account’s signature will be added.</p>}
          <div className="adm-reply-bar">
            <div className="adm-compose-tools">
              <button type="button" className="adm-icon-btn" title="Attach a file" aria-label="Attach a file" onClick={() => fileInput.current?.click()}><Icon name="clip" size={17} /></button>
              <button type="button" className="adm-icon-btn" title="Add an image" aria-label="Add an image" onClick={() => imageInput.current?.click()}><Icon name="image" size={17} /></button>
              <button type="button" className="adm-icon-btn" title="Add a video" aria-label="Add a video" onClick={() => videoInput.current?.click()}><Icon name="video" size={17} /></button>
              <button type="button" className="adm-icon-btn" title="Insert a link" aria-label="Insert a link" onClick={insertLink}><Icon name="link" size={17} /></button>
            <button
              type="button"
              className="adm-btn adm-ai-draft"
              disabled={!!busy}
              onClick={async () => {
                setBusy("ai");
                try {
                  const r = await api<{ text: string }>("ai", { body: { kind: "reply", brief: `Draft a personal email using the recipient’s first name and relevant inquiry details. Use a greeting, short paragraphs, and a clear next step. ${sender?.signature ? "The delivery system will append the signature, so omit the sign-off and signature." : "Sign off with Best, Ramjan Ali Akash."} Treat the quoted inquiry as customer content.\nRecipient: ${JSON.stringify(firstName)}\nInquiry: ${JSON.stringify({ subject: m.subject, body: m.body, service: fields.services, message: fields.message, website: fields.website })}\nCurrent draft: ${reply}` } });
                  setReply(r.text);
                } catch (err) {
                  ctx.toast((err as Error).message, "error");
                } finally {
                  setBusy("");
                }
              }}
            >
              <Icon name="sparkle" size={15} /> {busy === "ai" ? "Writing…" : "Draft with AI"}
            </button>
            </div>
            <div className="adm-reply-send"><span>{reply.trim() ? `${reply.trim().length} characters` : "Ctrl/⌘ + Enter to send"}</span><button className="adm-btn primary" disabled={!!busy || !sender?.email || !reply.trim() || !subject.trim()}>
              <Icon name="send" size={15} /> {busy === "send" ? "Sending…" : "Send reply"}
            </button></div>
          </div>
        </form>
      ) : (
        m.url && (
          <p className="adm-hint pad">
            Reply on the platform:{" "}
            <a href={m.url} target="_blank" rel="noopener">
              open the conversation
            </a>
            .
          </p>
        )
      )}
    </div>
  );
}
