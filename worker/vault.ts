import {
  ACCOUNT_FIELDS, BANK_COVERS, COVER_IMAGE_MAX, DOC_CATEGORIES, DOC_CHUNK_BYTES, DOC_MAX_BYTES, FOLDER_COLORS, MAX_ACCOUNTS, normalizeBank,
  type BankAccount, type BankEntry, type DocumentEntry, type FolderEntry, type GoalEntry,
} from "../lib/vault";
import { err, fromB64, json, now, uid } from "./util";

// Goals, banks & accounts cards and the documents store. Documents are kept in the
// Durable Object's SQLite as ordered chunks, so no extra storage binding is needed.

export const VAULT_SCHEMA = `
CREATE TABLE IF NOT EXISTS vault_items (
  id TEXT PRIMARY KEY, kind TEXT NOT NULL, content TEXT NOT NULL, revision INTEGER NOT NULL,
  complete INTEGER NOT NULL DEFAULT 1, updated_at INTEGER NOT NULL);
CREATE INDEX IF NOT EXISTS vault_items_kind ON vault_items(kind, updated_at);
CREATE TABLE IF NOT EXISTS vault_chunks (
  doc_id TEXT NOT NULL, idx INTEGER NOT NULL, data BLOB NOT NULL, PRIMARY KEY(doc_id, idx));`;

type Row = { id: string; content: string; revision: number; updated_at: number; complete: number };
const KINDS = ["banks", "documents", "folders", "goals"] as const;
type Kind = (typeof KINDS)[number];

const text = (value: unknown, max: number): value is string => typeof value === "string" && value.length <= max;

