"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { AppCtx } from "./AdminApp";
import { api, Empty, Field, Icon, Modal } from "./ui";

export const MARKETING_PAGES = [
  { id: "email-leads", label: "Email Leads", icon: "users" },
  { id: "email-inbox", label: "Email Inbox", icon: "inbox" },
  { id: "email-outbox", label: "Outbox", icon: "mail" },
] as const;

export type MarketingPage = (typeof MARKETING_PAGES)[number]["id"];
type Lead = { id: string; email: string; name: string; business?: string | null; website?: string | null; phone?: string | null; notes?: string | null; consent_source: string; unsubscribed_at: number | null };
type Template = { id: string; name: string; subject: string; body: string };
type Job = { id: string; subject: string; recipient: string; due_at: number; sent_at: number | null; status: string; error: string | null; delay_days?: number | null; step?: number };
type DraftFollowUp = { days: string; body: string };
type Draft = { id: string; updated_at: number; accountId: string; leadIds: string[]; subject: string; body: string; sendTime: string; followUps?: DraftFollowUp[]; followUp?: DraftFollowUp };
type Editor = "lead" | "compose" | "new-template" | Template | { draft: Draft };
const OUTBOX_TABS = ["All", "Drafts", "Scheduled", "Sent", "Issues"] as const;
type OutboxTab = (typeof OUTBOX_TABS)[number];
const dhakaDate = new Intl.DateTimeFormat("en-GB", { timeZone: "Asia/Dhaka", dateStyle: "medium", timeStyle: "short" });

function jobDate(job: Job) {
  if (job.status === "waiting") return job.delay_days ? `${job.delay_days} day${job.delay_days === 1 ? "" : "s"} after previous email` : "After previous email";
  return dhakaDate.format(job.sent_at ?? job.due_at);
}

function jobStatus(job: Job) {
  if (job.status === "waiting") return "Waiting";
  if (job.status === "sending") return "Sending / awaiting confirmation";
  return job.status.charAt(0).toUpperCase() + job.status.slice(1);
}

