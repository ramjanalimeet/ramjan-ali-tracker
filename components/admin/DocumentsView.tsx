"use client";

import { useEffect, useRef, useState, type DragEvent, type FormEvent } from "react";
import { DOC_CATEGORIES, DOC_MAX_BYTES, type DocumentRecord } from "@/lib/vault";
import { api, Empty, Field, Icon, Modal } from "./ui";
import { ConfirmDelete } from "./ConfirmDelete";

const shortDate = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });
const fileUrl = (doc: DocumentRecord, download = false) => `/api/admin/vault/documents/${doc.id}/file?v=${doc.revision}${download ? "&download=1" : ""}`;
const isImage = (mime: string) => /^image\/(png|jpe?g|gif|webp|avif)$/.test(mime);
const isPdf = (mime: string) => mime === "application/pdf";
const extension = (name: string) => (name.includes(".") ? name.split(".").pop()!.slice(0, 4).toUpperCase() : "FILE");

export function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

export function DocumentsView() {
  const [rows, setRows] = useState<DocumentRecord[] | null>(null);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [open, setOpen] = useState<DocumentRecord | null>(null);
  const [uploading, setUploading] = useState<File | "pick" | null>(null);
  const [editing, setEditing] = useState<DocumentRecord | null>(null);
  const [deleting, setDeleting] = useState<DocumentRecord | null>(null);
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    let active = true;
    api<DocumentRecord[]>("vault/documents").then((list) => { if (active) { setRows(list); setError(""); } })
      .catch((e: Error) => { if (active) setError(e.message); });
    return () => { active = false; };
  }, [refresh]);

  const term = query.trim().toLowerCase();
  const visible = rows?.filter((doc) => (category === "All" || doc.category === category)
    && (!term || [doc.name, doc.fileName, doc.notes, doc.category].some((value) => value.toLowerCase().includes(term))));
  const used = DOC_CATEGORIES.filter((c) => rows?.some((doc) => doc.category === c));

  function saved(doc: DocumentRecord) {
    setRows((current) => [doc, ...(current ?? []).filter((item) => item.id !== doc.id)]);
    setUploading(null);
    setEditing(null);
    if (category !== "All" && doc.category !== category) setCategory("All");
  }

  function drop(event: DragEvent) {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file && rows) setUploading(file);
  }

  return (
    <div className={`adm-stack adm-project-page adm-vault${dragging ? " is-dragging" : ""}`}
      onDragOver={(e) => { e.preventDefault(); setDragging(true); }} onDragLeave={(e) => { if (e.currentTarget === e.target) setDragging(false); }} onDrop={drop}>
      <div className="adm-vault-bar">
        <div className="adm-chips" role="group" aria-label="Filter by category">
          {[...used, "All"].map((c) => <button type="button" key={c} className={`adm-chip${category === c ? " on" : ""}`} aria-pressed={category === c}
            onClick={() => setCategory(c)}>{c} <span className="adm-sponsor-stage-count">{c === "All" ? rows?.length ?? 0 : rows?.filter((d) => d.category === c).length}</span></button>)}
        </div>
        <label className="adm-project-search">
          <Icon name="search" size={16} />
          <input type="search" aria-label="Search documents" placeholder="Search documents" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <button type="button" className="adm-btn primary" disabled={!rows} onClick={() => setUploading("pick")}><Icon name="upload" size={15} />Upload document</button>
      </div>
      {error ? <div className="adm-card adm-project-empty">
        <p className="adm-error" role="alert">{error}</p>
        <button type="button" className="adm-btn sm" onClick={() => { setError(""); setRefresh((n) => n + 1); }}>Retry</button>
      </div> : !visible ? <div className="adm-doc-grid">{[0, 1, 2, 3].map((n) => <div key={n} className="adm-doc-card adm-skel" />)}</div>
        : visible.length ? <div className="adm-doc-grid">
          {visible.map((doc) => <button type="button" key={doc.id} className="adm-doc-card" onClick={() => setOpen(doc)}>
            <span className={`adm-doc-thumb${isPdf(doc.mime) ? " pdf" : ""}`}>
              {isImage(doc.mime) ? <img src={fileUrl(doc)} alt="" loading="lazy" />
                : <><Icon name="file" size={26} /><em>{extension(doc.fileName)}</em></>}
            </span>
            <span className="adm-doc-meta">
              <strong>{doc.name}</strong>
              <span>{doc.category} · {formatSize(doc.size)}</span>
            </span>
          </button>)}
        </div> : <div className="adm-card adm-doc-empty">
          <Empty icon="file" title={rows?.length ? "No matching documents" : "No documents yet"}>
            {!rows?.length && "Upload NID, passport, certificates, deeds or any file you want to keep safe. You can also drag a file here."}
          </Empty>
          {!rows?.length && <button type="button" className="adm-btn primary" onClick={() => setUploading("pick")}><Icon name="upload" size={15} />Upload your first document</button>}
        </div>}

      {open && !editing && !deleting && <Modal title={open.name} wide onClose={() => setOpen(null)} className="adm-doc-modal">
        <div className="adm-doc-view">
          <div className="adm-doc-preview">
            {isImage(open.mime) ? <img src={fileUrl(open)} alt={open.name} />
              : isPdf(open.mime) ? <iframe src={fileUrl(open)} title={open.name} />
              : <div className="adm-doc-thumb big"><Icon name="file" size={40} /><em>{extension(open.fileName)}</em><p>No preview for this file type</p></div>}
          </div>
          <div className="adm-stack">
            <dl className="adm-vault-details">
              <div><dt>Category</dt><dd><span>{open.category}</span></dd></div>
              <div><dt>File</dt><dd><span>{open.fileName}</span></dd></div>
              <div><dt>Size</dt><dd><span>{formatSize(open.size)}</span></dd></div>
              <div><dt>Updated</dt><dd><span>{shortDate.format(new Date(open.updatedAt))}</span></dd></div>
            </dl>
            {open.notes && <div className="adm-vault-notes"><b>Notes</b><p>{open.notes}</p></div>}
            <div className="adm-doc-actions">
              <a className="adm-btn primary" href={fileUrl(open, true)}><Icon name="download" size={15} />Download</a>
              {(isImage(open.mime) || isPdf(open.mime)) && <a className="adm-btn" href={fileUrl(open)} target="_blank" rel="noopener"><Icon name="share" size={15} />Open</a>}
              <button type="button" className="adm-btn" onClick={() => setEditing(open)}><Icon name="form" size={15} />Edit</button>
              <button type="button" className="adm-btn danger" onClick={() => setDeleting(open)}><Icon name="trash" size={15} />Delete</button>
            </div>
          </div>
        </div>
      </Modal>}
      {uploading && <UploadModal initial={uploading === "pick" ? undefined : uploading} save={(doc) => { saved(doc); setOpen(doc); }} close={() => setUploading(null)} />}
      {editing && <EditModal doc={editing} save={(doc) => { saved(doc); setOpen(doc); }} close={() => setEditing(null)} />}
      {deleting && <ConfirmDelete close={() => setDeleting(null)} onConfirm={async () => {
        await api(`vault/documents/${deleting.id}`, { method: "DELETE", body: { revision: deleting.revision } });
        setRows((current) => current?.filter((item) => item.id !== deleting.id) ?? null);
        setDeleting(null);
        setOpen(null);
      }}>This permanently removes <b>{deleting.name}</b> ({deleting.fileName}).</ConfirmDelete>}
    </div>
  );
}

