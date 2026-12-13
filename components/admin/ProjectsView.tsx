"use client";

import { useEffect, useRef, useState, type FormEvent } from "react";
import Markdown from "react-markdown";
import remarkGfm from "remark-gfm";
import { dhakaDay, FIELD_TYPES, type FieldType, PROJECT_STATUSES, PROJECT_TYPES, type Project, type ProjectInput, type ProjectPayment, type ProjectStatus, type ProjectType } from "@/lib/projects";
import { api, Empty, Field, Icon, Modal } from "./ui";

const currency = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD" });
const dueDateFormat = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium", timeZone: "UTC" });
const money = (cents: number) => currency.format(cents / 100);

const blankProject: ProjectInput = {
  title: "", client: "", status: "Pending", startDate: "", dueDate: "", projectType: "One-time",
  valueCents: 0, notes: "", fields: [],
};

export function ProjectsView({ initial }: { initial?: Promise<Project[]> }) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [filter, setFilter] = useState<"All" | ProjectStatus>("Active");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Project | "new" | null>(null);
  const [loadError, setLoadError] = useState("");
  const [loading, setLoading] = useState(true);
  const [refresh, setRefresh] = useState(0);

  useEffect(() => {
    let active = true;
    ((refresh === 0 ? initial : undefined) ?? api<Project[]>("projects")).then((items) => {
      if (active) {
        setProjects(items);
        setLoading(false);
      }
    }).catch((error: Error) => {
      if (active) {
        setLoadError(error.message);
        setLoading(false);
      }
    });
    return () => { active = false; };
  }, [initial, refresh]);

  const term = query.trim().toLowerCase();
  const visible = projects.filter((project) => (filter === "All" || project.status === filter) &&
    (!term || [project.title, project.client, ...project.fields.map((field) => field.value)]
      .some((value) => value.toLowerCase().includes(term))))
    .sort((a, b) => {
      if (!a.startDate) return b.startDate ? 1 : 0;
      if (!b.startDate) return -1;
      return b.startDate.localeCompare(a.startDate);
    });
  const active = projects.filter((project) => project.status === "Active");
  const pending = projects.filter((project) => project.status === "Pending");
  const opportunity = pending.reduce((total, project) => total + project.valueCents, 0);
  const received = projects.reduce((total, project) => total + project.receivedCents, 0);
  const stats = [
    { label: "Active", value: active.length, icon: "sparkle", tone: "green" },
    { label: "Pending", value: pending.length, icon: "clock", tone: "amber" },
    { label: "Total Projects", value: projects.length, icon: "folder", tone: "neutral" },
    { label: "Pending Opportunity", value: money(opportunity), icon: "clock", tone: "amber", hint: "Pending project values" },
    { label: "Earnings received", value: money(received), icon: "form", tone: "green" },
  ];

  function saved(project: Project) {
    setProjects((current) => [project, ...current.filter((item) => item.id !== project.id)]);
    setEditing(null);
    setQuery("");
    if (filter !== "All" && filter !== project.status) setFilter("All");
  }

  return (
    <div className="adm-stack adm-project-page">
      <header className="adm-head">
        <h1>Projects</h1>
        <button type="button" className="adm-btn primary" onClick={() => setEditing("new")} disabled={loading || Boolean(loadError)}>New project</button>
      </header>

      {loadError ? <section className="adm-card adm-stack">
        <p className="adm-error" role="alert">{loadError}</p>
        <button type="button" className="adm-btn self-start" onClick={() => {
          setLoading(true);
          setLoadError("");
          setRefresh((current) => current + 1);
        }}>Try again</button>
      </section> : <>
        <div className="adm-project-summary adm-compact-stats" aria-label="Project summary">
          {stats.map(({ label, value, icon, tone, hint }) => (
            <div className="adm-project-stat" key={label}>
              <span className={`adm-project-stat-icon tone-${tone}`}><Icon name={icon} size={17} /></span>
              <span>{label}</span>
              <strong>{loading ? "—" : value}</strong>
              {hint && <small>{hint}</small>}
            </div>
          ))}
        </div>

        <section className="adm-card flush adm-project-list" aria-label="Client projects">
          <div className="adm-project-tools">
            <div className="adm-chips" role="group" aria-label="Filter projects by status">
              {([...PROJECT_STATUSES, "All"] as const).map((status) => (
                <button type="button" className={`adm-chip${filter === status ? " on" : ""}`} key={status}
                  aria-pressed={filter === status} onClick={() => setFilter(status)}>{status}</button>
              ))}
            </div>
            <label className="adm-project-search">
              <Icon name="search" size={16} />
              <input type="search" placeholder="Search projects" aria-label="Search projects" value={query}
                onChange={(event) => setQuery(event.target.value)} />
            </label>
          </div>
          {loading ? <div className="adm-project-empty"><div className="adm-skel" role="status" aria-label="Loading projects" /></div>
            : visible.length ? (
              <div className="adm-project-table adm-stack-table" role="region" aria-label="Projects table" tabIndex={0}>
                <table>
                  <thead><tr>
                    <th scope="col">Project</th><th scope="col">Client</th><th scope="col">Status</th>
                    <th scope="col">Type</th><th scope="col">Start date</th><th scope="col">End date</th><th scope="col">Monthly Recurring</th><th scope="col">Received</th>
                  </tr></thead>
                  <tbody>
                    {visible.map((project) => <tr key={project.id} onClick={() => setEditing(project)}>
                      <th scope="row"><button type="button" onClick={(event) => {
                        event.stopPropagation();
                        setEditing(project);
                      }}><Icon name="form" size={16} /><span>{project.title}</span></button></th>
                      <td data-label="Client">{project.client || "—"}</td>
                      <td data-label="Status"><span className={`adm-project-status status-${project.status.toLowerCase()}`}>{project.status}</span></td>
                      <td data-label="Type">{project.projectType}</td>
                      <td data-label="Start date">{project.startDate ? dueDateFormat.format(new Date(project.startDate)) : "—"}</td>
                      <td data-label="End date">{project.dueDate ? dueDateFormat.format(new Date(project.dueDate)) : "—"}</td>
                      <td data-label="Monthly recurring">{money(project.valueCents)}</td><td data-label="Received">{money(project.receivedCents)}</td>
                    </tr>)}
                  </tbody>
                </table>
              </div>
            ) : (
              <div className="adm-project-empty">
                <Empty icon={projects.length ? "search" : "folder"} title={projects.length ? "No matching projects" : "No projects yet"}>
                  {projects.length ? "Try another search or status." : "Create a project to track client work and payments."}
                </Empty>
              </div>
            )}
        </section>
      </>}

      {editing && <ProjectEditor project={editing === "new" ? undefined : editing}
        close={() => setEditing(null)} saved={saved} removed={(id) => {
          setProjects((current) => current.filter((item) => item.id !== id));
          setEditing(null);
        }} paymentRecorded={(id, receivedCents) =>
          setProjects((current) => current.map((item) => item.id === id ? { ...item, receivedCents } : item))} />}
    </div>
  );
}