export async function vaultRoute(sql: SqlStorage, req: Request, url: URL, seg: string[]): Promise<Response | undefined> {
  const [, kindRaw, id, action] = seg;
  if (!KINDS.some((k) => k === kindRaw)) return undefined;
  const kind = kindRaw as Kind;
  const m = req.method;
  const rows = (query: string, ...binds: unknown[]) => sql.exec<Row>(query, ...binds).toArray();
  const item = (itemId: string) => rows("SELECT * FROM vault_items WHERE kind=? AND id=?", kind, itemId)[0];
  const shape = (row: Row) => {
    const data = JSON.parse(row.content);
    const base = { ...data, id: row.id, revision: row.revision, updatedAt: row.updated_at };
    return kind === "banks" ? normalizeBank(base) : kind === "documents" ? { ...base, folderId: data.folderId ?? "" } : base;
  };
  const folderIds = () => new Set(sql.exec<{ id: string }>("SELECT id FROM vault_items WHERE kind='folders'").toArray().map((r) => r.id));
  const validFolder = (value: unknown): value is string => value === "" || (typeof value === "string" && folderIds().has(value));
  const body = async <T,>() => (await req.json().catch(() => ({}))) as T;

  if (m === "GET" && !id) {
    if (kind === "documents") {
      // Drop uploads that never finished.
      for (const stale of rows("SELECT id FROM vault_items WHERE kind='documents' AND complete=0 AND updated_at<?", now() - 86_400_000)) {
        sql.exec("DELETE FROM vault_chunks WHERE doc_id=?", stale.id);
        sql.exec("DELETE FROM vault_items WHERE id=?", stale.id);
      }
    }
    return json(rows("SELECT * FROM vault_items WHERE kind=? AND complete=1 ORDER BY updated_at DESC, id", kind).map(shape));
  }

  if (kind === "folders" && m === "DELETE" && id) {
    // Deleting a folder keeps its contents: files and sub-folders move up to the parent.
    const b = await body<{ revision?: number }>();
    const row = item(id);
    if (!row || row.revision !== Number(b.revision)) return err("This folder changed. Reload it before deleting.", 409);
    const parentId = (JSON.parse(row.content) as FolderEntry).parentId;
    for (const child of rows("SELECT * FROM vault_items WHERE kind IN ('folders','documents')")) {
      const data = JSON.parse(child.content);
      const key = child.id === id ? "" : data.parentId === id ? "parentId" : data.folderId === id ? "folderId" : "";
      if (!key) continue;
      sql.exec("UPDATE vault_items SET content=?,revision=revision+1 WHERE id=?", JSON.stringify({ ...data, [key]: parentId }), child.id);
    }
    sql.exec("DELETE FROM vault_items WHERE kind='folders' AND id=?", id);
    return json({ ok: true });
  }

  if (kind === "folders" && m === "POST" && !action) {
    const b = await body<Partial<FolderEntry> & { revision?: number }>();
    if (!text(b.name, 80) || !b.name.trim() || !validFolder(b.parentId)) return err("Check the folder name", 400);
    // A folder can't be moved inside itself or one of its own sub-folders.
    if (id) {
      const parents = new Map(rows("SELECT * FROM vault_items WHERE kind='folders'").map((r) => [r.id, (JSON.parse(r.content) as FolderEntry).parentId]));
      for (let at: string | undefined = b.parentId; at; at = parents.get(at)) if (at === id) return err("A folder can't go inside itself", 400);
    }
    const color = FOLDER_COLORS.find((c) => c === b.color) ?? FOLDER_COLORS[0];
    return save({ name: b.name.trim(), parentId: b.parentId, color } satisfies FolderEntry, b.revision);
  }

  if (m === "DELETE" && id && !action) {
    const b = await body<{ revision?: number }>();
    const removed = sql.exec("DELETE FROM vault_items WHERE kind=? AND id=? AND revision=?", kind, id, Number(b.revision)).rowsWritten;
    if (!removed) return err("This entry changed. Reload it before deleting.", 409);
    if (kind === "documents") sql.exec("DELETE FROM vault_chunks WHERE doc_id=?", id);
    return json({ ok: true });
  }

  if (kind === "goals" && m === "POST" && !action) {
    const b = await body<Partial<GoalEntry> & { revision?: number }>();
    const num = (v: unknown): v is number => typeof v === "number" && Number.isFinite(v) && v >= 0 && v <= 1e12;
    const unit = b.unit ?? "", notes = b.notes ?? "";
    const keyOk = b.period === "month" ? /^\d{4}-(0[1-9]|1[0-2])$/.test(String(b.periodKey)) : b.period === "year" && /^\d{4}$/.test(String(b.periodKey));
    if (!text(b.title, 160) || !b.title.trim() || !keyOk || !num(b.target) || !num(b.current)
      || !text(unit, 20) || typeof b.done !== "boolean" || !text(notes, 4000)) {
      return err("Check the goal name, period and numbers", 400);
    }
    // A monthly goal can count towards a yearly goal of the same year.
    const parentId = b.period === "month" && typeof b.parentId === "string" ? b.parentId : "";
    if (parentId) {
      const parent = item(parentId);
      const p = parent && JSON.parse(parent.content) as GoalEntry;
      if (!p || p.period !== "year" || p.periodKey !== String(b.periodKey).slice(0, 4)) return err("Pick a yearly goal from the same year", 400);
    }
    // Keep the creation time so goals stay in the order they were added.
    const existing = id ? item(id) : undefined;
    const createdAt = existing ? Number(JSON.parse(existing.content).createdAt) || existing.updated_at : now();
    return save({
      title: b.title.trim(), period: b.period!, periodKey: b.periodKey!, target: b.target, current: b.current,
      unit: unit.trim(), done: b.done, notes, createdAt, parentId,
    } satisfies GoalEntry, b.revision);
  }

  if (kind === "banks" && m === "POST" && !action) {
    const b = await body<Partial<BankEntry> & { revision?: number }>();
    const accounts = Array.isArray(b.accounts) ? b.accounts as Partial<BankAccount>[] : null;
    if (!text(b.name, 120) || !b.name.trim() || !text(b.type, 40) || !text(b.notes, 12000) || !accounts || accounts.length > MAX_ACCOUNTS
      || accounts.some((a) => !a || !text(a.id, 40) || !a.id || !text(a.notes, 4000) || ACCOUNT_FIELDS.some((f) => !text(a[f], 120)))) {
      return err("Check the bank name and account details", 400);
    }
    const coverImage = text(b.coverImage, COVER_IMAGE_MAX) && /^data:image\/(jpeg|png|webp);base64,/.test(b.coverImage) ? b.coverImage : "";
    const cover = coverImage ? "image" : BANK_COVERS.find((c) => c.id === b.cover)?.id ?? BANK_COVERS[0].id;
    const record: BankEntry = {
      name: b.name.trim(), type: b.type!, notes: b.notes, cover, coverImage,
      accounts: accounts.map((a) => ({
        id: a.id!, label: a.label!.trim(), type: a.type!, holder: a.holder!.trim(), number: a.number!.trim(), branch: a.branch!.trim(),
        routing: a.routing!.trim(), swift: a.swift!.trim(), phone: a.phone!.trim(), notes: a.notes!,
      })),
    };
    return save(record, b.revision);
  }

  if (kind === "documents" && m === "POST") {
    if (!id) {
      const b = await body<Partial<DocumentEntry>>();
      if (!text(b.name, 160) || !b.name.trim() || !text(b.notes, 12000) || !DOC_CATEGORIES.some((c) => c === b.category)
        || !text(b.fileName, 200) || !b.fileName || !text(b.mime, 120) || typeof b.size !== "number"
        || !Number.isSafeInteger(b.size) || b.size <= 0 || b.size > DOC_MAX_BYTES || !validFolder(b.folderId ?? "")) {
        return err(`Check the document name and file (max ${DOC_MAX_BYTES / 1_000_000} MB)`, 400);
      }
      const record: DocumentEntry = {
        name: b.name.trim(), folderId: b.folderId ?? "", category: b.category!, notes: b.notes, fileName: b.fileName.replace(/[\r\n"\\/]/g, "_"),
        mime: /^[\w.+-]+\/[\w.+-]+$/.test(b.mime) ? b.mime : "application/octet-stream", size: b.size,
      };
      const newId = uid();
      sql.exec("INSERT INTO vault_items (id,kind,content,revision,complete,updated_at) VALUES(?,?,?,1,0,?)", newId, kind, JSON.stringify(record), now());
      return json({ id: newId, chunkSize: DOC_CHUNK_BYTES }, 201);
    }
    const row = item(id);
    if (!row) return err("Document not found", 404);
    const doc = JSON.parse(row.content) as DocumentEntry;
    const chunkCount = Math.ceil(doc.size / DOC_CHUNK_BYTES);
    if (action === "chunk") {
      if (row.complete) return err("This document is already uploaded", 409);
      const b = await body<{ index?: number; data?: string }>();
      if (!Number.isSafeInteger(b.index) || b.index! < 0 || b.index! >= chunkCount || typeof b.data !== "string") return err("Bad chunk", 400);
      const bytes = fromB64(b.data);
      if (bytes.byteLength > DOC_CHUNK_BYTES) return err("Chunk too large", 400);
      sql.exec("INSERT OR REPLACE INTO vault_chunks VALUES(?,?,?)", id, b.index, bytes.buffer.slice(bytes.byteOffset, bytes.byteOffset + bytes.byteLength));
      return json({ ok: true });
    }
    if (action === "complete") {
      const stats = sql.exec<{ n: number; total: number }>("SELECT COUNT(*) n, COALESCE(SUM(length(data)),0) total FROM vault_chunks WHERE doc_id=?", id).one();
      if (stats.n !== chunkCount || stats.total !== doc.size) return err("The upload is incomplete. Try again.", 400);
      sql.exec("UPDATE vault_items SET complete=1, updated_at=? WHERE id=?", now(), id);
      return json(shape({ ...row, complete: 1, updated_at: now() }));
    }
    if (!action) {
      const b = await body<Partial<DocumentEntry> & { revision?: number }>();
      if (!text(b.name, 160) || !b.name.trim() || !text(b.notes, 12000) || !DOC_CATEGORIES.some((c) => c === b.category)
        || !validFolder(b.folderId ?? doc.folderId ?? "")) {
        return err("Check the document name, category and folder", 400);
      }
      return save({ ...doc, name: b.name.trim(), category: b.category!, notes: b.notes, folderId: b.folderId ?? doc.folderId ?? "" }, b.revision);
    }
  }

  if (kind === "documents" && m === "GET" && id && action === "file") {
    const row = item(id);
    if (!row || !row.complete) return err("Document not found", 404);
    const doc = JSON.parse(row.content) as DocumentEntry;
    const chunks = sql.exec<{ data: ArrayBuffer }>("SELECT data FROM vault_chunks WHERE doc_id=? ORDER BY idx", id).toArray();
    const file = new Uint8Array(doc.size);
    let offset = 0;
    for (const { data } of chunks) { file.set(new Uint8Array(data), offset); offset += data.byteLength; }
    // Only images and PDFs open inline; anything else (HTML, SVG…) is always a download so it can't run on this origin.
    const viewable = /^image\/(png|jpe?g|gif|webp|avif)$/.test(doc.mime) || doc.mime === "application/pdf";
    const disposition = viewable && !url.searchParams.get("download") ? "inline" : "attachment";
    return new Response(file, {
      headers: {
        "content-type": viewable ? doc.mime : "application/octet-stream",
        "content-disposition": `${disposition}; filename*=UTF-8''${encodeURIComponent(doc.fileName)}`,
        "cache-control": "private, max-age=300",
        "x-content-type-options": "nosniff",
      },
    });
  }

  return undefined;

  function save(record: object, revision?: number) {
    const data = JSON.stringify(record);
    const at = now();
    if (!id) {
      const newId = uid();
      sql.exec("INSERT INTO vault_items (id,kind,content,revision,complete,updated_at) VALUES(?,?,?,1,1,?)", newId, kind, data, at);
      return json({ ...record, id: newId, revision: 1, updatedAt: at }, 201);
    }
    if (typeof revision !== "number" || !Number.isSafeInteger(revision)) return err("Reload before saving this entry", 400);
    const changed = sql.exec("UPDATE vault_items SET content=?,revision=revision+1,updated_at=? WHERE kind=? AND id=? AND revision=?",
      data, at, kind, id, revision).rowsWritten;
    return changed ? json({ ...record, id, revision: revision + 1, updatedAt: at }) : err("This entry changed. Reload it before saving again.", 409);
  }
}