function readChunk(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => reject(new Error("Couldn't read the file"));
    reader.readAsDataURL(blob);
  });
}

function UploadModal({ initial, save, close }: { initial?: File; save: (doc: DocumentRecord) => void; close: () => void }) {
  const [file, setFile] = useState<File | undefined>(initial);
  const [name, setName] = useState(initial ? initial.name.replace(/\.[^.]+$/, "") : "");
  const [progress, setProgress] = useState<number | null>(null);
  const [error, setError] = useState("");
  const input = useRef<HTMLInputElement>(null);

  function choose(next?: File) {
    if (!next) return;
    setError(next.size > DOC_MAX_BYTES ? `Files can be up to ${DOC_MAX_BYTES / 1_000_000} MB` : "");
    setFile(next);
    if (!name) setName(next.name.replace(/\.[^.]+$/, ""));
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!file || progress !== null) return;
    if (file.size > DOC_MAX_BYTES) return setError(`Files can be up to ${DOC_MAX_BYTES / 1_000_000} MB`);
    const fields = new FormData(event.currentTarget);
    setError("");
    setProgress(0);
    try {
      const { id, chunkSize } = await api<{ id: string; chunkSize: number }>("vault/documents", {
        body: { name, category: String(fields.get("category")), notes: String(fields.get("notes") ?? ""),
          fileName: file.name, mime: file.type || "application/octet-stream", size: file.size },
      });
      const count = Math.ceil(file.size / chunkSize);
      for (let index = 0; index < count; index++) {
        const data = await readChunk(file.slice(index * chunkSize, (index + 1) * chunkSize));
        await api(`vault/documents/${id}/chunk`, { body: { index, data } });
        setProgress((index + 1) / count);
      }
      save(await api<DocumentRecord>(`vault/documents/${id}/complete`, { body: {} }));
    } catch (e) {
      setError((e as Error).message);
      setProgress(null);
    }
  }

  return <Modal title="Upload document" onClose={() => progress === null && close()}>
    <form className="adm-stack" onSubmit={submit}>
      <button type="button" className={`adm-drop${file ? " has-file" : ""}`} onClick={() => input.current?.click()}
        onDragOver={(e) => e.preventDefault()} onDrop={(e) => { e.preventDefault(); e.stopPropagation(); choose(e.dataTransfer.files?.[0]); }}>
        <Icon name={file ? "file" : "upload"} size={22} />
        {file ? <span><b>{file.name}</b><small>{formatSize(file.size)} · click to change</small></span>
          : <span><b>Choose a file or drop it here</b><small>PDF, images, Word, Excel… up to {DOC_MAX_BYTES / 1_000_000} MB</small></span>}
      </button>
      <input ref={input} type="file" hidden onChange={(e) => choose(e.target.files?.[0])} />
      <div className="adm-loan-form-row">
        <Field label="Document name"><input value={name} onChange={(e) => setName(e.target.value)} maxLength={160} required placeholder="e.g. National ID card" /></Field>
        <Field label="Category">
          <select name="category" defaultValue={DOC_CATEGORIES[0]}>{DOC_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        </Field>
      </div>
      <Field label="Notes"><textarea name="notes" rows={2} maxLength={12000} placeholder="Expiry date, document number, where the original is kept…" /></Field>
      {progress !== null && <div className="adm-upload-progress" role="progressbar" aria-valuenow={Math.round(progress * 100)} aria-valuemin={0} aria-valuemax={100}>
        <i style={{ width: `${Math.max(4, progress * 100)}%` }} /><span>Uploading… {Math.round(progress * 100)}%</span>
      </div>}
      {error && <p className="adm-error" role="alert">{error}</p>}
      <button type="submit" className="adm-btn primary self-start" disabled={!file || progress !== null}>
        <Icon name="upload" size={15} />{progress !== null ? "Uploading…" : "Upload"}
      </button>
    </form>
  </Modal>;
}

function EditModal({ doc, save, close }: { doc: DocumentRecord; save: (doc: DocumentRecord) => void; close: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      save(await api<DocumentRecord>(`vault/documents/${doc.id}`, {
        body: { name: String(fields.get("name")), category: String(fields.get("category")), notes: String(fields.get("notes") ?? ""), revision: doc.revision },
      }));
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return <Modal title={`Edit ${doc.name}`} onClose={close}>
    <form className="adm-stack" onSubmit={submit}>
      <div className="adm-loan-form-row">
        <Field label="Document name"><input name="name" defaultValue={doc.name} maxLength={160} required /></Field>
        <Field label="Category">
          <select name="category" defaultValue={doc.category}>{DOC_CATEGORIES.map((c) => <option key={c}>{c}</option>)}</select>
        </Field>
      </div>
      <Field label="Notes"><textarea name="notes" rows={3} maxLength={12000} defaultValue={doc.notes} /></Field>
      {error && <p className="adm-error" role="alert">{error}</p>}
      <button type="submit" className="adm-btn primary self-start" disabled={busy}>{busy ? "Saving…" : "Save"}</button>
    </form>
  </Modal>;
}
