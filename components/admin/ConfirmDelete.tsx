"use client";

import { useState, type FormEvent, type ReactNode } from "react";
import { Field, Modal } from "./ui";

/** Delete dialog that only enables the button once the user types "Confirm". */
export function ConfirmDelete({ title = "Delete this entry?", children, onConfirm, close }: {
  title?: string;
  children: ReactNode;
  onConfirm: () => Promise<void>;
  close: () => void;
}) {
  const [typed, setTyped] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");
  const confirmed = typed.trim().toLowerCase() === "confirm";

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!confirmed || busy) return;
    setBusy(true);
    setError("");
    try { await onConfirm(); }
    catch (e) { setError((e as Error).message); setBusy(false); }
  }

  return <Modal title={title} onClose={close}>
    <form className="adm-stack" onSubmit={submit}>
      <p>{children} It can&apos;t be undone.</p>
      <Field label="Type Confirm to delete">
        <input value={typed} onChange={(e) => setTyped(e.target.value)} placeholder="Confirm" autoComplete="off" autoFocus />
      </Field>
      {error && <p className="adm-error" role="alert">{error}</p>}
      <div className="adm-task-nav">
        <button type="button" className="adm-btn" onClick={close}>Cancel</button>
        <button type="submit" className="adm-btn danger" disabled={!confirmed || busy}>{busy ? "Deleting…" : "Delete"}</button>
      </div>
    </form>
  </Modal>;
}
