"use client";

import { useEffect, useState, type FormEvent } from "react";
import { BANK_COVERS, BANK_TYPES, COVER_IMAGE_MAX, type BankEntry, type BankRecord } from "@/lib/vault";
import { api, Empty, Field, Icon, Modal } from "./ui";
import { ConfirmDelete } from "./ConfirmDelete";

const FIELDS: { key: keyof BankEntry; label: string; placeholder?: string; mono?: boolean }[] = [
  { key: "holder", label: "Account holder" },
  { key: "number", label: "Account / card number", mono: true },
  { key: "branch", label: "Branch" },
  { key: "routing", label: "Routing number", mono: true },
  { key: "swift", label: "SWIFT / BIC", mono: true },
  { key: "phone", label: "Linked phone", mono: true },
];

export const coverStyle = (bank: Pick<BankEntry, "cover" | "coverImage">) => bank.coverImage
  ? { backgroundImage: `linear-gradient(180deg, rgba(0,0,0,.05) 30%, rgba(0,0,0,.6)), url(${bank.coverImage})` }
  : { backgroundImage: BANK_COVERS.find((c) => c.id === bank.cover)?.css ?? BANK_COVERS[0].css };

const masked = (value: string) => {
  const digits = value.replace(/\s+/g, "");
  return digits.length > 4 ? `•••• ${digits.slice(-4)}` : value;
};

export function BanksView() {
  const [rows, setRows] = useState<BankRecord[] | null>(null);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<BankRecord | null>(null);
  const [editor, setEditor] = useState<BankRecord | "new" | null>(null);
  const [deleting, setDeleting] = useState<BankRecord | null>(null);

  useEffect(() => {
    let active = true;
    api<BankRecord[]>("vault/banks").then((list) => { if (active) { setRows(list); setError(""); } })
      .catch((e: Error) => { if (active) setError(e.message); });
    return () => { active = false; };
  }, [refresh]);

  const term = query.trim().toLowerCase();
  const visible = rows?.filter((row) => !term || [row.name, row.type, row.holder, row.branch, row.number, row.notes]
    .some((value) => value.toLowerCase().includes(term)));

  function saved(record: BankRecord) {
    setRows((current) => [record, ...(current ?? []).filter((item) => item.id !== record.id)]);
    setEditor(null);
    setOpen(record);
  }

  return (
    <div className="adm-stack adm-project-page adm-vault">
      <div className="adm-vault-bar">
        <p className="adm-vault-count">{rows ? `${rows.length} ${rows.length === 1 ? "account" : "accounts"}` : "Loading…"}</p>
        <label className="adm-project-search">
          <Icon name="search" size={16} />
          <input type="search" aria-label="Search accounts" placeholder="Search accounts" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <button type="button" className="adm-btn primary" disabled={!rows} onClick={() => setEditor("new")}><Icon name="plus" size={15} />Add account</button>
      </div>
      {error ? <div className="adm-card adm-project-empty">
        <p className="adm-error" role="alert">{error}</p>
        <button type="button" className="adm-btn sm" onClick={() => { setError(""); setRefresh((n) => n + 1); }}>Retry</button>
      </div> : !visible ? <div className="adm-bank-grid">{[0, 1, 2].map((n) => <div key={n} className="adm-bank-card adm-skel" />)}</div>
        : visible.length || !term ? <div className="adm-bank-grid">
          {visible.map((bank) => <button type="button" key={bank.id} className="adm-bank-card" style={coverStyle(bank)} onClick={() => setOpen(bank)}>
            <span className="adm-bank-type">{bank.type}</span>
            <span className="adm-bank-chip" aria-hidden="true"><Icon name="bank" size={16} /></span>
            <span className="adm-bank-foot">
              <strong>{bank.name}</strong>
              <span>{[bank.number && masked(bank.number), bank.holder].filter(Boolean).join("  ·  ") || "Tap to add details"}</span>
            </span>
          </button>)}
          {!term && <button type="button" className="adm-bank-card adm-bank-add" onClick={() => setEditor("new")}>
            <Icon name="plus" size={20} /><span>Add bank or account</span>
          </button>}
        </div> : <Empty icon="bank" title="No matching accounts" />}

      {open && !editor && !deleting && <Modal title={open.name} onClose={() => setOpen(null)} className="adm-bank-modal">
        <div className="adm-stack">
          <div className="adm-bank-banner" style={coverStyle(open)}>
            <span className="adm-bank-type">{open.type}</span>
            <strong>{open.name}</strong>
          </div>
          <dl className="adm-vault-details">
            {FIELDS.filter(({ key }) => open[key]).map(({ key, label, mono }) => <div key={key}>
              <dt>{label}</dt>
              <dd className={mono ? "mono" : undefined}><span>{open[key]}</span><CopyButton value={String(open[key])} label={label} /></dd>
            </div>)}
          </dl>
          {!FIELDS.some(({ key }) => open[key]) && <p className="adm-hint">No details saved yet. Use Edit to add the account number, branch and more.</p>}
          {open.notes && <div className="adm-vault-notes"><b>Notes</b><p>{open.notes}</p></div>}
          <div className="adm-task-nav">
            <button type="button" className="adm-btn danger" onClick={() => setDeleting(open)}><Icon name="trash" size={15} />Delete</button>
            <button type="button" className="adm-btn primary" onClick={() => setEditor(open)}><Icon name="form" size={15} />Edit</button>
          </div>
        </div>
      </Modal>}
      {editor && <BankEditor record={editor === "new" ? undefined : editor} save={saved} close={() => setEditor(null)} />}
      {deleting && <ConfirmDelete close={() => setDeleting(null)} onConfirm={async () => {
        await api(`vault/banks/${deleting.id}`, { method: "DELETE", body: { revision: deleting.revision } });
        setRows((current) => current?.filter((item) => item.id !== deleting.id) ?? null);
        setDeleting(null);
        setOpen(null);
      }}>This permanently removes <b>{deleting.name}</b> and all its saved details.</ConfirmDelete>}
    </div>
  );
}

