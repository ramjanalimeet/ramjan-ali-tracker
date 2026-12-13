"use client";

import { useEffect, useState, type FormEvent } from "react";
import { ACCOUNT_TYPES, BANK_COVERS, BANK_TYPES, COVER_IMAGE_MAX, MAX_ACCOUNTS, type BankAccount, type BankEntry, type BankRecord } from "@/lib/vault";
import { api, Empty, Field, Icon, Modal } from "./ui";
import { ConfirmDelete } from "./ConfirmDelete";
import { RowMenu } from "./LoansView";

const DETAILS: { key: keyof BankAccount; label: string; mono?: boolean }[] = [
  { key: "holder", label: "Account holder" },
  { key: "number", label: "Account / card number", mono: true },
  { key: "branch", label: "Branch" },
  { key: "routing", label: "Routing number", mono: true },
  { key: "swift", label: "SWIFT / BIC", mono: true },
  { key: "phone", label: "Linked phone", mono: true },
];

const ACCOUNT_ICON: Record<string, string> = {
  "Credit card": "form", "Debit card": "form", "Mobile wallet": "send", "DPS / FDR": "clock", Loan: "swap",
};

export const coverStyle = (bank: Pick<BankEntry, "cover" | "coverImage">) => bank.coverImage
  ? { backgroundImage: `linear-gradient(180deg, rgba(0,0,0,.05) 30%, rgba(0,0,0,.6)), url(${bank.coverImage})` }
  : { backgroundImage: BANK_COVERS.find((c) => c.id === bank.cover)?.css ?? BANK_COVERS[0].css };

const masked = (value: string) => {
  const digits = value.replace(/\s+/g, "");
  return digits.length > 4 ? `•••• ${digits.slice(-4)}` : value;
};
const accountTitle = (a: BankAccount) => a.label || a.type || "Account";
const plural = (n: number) => `${n} ${n === 1 ? "account" : "accounts"}`;

type Sub =
  | { mode: "bank"; bank?: BankRecord }
  | { mode: "account"; bank: BankRecord; account?: BankAccount }
  | { mode: "delete-bank"; bank: BankRecord }
  | { mode: "delete-account"; bank: BankRecord; account: BankAccount };

function saveBank(bank: Omit<BankEntry, never> & { id?: string; revision?: number }) {
  return api<BankRecord>(bank.id ? `vault/banks/${bank.id}` : "vault/banks", {
    body: { name: bank.name, type: bank.type, notes: bank.notes, cover: bank.cover, coverImage: bank.coverImage, accounts: bank.accounts, revision: bank.revision },
  });
}