function ProjectEditor({ project, close, saved, removed, paymentRecorded }: {
  project?: Project;
  close: () => void;
  saved: (project: Project) => void;
  removed: (id: string) => void;
  paymentRecorded: (id: string, receivedCents: number) => void;
}) {
  const [entry, setEntry] = useState<ProjectInput>(project ?? blankProject);
  const [confirmRemove, setConfirmRemove] = useState(false);
  const [preview, setPreview] = useState(false);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  function update<K extends keyof ProjectInput>(key: K, value: ProjectInput[K]) {
    setEntry((current) => ({ ...current, [key]: value }));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const form = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      const updated = await api<Project>(project ? `projects/${project.id}` : "projects", {
        body: {
          ...entry, revision: project?.revision,
          valueCents: Math.round(Number(form.get("value")) * 100),
        },
      });
      saved(updated);
    } catch (error) {
      setError((error as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <>
      <Modal title={project ? "Project details" : "New project"} className="adm-project-panel" onClose={close}
        footer={<div className="adm-project-footer-actions">
          {project && <button type="button" className="adm-btn danger" disabled={busy} onClick={() => setConfirmRemove(true)}>Remove project</button>}
          <button type="submit" form="admin-project-form" className="adm-btn primary" disabled={busy}>
            {busy ? "Saving…" : project ? "Save changes" : "Create project"}
          </button>
        </div>}>
        <div className="adm-stack lg">
          <form id="admin-project-form" className="adm-stack lg" onSubmit={submit}>
            <Field label="Project name">
              <input className="adm-project-title" placeholder="Untitled project" required maxLength={160} value={entry.title}
                onChange={(event) => update("title", event.target.value)} />
            </Field>
            <div className="adm-project-properties">
              <Field label="Status"><select aria-label="Status" value={entry.status} onChange={(event) => update("status", event.target.value as ProjectStatus)}>
                {PROJECT_STATUSES.map((status) => <option key={status}>{status}</option>)}
              </select></Field>
              <Field label="Project type"><select aria-label="Project type" value={entry.projectType}
                onChange={(event) => update("projectType", event.target.value as ProjectType)}>
                {PROJECT_TYPES.map((type) => <option key={type}>{type}</option>)}
              </select></Field>
              <Field label="Start date"><input type="date" value={entry.startDate} onChange={(event) => update("startDate", event.target.value)} /></Field>
              <Field label="End date"><input type="date" min={entry.startDate || undefined} value={entry.dueDate} onChange={(event) => update("dueDate", event.target.value)} /></Field>
              <Field label={entry.projectType === "Monthly" ? "Monthly rate (USD)" : "Project value (USD)"}><input name="value" type="number" min={0} max={1000000000} step="0.01" defaultValue={entry.valueCents / 100} /></Field>
            </div>

            <section className="adm-project-editor-section" aria-labelledby="project-client-title">
              <h3 id="project-client-title">Client details</h3>
              <div className="adm-project-properties">
                <Field label="Client name"><input maxLength={160} value={entry.client} onChange={(e) => update("client", e.target.value)} /></Field>
                <Field label="Email"><input type="email" maxLength={500} value={entry.clientEmail ?? ""} onChange={(e) => update("clientEmail", e.target.value)} /></Field>
                <Field label="Phone"><input type="tel" maxLength={500} value={entry.clientPhone ?? ""} onChange={(e) => update("clientPhone", e.target.value)} /></Field>
                <Field label="Website"><input type="url" placeholder="https://" maxLength={500} value={entry.clientWebsite ?? ""} onChange={(e) => update("clientWebsite", e.target.value)} /></Field>
              </div>
            </section>
            <details className="adm-project-access">
              <summary>Login details</summary>
              <div className="adm-project-properties">
                <Field label="Login page"><input type="url" placeholder="https://" maxLength={500} value={entry.loginUrl ?? ""} onChange={(e) => update("loginUrl", e.target.value)} /></Field>
                <Field label="Username or email"><input autoComplete="off" maxLength={500} value={entry.loginUsername ?? ""} onChange={(e) => update("loginUsername", e.target.value)} /></Field>
                <Field label="Password manager reference"><input placeholder="Vault or item name" maxLength={500} value={entry.loginReference ?? ""} onChange={(e) => update("loginReference", e.target.value)} /></Field>
              </div>
            </details>
          </form>
          {project && <ProjectPayments projectId={project.id} projectType={entry.projectType} recorded={(total) => paymentRecorded(project.id, total)} />}

            <section className="adm-project-editor-section" aria-labelledby="project-fields-title">
              <div className="adm-project-toolbar">
                <h3 id="project-fields-title">Custom fields</h3>
                <button type="button" className="adm-btn sm" disabled={entry.fields.length >= 20}
                  onClick={() => update("fields", [...entry.fields, { name: "", value: "", type: "Text" }])}>Add field</button>
              </div>
              {entry.fields.map((field, index) => (
                <div className="adm-project-field" key={index}>
                  <input form="admin-project-form" aria-label={`Field ${index + 1} name`} placeholder="Field name" required maxLength={80} value={field.name}
                    onChange={(event) => update("fields", entry.fields.map((item, pos) => pos === index ? { ...item, name: event.target.value } : item))} />
                  <select aria-label={`Field ${index + 1} type`} value={field.type ?? "Text"}
                    onChange={(event) => update("fields", entry.fields.map((item, pos) => pos === index
                      ? { ...item, type: event.target.value as FieldType, value: "" } : item))}>
                    {FIELD_TYPES.map((type) => <option key={type}>{type}</option>)}
                  </select>
                  <input form="admin-project-form" aria-label={`Field ${index + 1} value`} placeholder="Value" maxLength={500}
                    type={{ Text: "text", Date: "date", Number: "number", Link: "url" }[field.type ?? "Text"]}
                    step={field.type === "Number" ? "any" : undefined} value={field.value}
                    onChange={(event) => update("fields", entry.fields.map((item, pos) => pos === index ? { ...item, value: event.target.value } : item))} />
                  <button type="button" className="adm-icon-btn" aria-label={`Remove field ${index + 1}`}
                    onClick={() => update("fields", entry.fields.filter((_, pos) => pos !== index))}><Icon name="x" size={16} /></button>
                </div>
              ))}
            </section>

            <section className="adm-project-editor-section" aria-labelledby="project-notes-title">
              <div className="adm-project-toolbar">
                <h3 id="project-notes-title">Project notes</h3>
                <button type="button" className="adm-btn sm" aria-pressed={preview} onClick={() => setPreview(!preview)}>
                  {preview ? "Edit notes" : "Preview notes"}
                </button>
              </div>
              {preview ? <div className="adm-project-notes">
                {entry.notes.trim() ? <Markdown remarkPlugins={[remarkGfm]} disallowedElements={["img"]} skipHtml>{entry.notes}</Markdown> : <p>No notes yet.</p>}
              </div> : <textarea aria-label="Project notes" rows={8} maxLength={30000} value={entry.notes}
                placeholder={"Write a brief, meeting notes or a checklist…\n# Heading\n- [ ] Next task"}
                onChange={(event) => update("notes", event.target.value)} />}
            </section>
            {error && <p className="adm-error" role="alert">{error}</p>}
        </div>
      </Modal>
      {project && confirmRemove && <RemoveProject project={project} removed={removed} close={() => setConfirmRemove(false)} />}
    </>
  );
}

function RemoveProject({ project, removed, close }: { project: Project; removed: (id: string) => void; close: () => void }) {
  const [title, setTitle] = useState("");
  const [busy, setBusy] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");

  async function remove(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (title !== project.title || busy) return;
    setBusy(true);
    setError("");
    try {
      await api(`projects/${project.id}/remove`, {
        body: { title, confirmation: "CONFIRM", revision: project.revision },
      });
      removed(project.id);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <Modal title="Confirm project removal" onClose={close}>
      <form className="adm-stack" onSubmit={remove}>
        <p>Remove this project from Projects. Its payments will stay in Earnings.</p>
        <div className="adm-project-toolbar adm-project-remove-name">
          <strong>{project.title}</strong>
          <button type="button" className="adm-btn sm" onClick={async () => {
            try {
              await navigator.clipboard.writeText(project.title);
              setCopied(true);
            } catch { setError("Select and copy the project name above."); }
          }}>{copied ? "Copied" : "Copy name"}</button>
        </div>
        <Field label="Paste or type the project name"><input value={title} onChange={(e) => setTitle(e.target.value)}
          autoComplete="off" required /></Field>
        {error && <p className="adm-error" role="alert">{error}</p>}
        <div className="adm-project-tools-inline">
          <button className="adm-btn" type="button" onClick={close} disabled={busy}>Cancel</button>
          <button type="submit" className="adm-btn danger" disabled={title !== project.title || busy}>
            {busy ? "Removing…" : "Confirm removal"}
          </button>
        </div>
      </form>
    </Modal>
  );
}

type PaymentHistory = { payments: ProjectPayment[]; receivedCents: number };

function ProjectPayments({ projectId, projectType, recorded }: { projectId: string; projectType: ProjectType; recorded: (cents: number) => void }) {
  const [history, setHistory] = useState<PaymentHistory | null>(null);
  const [editor, setEditor] = useState<ProjectPayment | "new" | null>(null);
  const editing = editor && editor !== "new" ? editor : null;
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const request = useRef<{ id: string; key: string } | null>(null);

  useEffect(() => {
    let active = true;
    api<PaymentHistory>(`projects/${projectId}/payments`).then((data) => {
      if (active) setHistory(data);
    }).catch((e: Error) => { if (active) setError(e.message); });
    return () => { active = false; };
  }, [projectId]);

  async function savePayment(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !editor) return;
    const form = new FormData(event.currentTarget);
    const payment = {
      amountCents: Math.round(Number(form.get("amount")) * 100),
      paidOn: String(form.get("paidOn")),
      note: String(form.get("note")).trim(),
      projectType: form.get("projectType"),
    };
    const key = JSON.stringify(payment);
    if (request.current?.key !== key) request.current = { id: crypto.randomUUID(), key };
    setBusy(true);
    setError("");
    try {
      const data = await api<PaymentHistory>(`projects/${projectId}/payments`, {
        method: editing ? "PATCH" : "POST",
        body: { ...payment, id: editing?.id ?? request.current.id },
      });
      setHistory(data);
      recorded(data.receivedCents);
      request.current = null;
      setEditor(null);
    } catch (e) {
      setError((e as Error).message);
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="adm-project-editor-section adm-project-payments" aria-labelledby="project-payments-title">
      <div className="adm-project-toolbar">
        <h3 id="project-payments-title">Payments</h3>
        <button type="button" className="adm-btn sm" onClick={() => { setEditor("new"); setError(""); }} disabled={Boolean(editor) || (!history && !error)}>Add payment</button>
      </div>
      {editor && (
        <form key={editing?.id ?? "new"} className="adm-card adm-stack" onSubmit={savePayment}>
          {editing && <strong>Edit payment</strong>}
          <div className="adm-project-properties">
            <Field label="Amount (USD)"><input name="amount" defaultValue={editing ? editing.amountCents / 100 : undefined} type="number" min=".01" max={1000000000} step=".01" required /></Field>
            <Field label="Date received"><input name="paidOn" type="date" defaultValue={editing?.paidOn ?? dhakaDay()} max={dhakaDay()} required /></Field>
          </div>
          <Field label="Payment type"><select aria-label="Payment type" name="projectType" defaultValue={editing?.projectType ?? projectType}>
            {PROJECT_TYPES.map((type) => <option key={type}>{type}</option>)}
          </select></Field>
          <Field label="Payment note"><input name="note" defaultValue={editing?.note ?? ""} placeholder="e.g. December retainer" maxLength={500} /></Field>
          <div className="adm-project-tools-inline">
            <button type="button" className="adm-btn" disabled={busy} onClick={() => { setEditor(null); setError(""); }}>Cancel</button>
            <button type="submit" className="adm-btn primary" disabled={busy}>{busy ? "Saving…" : editing ? "Save payment" : "Record payment"}</button>
          </div>
        </form>
      )}
      {error && <p className="adm-error" role="alert">{error}</p>}
      {history ? (
        <div className="adm-project-table adm-payments-table">
          <table aria-label="Project payment history">
            <thead><tr><th scope="col">Date received</th><th scope="col">Type</th><th scope="col">Note</th><th scope="col">Amount</th><th scope="col">Actions</th></tr></thead>
            <tbody>{history.payments.length ? history.payments.map((payment) => <tr key={payment.id} className={payment.paidOn ? "adm-payment-editable" : undefined}
              onClick={() => { if (payment.paidOn && !editor) { setEditor(payment); setError(""); } }}>
              <td>{payment.paidOn ? dueDateFormat.format(new Date(payment.paidOn)) : "Undated"}</td>
              <td>{payment.projectType ?? projectType}</td><td>{payment.note || "—"}</td>
              <td>{money(payment.amountCents)}</td>
              <td>{payment.paidOn && <button type="button" className="adm-btn sm" disabled={Boolean(editor)} onClick={(event) => {
                event.stopPropagation();
                setEditor(payment);
                setError("");
              }}>Edit</button>}</td>
            </tr>) : <tr><td colSpan={5}>No payments recorded yet.</td></tr>}</tbody>
            <tfoot><tr><th colSpan={3} scope="row">Total received</th><td>{money(history.receivedCents)}</td><td /></tr></tfoot>
          </table>
        </div>
      ) : !error && <p role="status">Loading payments…</p>}
    </section>
  );
}