export function EmailMarketingView({ ctx, page }: { ctx: AppCtx; page: MarketingPage }) {
  const [view, setView] = useState<OutboxTab>(() => typeof window !== "undefined" && location.hash === "#email-sent" ? "Sent" : "All");
  const [drafts, setDrafts] = useState<Draft[]>([]);
  const [previewId, setPreviewId] = useState<string | null>(null);
  const [leads, setLeads] = useState<Lead[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [editor, setEditor] = useState<Editor | null>(null);
  const [bulkMode, setBulkMode] = useState<"emails" | "csv" | null>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const { toast } = ctx;

  const load = useCallback(async () => {
    try {
      const [leadRows, templateRows, jobRows, draftRows] = await Promise.all([
        api<Lead[]>("marketing/leads"),
        api<Template[]>("marketing/templates"),
        page === "email-outbox" ? api<Job[]>("marketing/jobs") : Promise.resolve([]),
        page === "email-outbox" ? api<Draft[]>("marketing/drafts") : Promise.resolve([]),
      ]);
      setLeads(leadRows);
      setTemplates(templateRows);
      setJobs(jobRows);
      setDrafts(draftRows);
      setReady(true);
    } catch (e) { toast((e as Error).message, "error"); }
  }, [page, toast]);
  useEffect(() => {
    void load();
    if (page !== "email-outbox") return;
    const timer = setInterval(() => void load(), 30000);
    return () => clearInterval(timer);
  }, [load, page]);

  const remove = async (path: string) => {
    setBusy(true);
    try { await api(path, { method: "DELETE" }); await load(); toast("Updated"); }
    catch (e) { toast((e as Error).message, "error"); }
    finally { setBusy(false); }
  };
  const title = MARKETING_PAGES.find(({ id }) => id === page)?.label;
  const scheduled = jobs.filter(({ status }) => ["scheduled", "waiting", "sending"].includes(status))
    .sort((a, b) => a.due_at - b.due_at);
  const sent = jobs.filter(({ status }) => status === "sent").sort((a, b) => (b.sent_at ?? 0) - (a.sent_at ?? 0));
  const issues = jobs.filter(({ status }) => ["failed", "cancelled"].includes(status));
  const groups = { All: [...scheduled, ...sent, ...issues], Drafts: [], Scheduled: scheduled, Sent: sent, Issues: issues };
  const visibleDrafts = view === "All" || view === "Drafts" ? drafts : [];
  const preview = jobs.find((job) => job.id === previewId);
  return (
    <div className="adm-stack lg">
      <header className="adm-head">
        <h1>{title}</h1>
        <div className="adm-marketing-actions">
          {page === "email-leads" && <>
            <button className="adm-btn" onClick={() => setEditor("lead")}>Add lead</button>
            <button className="adm-btn" onClick={() => setBulkMode("emails")}>Bulk add</button>
            <button className="adm-btn" onClick={() => setBulkMode("csv")}>Upload CSV</button>
          </>}
          <button className="adm-btn primary" onClick={() => setEditor("compose")}>Compose email</button>
        </div>
      </header>
      {page === "email-leads" ? (
        <LeadSheet leads={leads} ready={ready} busy={busy} unsubscribe={(id) => void remove(`marketing/leads/${id}`)} />
      ) : (
        <section className="adm-card flush adm-outbox" aria-label="Marketing email outbox">
          <div className="adm-outbox-toolbar">
            <div className="adm-chips" aria-label="Outbox status">
              {OUTBOX_TABS.map((tab) => <button key={tab} className={`adm-chip${view === tab ? " on" : ""}`}
                aria-pressed={view === tab} onClick={() => setView(tab)}>{tab} <span>{tab === "Drafts" ? drafts.length : groups[tab].length + (tab === "All" ? drafts.length : 0)}</span></button>)}
            </div>
            <span className="adm-hint">Dhaka time (UTC+6)</span>
          </div>
          {!ready ? <div className="adm-lead-empty"><div className="adm-skel" /></div> : visibleDrafts.length || groups[view].length ? (
            <div className="adm-lead-grid" tabIndex={0} role="region" aria-label="Scrollable outbox">
              <table>
                <thead><tr><th scope="col">Subject</th><th scope="col">To</th><th scope="col">Status</th><th scope="col">Time</th><th scope="col">Actions</th></tr></thead>
                <tbody>
                  {visibleDrafts.map((draft) => (
                    <tr key={draft.id}>
                      <td><strong>{draft.subject || "Untitled draft"}</strong></td>
                      <td>{draft.leadIds.length ? `${draft.leadIds.length} recipient${draft.leadIds.length === 1 ? "" : "s"}` : "—"}</td>
                      <td><span className="adm-lead-status">Draft</span></td>
                      <td>Edited {dhakaDate.format(draft.updated_at)}</td>
                      <td><button className="adm-btn sm" onClick={() => setEditor({ draft })}>Edit draft</button></td>
                    </tr>
                  ))}
                  {groups[view].map((job) => (
                    <tr key={job.id}>
                      <td><strong>{job.subject}</strong>{Boolean(job.step) && <div className="adm-hint">Follow-up {job.step}</div>}</td>
                      <td>{job.recipient}</td>
                      <td><span className={`adm-lead-status${job.status === "sent" ? " active" : ""}`}>{jobStatus(job)}</span></td>
                      <td>{jobDate(job)}</td>
                      <td><button className="adm-btn sm" onClick={() => setPreviewId(job.id)}>View email</button></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="adm-lead-empty"><Empty icon="mail"
              title={{ All: "No marketing emails yet", Drafts: "No saved drafts", Scheduled: "No scheduled emails", Sent: "No sent emails", Issues: "No failed or cancelled emails" }[view]}>
              {(view === "All" || view === "Drafts") && <button className="adm-btn sm" onClick={() => setEditor("compose")}>Write an email</button>}
            </Empty></div>
          )}
        </section>
      )}
      {preview && <OutboxPreview key={preview.id} job={preview} busy={busy} close={() => setPreviewId(null)}
        cancel={() => void remove(`marketing/jobs/${preview.id}`)} />}
      {page === "email-outbox" && <details className="adm-card">
        <summary>Saved templates</summary>
        <ul className="adm-list">{templates.map((template) => (
          <li key={template.id}>
            <div><b>{template.name}</b><span>{template.subject}</span></div>
            <button className="adm-btn sm" onClick={() => setEditor(template)}>Edit</button>
            <button className="adm-btn sm" disabled={busy} onClick={() => void remove(`marketing/templates/${template.id}`)}>Remove</button>
          </li>
        ))}</ul>
        <button className="adm-btn" onClick={() => setEditor("new-template")}>New template</button>
      </details>}
      {bulkMode && <BulkLeadEditor initialFormat={bulkMode} close={() => setBulkMode(null)} reload={load} />}
      {editor && (
        <MarketingEditor editor={editor} ctx={ctx} leads={leads} templates={templates} close={() => setEditor(null)}
          saved={async (destination) => {
            await load();
            setEditor(null);
            if (destination) {
              if (page === "email-outbox") setView(destination);
              else ctx.go("email-outbox");
            }
          }}
          discard={typeof editor === "object" && "draft" in editor ? async () => {
            await api(`marketing/drafts/${editor.draft.id}`, { method: "DELETE" });
            await load();
            setEditor(null);
          } : undefined} />
      )}
    </div>
  );
}

function OutboxPreview({ job, busy, close, cancel }: { job: Job; busy: boolean; close: () => void; cancel: () => void }) {
  const [body, setBody] = useState<string | null>(null);
  const [error, setError] = useState("");
  useEffect(() => {
    let active = true;
    api<{ body: string }>(`marketing/jobs/${job.id}`).then((message) => {
      if (active) setBody(message.body);
    }).catch((e: Error) => { if (active) setError(e.message); });
    return () => { active = false; };
  }, [job.id]);
  return (
    <Modal title={job.subject} onClose={close} wide>
      <div className="adm-stack">
        <dl className="adm-lead-details">
          <dt>To</dt><dd>{job.recipient}</dd>
          <dt>Status</dt><dd>{jobStatus(job)}</dd>
          {Boolean(job.step) && <><dt>Sequence</dt><dd>Follow-up {job.step}</dd></>}
          <dt>Time</dt><dd>{jobDate(job)}{job.status === "waiting" ? "" : " (Dhaka)"}</dd>
        </dl>
        {(job.error || error) && <p className="adm-error" role="alert">{error || job.error}</p>}
        {!error && <div className="adm-outbox-message">{body ?? "Loading email…"}</div>}
        {(job.status === "scheduled" || job.status === "waiting") && <button type="button" className="adm-btn self-start"
          disabled={busy} onClick={cancel}>Cancel this and later sends</button>}
      </div>
    </Modal>
  );
}

function LeadSheet({ leads, ready, busy, unsubscribe }: {
  leads: Lead[];
  ready: boolean;
  busy: boolean;
  unsubscribe: (id: string) => void;
}) {
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<string | null>(null);
  const detail = leads.find((lead) => lead.id === selected);
  const term = query.trim().toLowerCase();
  const matches = term
    ? leads.filter((lead) => [lead.business, lead.name, lead.email, lead.website, lead.phone, lead.notes]
      .some((value) => value?.toLowerCase().includes(term)))
    : leads;
  const count = term ? `${matches.length} of ${leads.length} leads` : `${leads.length} ${leads.length === 1 ? "lead" : "leads"}`;

  return (
    <section className="adm-card flush adm-lead-sheet" aria-label="Email lead list">
      <div className="adm-lead-toolbar">
        <span role="status">{ready ? count : "Loading leads…"}</span>
        <label className="adm-lead-search">
          <Icon name="search" size={16} />
          <input type="search" aria-label="Search email leads" placeholder="Search leads" value={query}
            onChange={(event) => setQuery(event.target.value)} />
        </label>
      </div>
      {!ready ? <div className="adm-lead-empty"><div className="adm-skel" /></div> : matches.length ? (
        <div className="adm-lead-grid" tabIndex={0} role="region" aria-label="Scrollable email leads table">
          <table>
            <thead>
              <tr>
                <th scope="col">Business</th>
                <th scope="col">Owner</th>
                <th scope="col">Email</th>
                <th scope="col">Status</th>
                <th scope="col">Source</th>
                <th scope="col">Actions</th>
              </tr>
            </thead>
            <tbody>
              {matches.map((lead) => (
                <tr key={lead.id}>
                  <td className="adm-lead-business">{lead.business || "—"}</td>
                  <td>{lead.name || "—"}</td>
                  <td className="adm-lead-email">{lead.email}</td>
                  <td><span className={`adm-lead-status${lead.unsubscribed_at ? "" : " active"}`}>
                    {lead.unsubscribed_at ? "Unsubscribed" : "Opted in"}
                  </span></td>
                  <td>{lead.consent_source || "—"}</td>
                  <td>
                    <button className="adm-btn sm" aria-label={`Details for ${lead.email}`}
                      onClick={() => setSelected(lead.id)}>Details</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="adm-lead-empty"><Empty icon={term ? "search" : "users"}
          title={term ? "No leads match your search" : "No email leads yet"} /></div>
      )}
      {detail && (
        <Modal title={detail.business || detail.name || "Lead details"} onClose={() => setSelected(null)}>
          <div className="adm-stack">
            <dl className="adm-lead-details">
              <dt>Email</dt><dd>{detail.email}</dd>
              <dt>Owner</dt><dd>{detail.name || "—"}</dd>
              <dt>Website</dt><dd>{detail.website || "—"}</dd>
              <dt>Phone</dt><dd>{detail.phone || "—"}</dd>
              <dt>Notes</dt><dd>{detail.notes || "—"}</dd>
            </dl>
            {!detail.unsubscribed_at && <button className="adm-btn" disabled={busy}
              onClick={() => unsubscribe(detail.id)}>Unsubscribe</button>}
          </div>
        </Modal>
      )}
    </section>
  );
}

type BulkResult = { added: number; duplicates: number; optedOut: number; invalid: number };

function BulkLeadEditor({ initialFormat, close, reload }: { initialFormat: "emails" | "csv"; close: () => void; reload: () => Promise<void> }) {
  const [format, setFormat] = useState<string>(initialFormat);
  const [result, setResult] = useState<BulkResult | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (busy) return;
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      const file = form.get("csv");
      let emails = form.get("emails");
      if (format === "csv") {
        if (!(file instanceof File) || !file.name.toLowerCase().endsWith(".csv") || !file.size) {
          throw new Error("Choose a CSV file with at least one lead");
        }
        if (file.size > 1500000) throw new Error("Choose a CSV file under 1.5 MB");
        emails = await file.text();
      }
      setResult(await api<BulkResult>("marketing/leads/bulk", {
        body: { emails, format, source: "Bulk import", consent: true },
      }));
      await reload();
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }

  return (
    <Modal title="Bulk add email leads" onClose={close} wide>
      {result ? (
        <div className="adm-stack">
          <div role="status">
            <p><strong>{result.added} {result.added === 1 ? "lead" : "leads"} added</strong></p>
            <p>{result.duplicates} duplicates, {result.invalid} invalid rows and {result.optedOut} opt-outs skipped.</p>
          </div>
          <button className="adm-btn primary" onClick={close}>Done</button>
        </div>
      ) : (
        <form className="adm-stack" onSubmit={submit}>
          <Field label="List format">
            <select value={format} onChange={(e) => setFormat(e.target.value)}>
              <option value="emails">Email addresses only</option>
              <option value="spreadsheet">Spreadsheet with lead details</option>
              <option value="csv">Upload CSV</option>
            </select>
          </Field>
          {format === "csv" ? (
            <Field label="CSV file">
              <input type="file" name="csv" accept=".csv,text/csv" required aria-describedby="bulk-email-help" />
            </Field>
          ) : (
            <Field label={format === "spreadsheet" ? "Spreadsheet rows" : "Email addresses"}>
              <textarea name="emails" rows={7} maxLength={1500000} required aria-describedby="bulk-email-help" />
            </Field>
          )}
          {format === "emails" ? (
            <p id="bulk-email-help">Paste up to 500 addresses, one per line or separated by commas or semicolons.</p>
          ) : (
            <p id="bulk-email-help">
              {format === "csv" ? "Upload a comma-separated CSV with up to 500 leads. " : "Copy up to 500 rows from Excel or Google Sheets. "}
              Use this column order <strong>Email, Owner name, Business, Website, Phone, Notes.</strong> Only Email is required. Keep blank cells in their columns. The header row is optional.
            </p>
          )}
          {error && <p className="adm-error" role="alert">{error}</p>}
          <button className="adm-btn primary" disabled={busy}>{busy ? "Adding…" : "Add opted-in leads"}</button>
        </form>
      )}
    </Modal>
  );
}

function MarketingEditor({ editor, ctx, leads, templates, close, saved, discard }: {
  editor: Editor;
  ctx: AppCtx;
  leads: Lead[];
  templates: Template[];
  close: () => void;
  saved: (destination?: "Drafts" | "Scheduled") => Promise<void>;
  discard?: () => Promise<void>;
}) {
  const draft = typeof editor === "object" && "draft" in editor ? editor.draft : null;
  const template = typeof editor === "object" && "name" in editor ? editor : null;
  const composing = editor === "compose" || draft !== null;
  const [name, setName] = useState(template?.name ?? "");
  const [subject, setSubject] = useState(draft?.subject ?? template?.subject ?? "");
  const [body, setBody] = useState(draft?.body ?? template?.body ?? "");
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState<string[]>(draft?.leadIds ?? []);
  const [error, setError] = useState("");
  const [brief, setBrief] = useState("");
  const [writing, setWriting] = useState(false);
  const savedFollowUps = draft?.followUps ?? (draft?.followUp ? [draft.followUp] : []);
  const [followCount, setFollowCount] = useState(savedFollowUps.length);
  const [followUps, setFollowUps] = useState<DraftFollowUp[]>(() =>
    ["3", "4", "7"].map((days, index) => savedFollowUps[index] ?? { days, body: "" }),
  );
  function updateFollowUp(index: number, fields: Partial<DraftFollowUp>) {
    setFollowUps((current) => current.map((step, position) => position === index ? { ...step, ...fields } : step));
  }
  const [sendTime, setSendTime] = useState(draft?.sendTime ?? "");
  const [recipientQuery, setRecipientQuery] = useState("");
  const writeDraft = async () => {
    setWriting(true);
    setError("");
    try {
      const { text } = await api<{ text: string }>("ai", { body: { kind: "marketing", brief } });
      const match = /^Subject:\s*([^\r\n]+)\r?\n+([\s\S]+)$/i.exec(text.trim());
      if (!match || !match[2].trim()) throw new Error("The draft was incomplete. Try a clearer brief.");
      setSubject(match[1].trim().slice(0, 200));
      setBody(match[2].trim().slice(0, 20000));
    } catch (e) { setError((e as Error).message); }
    finally { setWriting(false); }
  };
  const gmail = ctx.accounts.filter((account) => account.status === "ok" && account.config.smtpHost === "smtp.gmail.com");
  const [account, setAccount] = useState(draft?.accountId || gmail[0]?.id || "");
  const activeLeads = leads.filter((lead) => !lead.unsubscribed_at);
  const eligibleIds = selected.filter((id) => activeLeads.some((lead) => lead.id === id));
  const visibleLeads = activeLeads.filter((lead) => [lead.name, lead.business, lead.email]
    .some((value) => value?.toLowerCase().includes(recipientQuery.trim().toLowerCase())));

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (busy || writing) return;
    const submitter = (e.nativeEvent as SubmitEvent).submitter;
    const saveDraft = composing && submitter?.getAttribute("value") !== "queue";
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      if (editor === "lead") {
        await api("marketing/leads", { body: { email: form.get("email"), name, source: form.get("source"), consent: form.has("consent") } });
        ctx.toast("Email lead added");
      } else if (composing) {
        const sequence = followUps.slice(0, followCount);
        const content = { leadIds: eligibleIds, accountId: account, subject, body };
        if (saveDraft) {
          await api(draft ? `marketing/drafts/${draft.id}` : "marketing/drafts", {
            body: { ...content, sendTime, followUps: sequence },
          });
          ctx.toast("Draft saved");
          await saved("Drafts");
        } else {
          const result = await api<{ count: number }>("marketing/jobs", { body: {
            ...content, draftId: draft?.id, dueAt: sendTime ? Date.parse(sendTime + "+06:00") : undefined,
            followUps: sequence.map((step) => ({ ...step, days: Number(step.days) })),
          } });
          ctx.toast(`${result.count} email${result.count === 1 ? "" : "s"} queued`);
          await saved("Scheduled");
        }
        return;
      } else {
        await api(template ? `marketing/templates/${template.id}` : "marketing/templates", { body: { name, subject, body } });
        ctx.toast("Template saved");
      }
      await saved();
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  };
  const disabled = busy || writing;
  const canQueue = gmail.some((item) => item.id === account) && eligibleIds.length > 0;
  async function discardDraft() {
    if (!discard || disabled || !window.confirm("Delete this draft?")) return;
    setBusy(true);
    setError("");
    try { await discard(); }
    catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }
  return (
    <Modal title={editor === "lead" ? "Add an email lead" : composing ? (draft ? "Edit email draft" : "Compose marketing email") : template ? "Edit template" : "New template"} onClose={close} wide>
      <form className="adm-stack" onSubmit={submit}>
        {editor === "lead" ? (
          <>
            <Field label="Name"><input maxLength={120} value={name} onChange={(e) => setName(e.target.value)} /></Field>
            <Field label="Email"><input name="email" type="email" required /></Field>
            <Field label="Where they opted in"><input name="source" required maxLength={300} placeholder="e.g. Newsletter signup form" /></Field>
            <label className="adm-marketing-check"><input type="checkbox" name="consent" required /> They agreed to receive marketing emails.</label>
          </>
        ) : (
          <>
            {composing ? (
              <>
                <Field label="Send from Gmail">
                  <select required value={account} onChange={(e) => setAccount(e.target.value)}>
                    <option value="" disabled>Select a Gmail account</option>
                    {gmail.map((item) => <option key={item.id} value={item.id}>{item.config.email || item.label}</option>)}
                  </select>
                </Field>
                {!gmail.length && <button type="button" className="adm-btn self-start" onClick={() => { close(); ctx.openMarketingSettings(); }}>Connect Gmail</button>}
                <fieldset className="adm-marketing-recipients">
                  <legend>Recipients ({eligibleIds.length}/50)</legend>
                  {activeLeads.length > 0 && <input type="search" aria-label="Search recipients" placeholder="Search recipients"
                    value={recipientQuery} onChange={(e) => setRecipientQuery(e.target.value)} />}
                  {visibleLeads.length ? visibleLeads.map((lead) => (
                    <label className="adm-marketing-check" key={lead.id}>
                      <input type="checkbox" checked={selected.includes(lead.id)} disabled={eligibleIds.length >= 50 && !selected.includes(lead.id)}
                        onChange={(e) => setSelected((current) => e.target.checked ? [...current, lead.id] : current.filter((id) => id !== lead.id))} />
                      {[lead.name, lead.business, lead.email].filter(Boolean).join(" · ")}
                    </label>
                  )) : <p className="adm-hint">{activeLeads.length ? "No matching recipients." : "Add opted-in contacts in Email Leads first."}</p>}
                </fieldset>
                {templates.length > 0 && <Field label="Use a template"><select defaultValue="" onChange={(e) => {
                  const selectedTemplate = templates.find((item) => item.id === e.target.value);
                  if (selectedTemplate) { setSubject(selectedTemplate.subject); setBody(selectedTemplate.body); }
                }}><option value="">Choose a template</option>{templates.map((item) => <option key={item.id} value={item.id}>{item.name}</option>)}</select></Field>}
                <details className="adm-stack">
                  <summary>Write with AI</summary>
                  <Field label="What should the email say?"><textarea rows={2} maxLength={3000} value={brief}
                    onChange={(e) => setBrief(e.target.value)} placeholder="e.g. Share our December offer with subscribers" /></Field>
                  <button className="adm-btn" type="button" disabled={writing || !brief.trim()} onClick={() => void writeDraft()}>
                    {writing ? "Writing…" : "Draft email"}
                  </button>
                </details>
              </>
            ) : <Field label="Template name"><input required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} /></Field>}
            <Field label="Subject"><input required maxLength={200} value={subject} onChange={(e) => setSubject(e.target.value)} /></Field>
            <Field label="Message"><textarea aria-label="Message" required rows={7} maxLength={20000} value={body} onChange={(e) => setBody(e.target.value)} /></Field>
            {composing && (
              <>
                <Field label="Send time (Dhaka)" hint="Schedule to start automatic sending. Leave blank for the next send cycle. Gmail’s daily limit applies."><input type="datetime-local" value={sendTime} onChange={(event) => setSendTime(event.target.value)} /></Field>
                <Field label="Automatic follow-ups" hint="Each delay starts after the previous email is sent. A reply or unsubscribe stops the remaining sequence.">
                  <select value={followCount} onChange={(e) => setFollowCount(Number(e.target.value))}>
                    <option value={0}>No follow-ups</option>
                    <option value={1}>1 follow-up</option>
                    <option value={2}>2 follow-ups</option>
                    <option value={3}>3 follow-ups</option>
                  </select>
                </Field>
                {followUps.slice(0, followCount).map((step, index) => (
                  <fieldset className="adm-outbox-followup adm-stack" key={index}>
                    <legend>Follow-up {index + 1}</legend>
                    <Field label={index === 0 ? "Days after first email" : `Days after follow-up ${index}`}>
                      <input type="number" min={1} max={30} value={step.days}
                        onChange={(e) => updateFollowUp(index, { days: e.target.value })} required />
                    </Field>
                    <Field label={`Follow-up ${index + 1} message`}>
                      <textarea aria-label={`Follow-up ${index + 1} message`} rows={3} maxLength={20000}
                        value={step.body} onChange={(e) => updateFollowUp(index, { body: e.target.value })} required />
                    </Field>
                  </fieldset>
                ))}
              </>
            )}
          </>
        )}
        {error && <p className="adm-error" role="alert">{error}</p>}
        {composing ? <div className="adm-outbox-compose-actions">
          {discard && <button type="button" className="adm-btn" disabled={disabled} onClick={() => void discardDraft()}>Delete draft</button>}
          <button type="submit" value="draft" formNoValidate className="adm-btn" disabled={disabled}>Save draft</button>
          <button type="submit" value="queue" className="adm-btn primary" disabled={disabled || !canQueue}>
            {sendTime ? "Schedule email" : "Queue email"}
          </button>
        </div> : <button className="adm-btn primary" disabled={disabled}>
          {busy ? "Saving…" : editor === "lead" ? "Save lead" : "Save template"}
        </button>}
      </form>
    </Modal>
  );
}