export function BanksView() {
  const [rows, setRows] = useState<BankRecord[] | null>(null);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [query, setQuery] = useState("");
  const [openId, setOpenId] = useState<string | null>(null);
  const [sub, setSub] = useState<Sub | null>(null);

  useEffect(() => {
    let active = true;
    api<BankRecord[]>("vault/banks").then((list) => { if (active) { setRows(list); setError(""); } })
      .catch((e: Error) => { if (active) setError(e.message); });
    return () => { active = false; };
  }, [refresh]);

  const term = query.trim().toLowerCase();
  const visible = rows?.filter((bank) => !term || [bank.name, bank.type, bank.notes, ...bank.accounts.flatMap((a) => [a.label, a.type, a.holder, a.number, a.branch])]
    .some((value) => value.toLowerCase().includes(term)));
  const open = rows?.find((bank) => bank.id === openId) ?? null;
  const total = rows?.reduce((n, bank) => n + bank.accounts.length, 0) ?? 0;

  function saved(record: BankRecord) {
    setRows((current) => current?.some((item) => item.id === record.id)
      ? current.map((item) => item.id === record.id ? record : item) : [record, ...(current ?? [])]);
    setOpenId(record.id);
    setSub(null);
  }

  return (
    <div className="adm-stack adm-project-page adm-vault">
      <div className="adm-vault-bar">
        <p className="adm-vault-count">{rows ? `${rows.length} ${rows.length === 1 ? "bank" : "banks"} · ${plural(total)}` : "Loading…"}</p>
        <label className="adm-project-search">
          <Icon name="search" size={16} />
          <input type="search" aria-label="Search banks and accounts" placeholder="Search banks or accounts" value={query} onChange={(e) => setQuery(e.target.value)} />
        </label>
        <button type="button" className="adm-btn primary" disabled={!rows} onClick={() => setSub({ mode: "bank" })}><Icon name="plus" size={15} />Add bank</button>
      </div>
      {error ? <div className="adm-card adm-project-empty">
        <p className="adm-error" role="alert">{error}</p>
        <button type="button" className="adm-btn sm" onClick={() => { setError(""); setRefresh((n) => n + 1); }}>Retry</button>
      </div> : !visible ? <div className="adm-bank-grid">{[0, 1, 2].map((n) => <div key={n} className="adm-bank-card adm-skel" />)}</div>
        : visible.length || !term ? <div className="adm-bank-grid">
          {visible.map((bank) => <button type="button" key={bank.id} className="adm-bank-card" style={coverStyle(bank)} onClick={() => setOpenId(bank.id)}>
            <span className="adm-bank-top">
              <span className="adm-bank-type">{bank.type}</span>
              <span className="adm-bank-count">{plural(bank.accounts.length)}</span>
            </span>
            <span className="adm-bank-foot">
              <strong>{bank.name}</strong>
              {bank.accounts.length ? <span className="adm-bank-lines">
                {bank.accounts.slice(0, 2).map((a) => <span key={a.id}><em>{accountTitle(a)}</em>{a.number && <b>{masked(a.number)}</b>}</span>)}
                {bank.accounts.length > 2 && <span className="adm-bank-more">+{bank.accounts.length - 2} more</span>}
              </span> : <span className="adm-bank-lines"><span><em>No accounts yet · tap to add</em></span></span>}
            </span>
          </button>)}
          {!term && <button type="button" className="adm-bank-card adm-bank-add" onClick={() => setSub({ mode: "bank" })}>
            <Icon name="plus" size={20} /><span>Add a bank</span>
          </button>}
        </div> : <Empty icon="bank" title="No matching banks or accounts" />}

      {open && !sub && <Modal title={open.name} wide onClose={() => setOpenId(null)} className="adm-bank-modal">
        <div className="adm-stack">
          <div className="adm-bank-banner" style={coverStyle(open)}>
            <span className="adm-bank-top">
              <span className="adm-bank-type">{open.type}</span>
              <button type="button" className="adm-bank-edit" onClick={() => setSub({ mode: "bank", bank: open })}><Icon name="form" size={14} />Edit bank</button>
            </span>
            <span><strong>{open.name}</strong><small>{plural(open.accounts.length)}</small></span>
          </div>
          <div className="adm-account-list">
            {open.accounts.map((account) => <article key={account.id} className="adm-account">
              <header>
                <span className="adm-account-icon"><Icon name={ACCOUNT_ICON[account.type] ?? "bank"} size={16} /></span>
                <span className="adm-account-title">
                  <strong>{accountTitle(account)}</strong>
                  <small>{[account.label && account.type, account.number && masked(account.number)].filter(Boolean).join(" · ") || "No number saved"}</small>
                </span>
                <RowMenu label={accountTitle(account)} items={[
                  { label: "Edit account", icon: "form", run: () => setSub({ mode: "account", bank: open, account }) },
                  { label: "Delete account", icon: "trash", danger: true, run: () => setSub({ mode: "delete-account", bank: open, account }) },
                ]} />
              </header>
              {DETAILS.some(({ key }) => account[key]) && <dl className="adm-account-grid">
                {DETAILS.filter(({ key }) => account[key]).map(({ key, label, mono }) => <div key={key}>
                  <dt>{label}</dt>
                  <dd className={mono ? "mono" : undefined}><span>{account[key]}</span><CopyButton value={account[key]} label={label} /></dd>
                </div>)}
              </dl>}
              {account.notes && <p className="adm-account-notes">{account.notes}</p>}
            </article>)}
            {open.accounts.length < MAX_ACCOUNTS && <button type="button" className="adm-account-add" onClick={() => setSub({ mode: "account", bank: open })}>
              <Icon name="plus" size={16} />{open.accounts.length ? "Add another account" : "Add the first account"}
            </button>}
          </div>
          {open.notes && <div className="adm-vault-notes"><b>Notes</b><p>{open.notes}</p></div>}
          <div className="adm-task-nav">
            <button type="button" className="adm-btn danger" onClick={() => setSub({ mode: "delete-bank", bank: open })}><Icon name="trash" size={15} />Delete bank</button>
          </div>
        </div>
      </Modal>}
      {sub?.mode === "bank" && <BankEditor record={sub.bank} save={saved} close={() => setSub(null)} />}
      {sub?.mode === "account" && <AccountEditor bank={sub.bank} account={sub.account} save={saved} close={() => setSub(null)} />}
      {sub?.mode === "delete-bank" && <ConfirmDelete close={() => setSub(null)} onConfirm={async () => {
        await api(`vault/banks/${sub.bank.id}`, { method: "DELETE", body: { revision: sub.bank.revision } });
        setRows((current) => current?.filter((item) => item.id !== sub.bank.id) ?? null);
        setSub(null);
        setOpenId(null);
      }}>This permanently removes <b>{sub.bank.name}</b> and its {plural(sub.bank.accounts.length)}.</ConfirmDelete>}
      {sub?.mode === "delete-account" && <ConfirmDelete title="Delete this account?" close={() => setSub(null)} onConfirm={async () => {
        saved(await saveBank({ ...sub.bank, accounts: sub.bank.accounts.filter((a) => a.id !== sub.account.id) }));
      }}>This removes <b>{accountTitle(sub.account)}</b> from {sub.bank.name}.</ConfirmDelete>}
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
  const [name, setName] = useState(record?.name ?? "");
  const [type, setType] = useState(record?.type ?? BANK_TYPES[0]);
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
    setBusy(true);
    setError("");
    try {
      save(await saveBank({
        id: record?.id, revision: record?.revision, name, type, notes: String(fields.get("notes") ?? ""),
        cover: coverImage ? "image" : cover, coverImage, accounts: record?.accounts ?? [],
      }));
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return <Modal title={record ? `Edit ${record.name}` : "Add a bank"} onClose={close}>
    <form className="adm-stack" onSubmit={submit}>
      <div className="adm-bank-banner sm" style={coverStyle({ cover, coverImage })} aria-hidden="true">
        <span className="adm-bank-type">{type}</span>
        <strong>{name || "Bank name"}</strong>
      </div>
      <div className="adm-cover-picker" role="radiogroup" aria-label="Card cover">
        {BANK_COVERS.map((c) => <button type="button" key={c.id} role="radio" aria-checked={!coverImage && cover === c.id} aria-label={c.id}
          className={!coverImage && cover === c.id ? "on" : undefined} style={{ backgroundImage: c.css }}
          onClick={() => { setCover(c.id); setCoverImage(""); }} />)}
        <label className={`adm-cover-upload${coverImage ? " on" : ""}`} title="Upload a cover image">
          <Icon name="image" size={15} /><span>{coverImage ? "Change image" : "Image"}</span>
          <input type="file" accept="image/png,image/jpeg,image/webp" hidden onChange={(e) => void pickImage(e.target.files?.[0])} />
        </label>
      </div>
      <div className="adm-loan-form-row">
        <Field label="Bank name"><input value={name} onChange={(e) => setName(e.target.value)} maxLength={120} placeholder="e.g. Dutch-Bangla Bank" required autoFocus /></Field>
        <Field label="Type">
          <select value={type} onChange={(e) => setType(e.target.value)}>{[...new Set([...BANK_TYPES, type])].map((t) => <option key={t}>{t}</option>)}</select>
        </Field>
      </div>
      <Field label="Notes"><textarea name="notes" rows={2} maxLength={12000} placeholder="Relationship manager, helpline, internet banking ID…" defaultValue={record?.notes} /></Field>
      {!record && <p className="adm-hint">After saving, add as many accounts as you have in this bank.</p>}
      {error && <p className="adm-error" role="alert">{error}</p>}
      <button type="submit" className="adm-btn primary self-start" disabled={busy}>{busy ? "Saving…" : record ? "Save bank" : "Create bank"}</button>
    </form>
  </Modal>;
}

function AccountEditor({ bank, account, save, close }: { bank: BankRecord; account?: BankAccount; save: (r: BankRecord) => void; close: () => void }) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy) return;
    const fields = new FormData(event.currentTarget);
    const get = (key: string) => String(fields.get(key) ?? "");
    const next: BankAccount = {
      id: account?.id ?? Math.random().toString(36).slice(2, 12), label: get("label"), type: get("type"), holder: get("holder"), number: get("number"),
      branch: get("branch"), routing: get("routing"), swift: get("swift"), phone: get("phone"), notes: get("notes"),
    };
    setBusy(true);
    setError("");
    try {
      const accounts = account ? bank.accounts.map((a) => a.id === account.id ? next : a) : [...bank.accounts, next];
      save(await saveBank({ ...bank, accounts }));
    } catch (e) {
      setError((e as Error).message);
      setBusy(false);
    }
  }

  return <Modal title={account ? `Edit ${accountTitle(account)}` : `Add account to ${bank.name}`} onClose={close}>
    <form className="adm-stack" onSubmit={submit}>
      <div className="adm-loan-form-row">
        <Field label="Account type">
          <select name="type" defaultValue={account?.type ?? ACCOUNT_TYPES[0]}>{[...new Set([...ACCOUNT_TYPES, account?.type ?? ACCOUNT_TYPES[0]])].map((t) => <option key={t}>{t}</option>)}</select>
        </Field>
        <Field label="Nickname (optional)"><input name="label" maxLength={120} defaultValue={account?.label} placeholder="e.g. Business savings" autoFocus /></Field>
        {DETAILS.map(({ key, label }) => <Field key={key} label={label}>
          <input name={key} maxLength={120} defaultValue={account ? account[key] : ""} autoComplete="off" />
        </Field>)}
      </div>
      <Field label="Notes"><textarea name="notes" rows={2} maxLength={4000} placeholder="Card expiry, nominee, cheque book…" defaultValue={account?.notes} /></Field>
      {error && <p className="adm-error" role="alert">{error}</p>}
      <button type="submit" className="adm-btn primary self-start" disabled={busy}>{busy ? "Saving…" : account ? "Save account" : "Add account"}</button>
    </form>
  </Modal>;
}