export function CopyButton({ value, label }: { value: string; label: string }) {
  const [done, setDone] = useState(false);
  return <button type="button" className="adm-icon-btn adm-copy-btn" aria-label={`Copy ${label}`} title={done ? "Copied" : "Copy"}
    onClick={() => void navigator.clipboard.writeText(value).then(() => { setDone(true); setTimeout(() => setDone(false), 1400); })}>
    <Icon name={done ? "check" : "copy"} size={14} />
  </button>;
}

async function resizeCover(file: File): Promise<string> {
  const bitmap = await createImageBitmap(file);
  const scale = Math.min(1, 960 / bitmap.width);
  const canvas = document.createElement("canvas");
  canvas.width = Math.round(bitmap.width * scale);
  canvas.height = Math.round(bitmap.height * scale);
  canvas.getContext("2d")!.drawImage(bitmap, 0, 0, canvas.width, canvas.height);
  for (const quality of [0.82, 0.7, 0.55, 0.4]) {
    const url = canvas.toDataURL("image/jpeg", quality);
    if (url.length <= COVER_IMAGE_MAX) return url;
  }
  throw new Error("That image is too large. Try a smaller one.");
}

function BankEditor({ record, save, close }: { record?: BankRecord; save: (r: BankRecord) => void; close: () => void }) {
  const [cover, setCover] = useState(record?.cover && record.cover !== "image" ? record.cover : BANK_COVERS[0].id);
  const [coverImage, setCoverImage] = useState(record?.coverImage ?? "");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function pickImage(file?: File) {
    if (!file) return;
    setError("");
    try { setCoverImage(await resizeCover(file)); }
    catch (e) { setError((e as Error).message); }
  }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    const get = (name: string) => String(fields.get(name) ?? "");
    setBusy(true);
    setError("");
    try {
      save(await api<BankRecord>(record ? `vault/banks/${record.id}` : "vault/banks", {
        body: {
          name: get("name"), type: get("type"), holder: get("holder"), number: get("number"), branch: get("branch"),
          routing: get("routing"), swift: get("swift"), phone: get("phone"), notes: get("notes"),
          cover: coverImage ? "image" : cover, coverImage, revision: record?.revision,
        },
      }));
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return <Modal title={record ? `Edit ${record.name}` : "Add bank or account"} onClose={close}>
    <form className="adm-stack" onSubmit={submit}>
      <div className="adm-bank-banner sm" style={coverStyle({ cover, coverImage })} aria-hidden="true" />
      <div className="adm-cover-picker" role="radiogroup" aria-label="Card cover">
        {BANK_COVERS.map((c) => <button type="button" key={c.id} role="radio" aria-checked={!coverImage && cover === c.id} aria-label={c.id}
          className={!coverImage && cover === c.id ? "on" : undefined} style={{ backgroundImage: c.css }}
          onClick={() => { setCover(c.id); setCoverImage(""); }} />)}
        <label className={`adm-cover-upload${coverImage ? " on" : ""}`} title="Upload a cover image">
          <Icon name="image" size={15} /><span>{coverImage ? "Change" : "Image"}</span>
          <input type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => void pickImage(e.target.files?.[0])} />
        </label>
      </div>
      <div className="adm-loan-form-row">
        <Field label="Bank or account name"><input name="name" maxLength={120} defaultValue={record?.name} placeholder="e.g. Dutch-Bangla Bank" required autoFocus /></Field>
        <Field label="Type">
          <select name="type" defaultValue={record?.type ?? BANK_TYPES[0]}>{BANK_TYPES.map((t) => <option key={t}>{t}</option>)}</select>
        </Field>
      </div>
      <div className="adm-loan-form-row">
        {FIELDS.map(({ key, label }) => <Field key={key} label={label}>
          <input name={key} maxLength={120} defaultValue={record ? String(record[key]) : ""} autoComplete="off" />
        </Field>)}
      </div>
      <Field label="Notes"><textarea name="notes" rows={3} maxLength={12000} placeholder="Nominee, internet banking ID, card expiry…" defaultValue={record?.notes} /></Field>
      {error && <p className="adm-error" role="alert">{error}</p>}
      <button type="submit" className="adm-btn primary self-start" disabled={busy}>{busy ? "Saving…" : "Save account"}</button>
    </form>
  </Modal>;
}
