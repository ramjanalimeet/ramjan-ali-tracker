"use client";

import { useEffect, useRef, useState, type DragEvent, type FormEvent } from "react";
import { DOC_CATEGORIES, DOC_MAX_BYTES, FOLDER_COLORS, type DocumentRecord, type FolderRecord } from "@/lib/vault";
import { api, Empty, Field, Icon, Modal } from "./ui";
import { ConfirmDelete } from "./ConfirmDelete";
import { RowMenu } from "./LoansView";

const shortDate = new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" });
const fileUrl = (doc: DocumentRecord, download = false) => `/api/admin/vault/documents/${doc.id}/file?v=${doc.revision}${download ? "&download=1" : ""}`;
const isImage = (mime: string) => /^image\/(png|jpe?g|gif|webp|avif)$/.test(mime);
const isPdf = (mime: string) => mime === "application/pdf";
const extension = (name: string) => (name.includes(".") ? name.split(".").pop()!.slice(0, 4).toUpperCase() : "FILE");
const DOC_DRAG = "application/x-vault-document";

export function formatSize(bytes: number) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / 1024 / 1024).toFixed(1)} MB`;
}

/** Folder ids from the top level down to `id`. */
function pathTo(folders: FolderRecord[], id: string) {
  const byId = new Map(folders.map((f) => [f.id, f]));
  const path: FolderRecord[] = [];
  for (let at = byId.get(id); at && path.length < 50; at = byId.get(at.parentId)) path.unshift(at);
  return path;
}

/** Folders as an indented list, for <select>s. */
function folderOptions(folders: FolderRecord[], skip?: string) {
  const out: { id: string; label: string }[] = [{ id: "", label: "All documents (top level)" }];
  const walk = (parentId: string, depth: number) => {
    for (const f of folders.filter((x) => x.parentId === parentId && x.id !== skip).sort((a, b) => a.name.localeCompare(b.name))) {
      out.push({ id: f.id, label: `${" ".repeat(depth)}${depth ? "└ " : ""}${f.name}` });
      walk(f.id, depth + 1);
    }
  };
  walk("", 0);
  return out;
}

function FolderGlyph({ color, size = 34 }: { color: string; size?: number }) {
  return <svg width={size} height={size} viewBox="0 0 24 24" aria-hidden="true">
    <path d="M3 6.5A2.5 2.5 0 0 1 5.5 4h3.6a2 2 0 0 1 1.5.7L12 6.3h6.5A2.5 2.5 0 0 1 21 8.8v8.7a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z" fill={color} opacity=".28" />
    <path d="M3 9.2A2.2 2.2 0 0 1 5.2 7h13.6A2.2 2.2 0 0 1 21 9.2v8.3a2.5 2.5 0 0 1-2.5 2.5h-13A2.5 2.5 0 0 1 3 17.5z" fill={color} />
  </svg>;
}

type FolderEdit = { folder?: FolderRecord; parentId: string };

export function DocumentsView() {
  const [docs, setDocs] = useState<DocumentRecord[] | null>(null);
  const [folders, setFolders] = useState<FolderRecord[] | null>(null);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [query, setQuery] = useState("");
  const [category, setCategory] = useState("All");
  const [here, setHere] = useState("");
  const [open, setOpen] = useState<DocumentRecord | null>(null);
  const [uploading, setUploading] = useState<File | "pick" | null>(null);
  const [editing, setEditing] = useState<DocumentRecord | null>(null);
  const [deleting, setDeleting] = useState<DocumentRecord | null>(null);
  const [folderEdit, setFolderEdit] = useState<FolderEdit | null>(null);
  const [folderDelete, setFolderDelete] = useState<FolderRecord | null>(null);
  const [dragging, setDragging] = useState(false);
  const [dropTarget, setDropTarget] = useState<string | null>(null);
  const [moveError, setMoveError] = useState("");

  useEffect(() => {
    let active = true;
    Promise.all([api<DocumentRecord[]>("vault/documents"), api<FolderRecord[]>("vault/folders")]).then(([list, dirs]) => {
      if (active) { setDocs(list); setFolders(dirs); setError(""); }
    }).catch((e: Error) => { if (active) setError(e.message); });
    return () => { active = false; };
  }, [refresh]);

  const ready = docs && folders;
  const allFolders = folders ?? [];
  // If the folder we were in disappears (deleted elsewhere), fall back to the top level.
  const current = here && allFolders.some((f) => f.id === here) ? here : "";
  const path = pathTo(allFolders, current);
  const term = query.trim().toLowerCase();
  const searching = !!term;

  const childFolders = allFolders.filter((f) => searching ? f.name.toLowerCase().includes(term) : f.parentId === current)
    .sort((a, b) => a.name.localeCompare(b.name));
  const inScope = docs?.filter((doc) => searching
    ? [doc.name, doc.fileName, doc.notes, doc.category].some((value) => value.toLowerCase().includes(term))
    : doc.folderId === current || (doc.folderId && !allFolders.some((f) => f.id === doc.folderId) && current === ""));
  const visible = inScope?.filter((doc) => category === "All" || doc.category === category);
  const used = DOC_CATEGORIES.filter((c) => inScope?.some((doc) => doc.category === c));

  const counts = (id: string) => {
    const files = docs?.filter((d) => d.folderId === id).length ?? 0;
    const subs = allFolders.filter((f) => f.parentId === id).length;
    return [files && `${files} ${files === 1 ? "file" : "files"}`, subs && `${subs} ${subs === 1 ? "folder" : "folders"}`].filter(Boolean).join(" · ") || "Empty";
  };
  const folderName = (id: string) => allFolders.find((f) => f.id === id)?.name ?? "All documents";

  function go(id: string) {
    setHere(id);
    setQuery("");
    setCategory("All");
  }

  function savedDoc(doc: DocumentRecord) {
    setDocs((list) => [doc, ...(list ?? []).filter((item) => item.id !== doc.id)]);
    setUploading(null);
    setEditing(null);
    if (category !== "All" && doc.category !== category) setCategory("All");
  }

  function savedFolder(folder: FolderRecord) {
    setFolders((list) => [folder, ...(list ?? []).filter((item) => item.id !== folder.id)]);
    setFolderEdit(null);
  }

  async function moveDoc(docId: string, folderId: string) {
    const doc = docs?.find((d) => d.id === docId);
    if (!doc || doc.folderId === folderId) return;
    setMoveError("");
    try {
      savedDoc(await api<DocumentRecord>(`vault/documents/${doc.id}`, {
        body: { name: doc.name, category: doc.category, notes: doc.notes, folderId, revision: doc.revision },
      }));
    } catch (e) { setMoveError((e as Error).message); }
  }

  // Drop targets: folder tiles and breadcrumb links accept dragged document cards.
  const target = (folderId: string) => ({
    onDragOver: (e: DragEvent) => { if (e.dataTransfer.types.includes(DOC_DRAG)) { e.preventDefault(); e.stopPropagation(); setDropTarget(folderId); } },
    onDragLeave: () => setDropTarget((t) => (t === folderId ? null : t)),
    onDrop: (e: DragEvent) => {
      const id = e.dataTransfer.getData(DOC_DRAG);
      if (!id) return;
      e.preventDefault();
      e.stopPropagation();
      setDropTarget(null);
      void moveDoc(id, folderId);
    },
  });

  function pageDrop(event: DragEvent) {
    event.preventDefault();
    setDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file && ready) setUploading(file);
  }

  return (
    <div className={`adm-stack adm-project-page adm-vault${dragging ? " is-dragging" : ""}`}
      onDragOver={(e) => { if (e.dataTransfer.types.includes("Files")) { e.preventDefault(); setDragging(true); } }}
      onDragLeave={(e) => { if (e.currentTarget === e.target) setDragging(false); }} onDrop={pageDrop}>
      <div className="adm-vault-bar">
        <nav className="adm-doc-crumbs" aria-label="Folder path">
          {searching ? <span className="adm-doc-crumb current">Search results</span> : <>
            <button type="button" className={`adm-doc-crumb${!current ? " current" : ""}${dropTarget === "" ? " drop" : ""}`}
              onClick={() => go("")} {...target("")}><Icon name="home" size={14} />All documents</button>
            {path.map((f, i) => <span key={f.id} className="adm-doc-crumb-wrap">
              <Icon name="right" size={13} />
              <button type="button" className={`adm-doc-crumb${i === path.length - 1 ? " current" : ""}${dropTarget === f.id ? " drop" : ""}`}
                onClick={() => go(f.id)} {...target(f.id)}>{f.name}</button>
            </span>)}
          </>}
        </nav>
        <label className="adm-project-search">
          <Icon name="search" size={16} />
          <input type="search" aria-label="Search all documents" placeholder="Search all documents" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <button type="button" className="adm-btn" disabled={!ready} onClick={() => setFolderEdit({ parentId: current })}><Icon name="folder" size={15} />New folder</button>
        <button type="button" className="adm-btn primary" disabled={!ready} onClick={() => setUploading("pick")}><Icon name="upload" size={15} />Upload</button>
      </div>
      {moveError && <p className="adm-error" role="alert">{moveError}</p>}

      {error ? <div className="adm-card adm-project-empty">
        <p className="adm-error" role="alert">{error}</p>
        <button type="button" className="adm-btn sm" onClick={() => { setError(""); setRefresh((n) => n + 1); }}>Retry</button>
      </div> : !ready || !visible ? <div className="adm-doc-grid">{[0, 1, 2, 3].map((n) => <div key={n} className="adm-doc-card adm-skel" />)}</div> : <>
        {childFolders.length > 0 && <section aria-label="Folders">
          <h3 className="adm-doc-section">Folders</h3>
          <div className="adm-folder-grid">
            {childFolders.map((folder) => <div key={folder.id} className={`adm-folder${dropTarget === folder.id ? " drop" : ""}`} {...target(folder.id)}>
              <button type="button" className="adm-folder-open" onClick={() => go(folder.id)} aria-label={`Open ${folder.name}`}>
                <FolderGlyph color={folder.color} />
                <span><strong>{folder.name}</strong><small>{searching ? `in ${folderName(folder.parentId)}` : counts(folder.id)}</small></span>
              </button>
              <RowMenu label={folder.name} items={[
                { label: "Rename or recolour", icon: "form", run: () => setFolderEdit({ folder, parentId: folder.parentId }) },
                { label: "Delete folder", icon: "trash", danger: true, run: () => setFolderDelete(folder) },
              ]} />
            </div>)}
          </div>
        </section>}

        {(used.length > 1 || category !== "All") && <div className="adm-chips" role="group" aria-label="Filter by category">
          {[...used, "All"].map((c) => <button type="button" key={c} className={`adm-chip${category === c ? " on" : ""}`} aria-pressed={category === c}
            onClick={() => setCategory(c)}>{c} <span className="adm-sponsor-stage-count">{c === "All" ? inScope?.length ?? 0 : inScope?.filter((d) => d.category === c).length}</span></button>)}
        </div>}

        {visible.length ? <section aria-label="Files">
          {childFolders.length > 0 && <h3 className="adm-doc-section">Files</h3>}
          <div className="adm-doc-grid">
            {visible.map((doc) => <button type="button" key={doc.id} className="adm-doc-card" onClick={() => setOpen(doc)} draggable
              onDragStart={(e) => { e.dataTransfer.setData(DOC_DRAG, doc.id); e.dataTransfer.effectAllowed = "move"; }}
              onDragEnd={() => setDropTarget(null)}>
              <span className={`adm-doc-thumb${isPdf(doc.mime) ? " pdf" : ""}`}>
                {isImage(doc.mime) ? <img src={fileUrl(doc)} alt="" loading="lazy" draggable={false} />
                  : <><Icon name="file" size={26} /><em>{extension(doc.fileName)}</em></>}
              </span>
              <span className="adm-doc-meta">
                <strong>{doc.name}</strong>
                <span>{searching ? `${folderName(doc.folderId)} · ` : ""}{doc.category} · {formatSize(doc.size)}</span>
              </span>
            </button>)}
          </div>
        </section> : !childFolders.length && <div className="adm-card adm-doc-empty">
          <Empty icon={current ? "folder" : "file"} title={searching || category !== "All" ? "Nothing matches" : current ? "This folder is empty" : "No documents yet"}>
            {!searching && (current ? "Upload a file here, or drag documents onto this folder from elsewhere."
              : "Make folders like Personal, Family or Property, then upload NID, passport, certificates or any file you want to keep safe.")}
          </Empty>
          {!searching && <div className="adm-doc-actions">
            <button type="button" className="adm-btn primary" onClick={() => setUploading("pick")}><Icon name="upload" size={15} />Upload a file</button>
            {!current && <button type="button" className="adm-btn" onClick={() => setFolderEdit({ parentId: "" })}><Icon name="folder" size={15} />New folder</button>}
          </div>}
        </div>}
        {childFolders.length > 0 && !visible.length && !searching && <p className="adm-hint">No files directly in here yet. Drag a file card onto a folder to move it.</p>}
      </>}

      {open && !editing && !deleting && <Modal title={open.name} wide onClose={() => setOpen(null)} className="adm-doc-modal">
        <div className="adm-doc-view">
          <div className="adm-doc-preview">
            {isImage(open.mime) ? <img src={fileUrl(open)} alt={open.name} />
              : isPdf(open.mime) ? <iframe src={fileUrl(open)} title={open.name} />
              : <div className="adm-doc-thumb big"><Icon name="file" size={40} /><em>{extension(open.fileName)}</em><p>No preview for this file type</p></div>}
          </div>
          <div className="adm-stack">
            <dl className="adm-vault-details">
              <div><dt>Folder</dt><dd><span>{pathTo(allFolders, open.folderId).map((f) => f.name).join(" / ") || "All documents"}</span></dd></div>
              <div><dt>Category</dt><dd><span>{open.category}</span></dd></div>
              <div><dt>File</dt><dd><span>{open.fileName}</span></dd></div>
              <div><dt>Size</dt><dd><span>{formatSize(open.size)}</span></dd></div>
              <div><dt>Updated</dt><dd><span>{shortDate.format(new Date(open.updatedAt))}</span></dd></div>
            </dl>
            {open.notes && <div className="adm-vault-notes"><b>Notes</b><p>{open.notes}</p></div>}
            <div className="adm-doc-actions">
              <a className="adm-btn primary" href={fileUrl(open, true)}><Icon name="download" size={15} />Download</a>
              {(isImage(open.mime) || isPdf(open.mime)) && <a className="adm-btn" href={fileUrl(open)} target="_blank" rel="noopener"><Icon name="share" size={15} />Open</a>}
              <button type="button" className="adm-btn" onClick={() => setEditing(open)}><Icon name="form" size={15} />Edit or move</button>
              <button type="button" className="adm-btn danger" onClick={() => setDeleting(open)}><Icon name="trash" size={15} />Delete</button>
            </div>
          </div>
        </div>
      </Modal>}
      {uploading && <UploadModal initial={uploading === "pick" ? undefined : uploading} folders={allFolders} folderId={current}
        save={(doc) => { savedDoc(doc); setOpen(doc); }} close={() => setUploading(null)} />}
      {editing && <EditModal doc={editing} folders={allFolders} save={(doc) => { savedDoc(doc); setOpen(doc); }} close={() => setEditing(null)} />}
      {folderEdit && <FolderEditor edit={folderEdit} folders={allFolders} save={savedFolder} close={() => setFolderEdit(null)} />}
      {deleting && <ConfirmDelete close={() => setDeleting(null)} onConfirm={async () => {
        await api(`vault/documents/${deleting.id}`, { method: "DELETE", body: { revision: deleting.revision } });
        setDocs((list) => list?.filter((item) => item.id !== deleting.id) ?? null);
        setDeleting(null);
        setOpen(null);
      }}>This permanently removes <b>{deleting.name}</b> ({deleting.fileName}).</ConfirmDelete>}
      {folderDelete && <ConfirmDelete title="Delete this folder?" close={() => setFolderDelete(null)} onConfirm={async () => {
        await api(`vault/folders/${folderDelete.id}`, { method: "DELETE", body: { revision: folderDelete.revision } });
        setFolderDelete(null);
        setRefresh((n) => n + 1);
      }}>The folder <b>{folderDelete.name}</b> will be removed. Its files and sub-folders are kept and move up to <b>{folderName(folderDelete.parentId)}</b>.</ConfirmDelete>}
    </div>
  );
}

function FolderEditor({ edit, folders, save, close }: { edit: FolderEdit; folders: FolderRecord[]; save: (f: FolderRecord) => void; close: () => void }) {
  const [color, setColor] = useState<string>(edit.folder?.color ?? FOLDER_COLORS[0]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    setBusy(true);
    setError("");
    try {
      save(await api<FolderRecord>(edit.folder ? `vault/folders/${edit.folder.id}` : "vault/folders", {
        body: { name: String(fields.get("name")), parentId: String(fields.get("parentId") ?? edit.parentId), color, revision: edit.folder?.revision },
      }));
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return <Modal title={edit.folder ? `Edit ${edit.folder.name}` : "New folder"} onClose={close}>
    <form className="adm-stack" onSubmit={submit}>
      <div className="adm-folder-preview"><FolderGlyph color={color} size={44} /></div>
      <Field label="Folder name"><input name="name" maxLength={80} defaultValue={edit.folder?.name} placeholder="e.g. Family documents" required autoFocus /></Field>
      <Field label="Inside">
        <select name="parentId" defaultValue={edit.parentId}>
          {folderOptions(folders, edit.folder?.id).map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
        </select>
      </Field>
      <div className="adm-cover-picker" role="radiogroup" aria-label="Folder colour">
        {FOLDER_COLORS.map((c) => <button type="button" key={c} role="radio" aria-checked={color === c} aria-label={c}
          className={color === c ? "on" : undefined} style={{ background: c }} onClick={() => setColor(c)} />)}
      </div>
      {error && <p className="adm-error" role="alert">{error}</p>}
      <button type="submit" className="adm-btn primary self-start" disabled={busy}>{busy ? "Saving…" : edit.folder ? "Save folder" : "Create folder"}</button>
    </form>
  </Modal>;
}

function readChunk(blob: Blob) {
  return new Promise<string>((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result).split(",")[1] ?? "");
    reader.onerror = () => reject(new Error("Couldn't read the file"));
    reader.readAsDataURL(blob);
  });
}

function UploadModal({ initial, folders, folderId, save, close }: {
  initial?: File; folders: FolderRecord[]; folderId: string; save: (doc: DocumentRecord) => void; close: () => void;
}) {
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
        body: { name, folderId: String(fields.get("folderId") ?? ""), category: String(fields.get("category")), notes: String(fields.get("notes") ?? ""),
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
      <Field label="Document name"><input value={name} onChange={(e) => setName(e.target.value)} maxLength={160} required placeholder="e.g. National ID card" /></Field>
      <div className="adm-loan-form-row">
        <Field label="Folder">
          <select name="folderId" defaultValue={folderId}>{folderOptions(folders).map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}</select>
        </Field>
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

function EditModal({ doc, folders, save, close }: { doc: DocumentRecord; folders: FolderRecord[]; save: (doc: DocumentRecord) => void; close: () => void }) {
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
        body: { name: String(fields.get("name")), category: String(fields.get("category")), notes: String(fields.get("notes") ?? ""),
          folderId: String(fields.get("folderId") ?? ""), revision: doc.revision },
      }));
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return <Modal title={`Edit ${doc.name}`} onClose={close}>
    <form className="adm-stack" onSubmit={submit}>
      <Field label="Document name"><input name="name" defaultValue={doc.name} maxLength={160} required /></Field>
      <div className="adm-loan-form-row">
        <Field label="Folder">
          <select name="folderId" defaultValue={folders.some((f) => f.id === doc.folderId) ? doc.folderId : ""}>
            {folderOptions(folders).map((o) => <option key={o.id} value={o.id}>{o.label}</option>)}
          </select>
        </Field>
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
