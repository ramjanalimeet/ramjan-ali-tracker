"use client";

import { useCallback, useEffect, useState, type FormEvent } from "react";
import type { AppCtx } from "./AdminApp";
import { api, Empty, Field, fmtDateTime, Icon, Modal } from "./ui";

export const MARKETING_PAGES = [
  { id: "email-leads", label: "Email Leads", icon: "users" },
  { id: "email-inbox", label: "Email Inbox", icon: "inbox" },
  { id: "email-outbox", label: "Outbox", icon: "mail" },
] as const;

export type MarketingPage = (typeof MARKETING_PAGES)[number]["id"];
type Lead = { id: string; email: string; name: string; business?: string | null; website?: string | null; phone?: string | null; notes?: string | null; consent_source: string; unsubscribed_at: number | null };
type Template = { id: string; name: string; subject: string; body: string };
type Job = { id: string; subject: string; recipient: string; due_at: number; sent_at: number | null; status: string; error: string | null };

export function EmailMarketingView({ ctx, page }: { ctx: AppCtx; page: MarketingPage }) {
  const [sent, setSent] = useState(() => typeof window !== "undefined" && location.hash === "#email-sent");
  const [leads, setLeads] = useState<Lead[]>([]);
  const [templates, setTemplates] = useState<Template[]>([]);
  const [jobs, setJobs] = useState<Job[]>([]);
  const [editor, setEditor] = useState<"lead" | "compose" | "new-template" | Template | null>(null);
  const [bulkMode, setBulkMode] = useState<"emails" | "csv" | null>(null);
  const [ready, setReady] = useState(false);
  const [busy, setBusy] = useState(false);
  const { toast } = ctx;

  const load = useCallback(async () => {
    try {
      const [leadRows, templateRows, jobRows] = await Promise.all([
        api<Lead[]>("marketing/leads"),
        api<Template[]>("marketing/templates"),
        page === "email-outbox" ? api<Job[]>("marketing/jobs") : Promise.resolve([]),
      ]);
      setLeads(leadRows);
      setTemplates(templateRows);
      setJobs(jobRows);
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
  const rows = jobs.filter(({ status }) => sent ? status === "sent" : status !== "sent");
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
      {page === "email-outbox" && <div className="adm-chips" aria-label="Outbox status">
        <button className={`adm-chip${!sent ? " on" : ""}`} aria-pressed={!sent} onClick={() => setSent(false)}>Scheduled</button>
        <button className={`adm-chip${sent ? " on" : ""}`} aria-pressed={sent} onClick={() => setSent(true)}>Sent</button>
      </div>}
      {page === "email-leads" ? (
        <LeadSheet leads={leads} ready={ready} busy={busy} unsubscribe={(id) => void remove(`marketing/leads/${id}`)} />
      ) : <section className="adm-card">
        {!ready ? <div className="adm-skel" /> : rows.length ? (
          <ul className="adm-list">{rows.map((job) => (
            <li key={job.id}>
              <div><b>{job.subject}</b><span>{job.recipient} · {fmtDateTime(job.sent_at ?? job.due_at)} · {job.status === "sending" ? "Sending or awaiting confirmation" : job.status === "waiting" ? "Follow-up · waiting for first email" : job.status}</span>{job.error && <span>{job.error}</span>}</div>
              {(job.status === "scheduled" || job.status === "waiting") && <button className="adm-btn sm" disabled={busy} onClick={() => void remove(`marketing/jobs/${job.id}`)}>Cancel</button>}
            </li>
          ))}</ul>
        ) : <Empty icon="mail" title={sent ? "No sent marketing emails" : "No emails in the queue"} />}
      </section>}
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
          saved={async () => {
            await load();
            setEditor(null);
            if (editor === "compose") { setSent(false); ctx.go("email-outbox"); }
          }} />
      )}
    </div>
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

function MarketingEditor({ editor, ctx, leads, templates, close, saved }: {
  editor: "lead" | "compose" | "new-template" | Template;
  ctx: AppCtx;
  leads: Lead[];
  templates: Template[];
  close: () => void;
  saved: () => Promise<void>;
}) {
  const template = typeof editor === "object" ? editor : null;
  const [name, setName] = useState(template?.name ?? "");
  const [subject, setSubject] = useState(template?.subject ?? "");
  const [body, setBody] = useState(template?.body ?? "");
  const [busy, setBusy] = useState(false);
  const [selected, setSelected] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [brief, setBrief] = useState("");
  const [writing, setWriting] = useState(false);
  const [followUp, setFollowUp] = useState(false);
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
  const [account, setAccount] = useState(gmail[0]?.id ?? "");
  const activeLeads = leads.filter((lead) => !lead.unsubscribed_at);

  const submit = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    setBusy(true);
    setError("");
    try {
      if (editor === "lead") {
        await api("marketing/leads", { body: { email: form.get("email"), name, source: form.get("source"), consent: form.has("consent") } });
        ctx.toast("Email lead added");
      } else if (editor === "compose") {
        const time = String(form.get("dueAt") ?? "");
        const result = await api<{ count: number }>("marketing/jobs", { body: {
          leadIds: selected, accountId: account, subject, body, dueAt: time ? Date.parse(time + "+06:00") : undefined,
          followUp: followUp ? { days: Number(form.get("followDays")), body: form.get("followBody") } : undefined,
        } });
        ctx.toast(`${result.count} email${result.count === 1 ? "" : "s"} queued`);
      } else {
        await api(template ? `marketing/templates/${template.id}` : "marketing/templates", { body: { name, subject, body } });
        ctx.toast("Template saved");
      }
      await saved();
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  };
  const disabled = busy || writing || (editor === "compose" && (!account || !selected.length));
  return (
    <Modal title={editor === "lead" ? "Add an email lead" : editor === "compose" ? "Compose marketing email" : template ? "Edit template" : "New template"} onClose={close} wide>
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
            {editor === "compose" ? (
              <>
                <Field label="Send from Gmail">
                  <select required value={account} onChange={(e) => setAccount(e.target.value)}>
                    <option value="" disabled>Select a Gmail account</option>
                    {gmail.map((item) => <option key={item.id} value={item.id}>{item.config.email || item.label}</option>)}
                  </select>
                </Field>
                {!gmail.length && <button type="button" className="adm-btn self-start" onClick={() => { close(); ctx.openMarketingSettings(); }}>Connect Gmail</button>}
                <fieldset className="adm-marketing-recipients">
                  <legend>Recipients ({selected.length}/50)</legend>
                  {activeLeads.length ? activeLeads.map((lead) => (
                    <label className="adm-marketing-check" key={lead.id}>
                      <input type="checkbox" checked={selected.includes(lead.id)} disabled={selected.length >= 50 && !selected.includes(lead.id)}
                        onChange={(e) => setSelected((current) => e.target.checked ? [...current, lead.id] : current.filter((id) => id !== lead.id))} />
                      {lead.name ? `${lead.name} · ${lead.email}` : lead.email}
                    </label>
                  )) : <p className="adm-hint">Add opted-in contacts in Email Leads first.</p>}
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
                <Field label="Send time (Dhaka)" hint="Leave blank to queue for the next send cycle. Gmail’s daily limit applies."><input type="datetime-local" name="dueAt" /></Field>
              </>
            ) : <Field label="Template name"><input required maxLength={100} value={name} onChange={(e) => setName(e.target.value)} /></Field>}
            <Field label="Subject"><input required maxLength={200} value={subject} onChange={(e) => setSubject(e.target.value)} /></Field>
            <Field label="Message"><textarea required rows={7} maxLength={20000} value={body} onChange={(e) => setBody(e.target.value)} /></Field>
            {editor === "compose" && (
              <>
                <label className="adm-marketing-check"><input type="checkbox" checked={followUp}
                  onChange={(e) => setFollowUp(e.target.checked)} /> Send one follow-up if there’s no reply</label>
                {followUp && (
                  <>
                    <Field label="Days after first email"><input type="number" name="followDays" min={1} max={30} defaultValue={3} required /></Field>
                    <Field label="Follow-up message"><textarea name="followBody" rows={4} maxLength={20000} required /></Field>
                  </>
                )}
              </>
            )}
          </>
        )}
        {error && <p className="adm-error" role="alert">{error}</p>}
        <button className="adm-btn primary" disabled={disabled}>
          {busy ? "Saving…" : editor === "lead" ? "Save lead" : editor === "compose" ? "Queue email" : "Save template"}
        </button>
      </form>
    </Modal>
  );
}
