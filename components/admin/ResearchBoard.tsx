"use client";

import { useEffect, useState, type FormEvent } from "react";
import { api, Empty, Icon } from "./ui";
import { ConfirmDelete } from "./ConfirmDelete";

export type ResearchLink = { id: string; url: string; kind: "youtube" | "article"; title: string; site: string; image: string; createdAt: number };

/** Content > Research: inspiration videos and articles, shown as thumbnail cards two to a row. */
export function ResearchBoard({ query, onCount }: { query: string; onCount?: (count: number) => void }) {
  const [links, setLinks] = useState<ResearchLink[] | null>(null);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const [addError, setAddError] = useState("");
  const [deleting, setDeleting] = useState<ResearchLink | null>(null);
  const [broken, setBroken] = useState<Set<string>>(() => new Set());

  useEffect(() => {
    let active = true;
    api<ResearchLink[]>("research").then((rows) => { if (active) { setLinks(rows); setError(""); } })
      .catch((e: Error) => { if (active) setError(e.message); });
    return () => { active = false; };
  }, [refresh]);

  useEffect(() => { if (links) onCount?.(links.length); }, [links, onCount]);

  async function add(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (busy || !link.trim()) return;
    setBusy(true);
    setAddError("");
    try {
      const saved = await api<ResearchLink>("research", { body: { link } });
      setLinks((current) => [saved, ...(current ?? [])]);
      setLink("");
    } catch (e) { setAddError((e as Error).message); }
    finally { setBusy(false); }
  }

  const term = query.trim().toLowerCase();
  const visible = links?.filter((item) => !term || [item.title, item.site, item.url].some((v) => v.toLowerCase().includes(term)));

  return (
    <section className="adm-research" aria-label="Research">
      <form className="adm-research-add" onSubmit={add}>
        <label className="adm-research-input"><Icon name="link" size={16} />
          <input type="text" inputMode="url" aria-label="Link to a YouTube video or article" placeholder="Paste a YouTube video or article link"
            value={link} onChange={(e) => setLink(e.target.value)} maxLength={1000} disabled={busy} />
        </label>
        <button type="submit" className="adm-btn primary" disabled={busy || !link.trim()}>
          {busy ? "Adding…" : <><Icon name="plus" size={15} /> Add</>}
        </button>
      </form>
      {addError && <p className="adm-error" role="alert">{addError}</p>}

      {error ? <div className="adm-card adm-project-empty">
        <p className="adm-error" role="alert">{error}</p>
        <button type="button" className="adm-btn sm" onClick={() => { setError(""); setRefresh((n) => n + 1); }}>Retry</button>
      </div> : !visible ? <div className="adm-research-grid" role="status" aria-label="Loading">
        {[0, 1].map((n) => <div className="adm-research-card" key={n}><div className="adm-research-thumb adm-skel" /></div>)}
      </div> : !visible.length ? <div className="adm-card flush">
        <Empty icon="link" title={links?.length ? "Nothing matches your search" : "No research yet"}>
          {!links?.length && "Paste a YouTube video or article link to save it as inspiration."}
        </Empty>
      </div> : <ul className="adm-research-grid">
        {visible.map((item) => <li className="adm-research-card" key={item.id}>
          <a href={item.url} target="_blank" rel="noopener noreferrer" className="adm-research-link">
            <span className={`adm-research-thumb kind-${item.kind}`}>
              {item.image && !broken.has(item.id)
                // eslint-disable-next-line @next/next/no-img-element
                ? <img src={item.image} alt="" loading="lazy" referrerPolicy="no-referrer"
                  onError={() => setBroken((s) => new Set(s).add(item.id))} />
                : <span className="adm-research-ph"><Icon name={item.kind === "youtube" ? "video" : "book"} size={26} /><small>{item.site}</small></span>}
              {item.kind === "youtube" && <span className="adm-research-play" aria-hidden><Icon name="play" size={16} /></span>}
            </span>
            <span className="adm-research-body">
              <b>{item.title}</b>
              <span className="adm-research-meta">
                <span className={`adm-research-kind kind-${item.kind}`}>{item.kind === "youtube" ? "YouTube" : "Article"}</span>
                <span className="adm-research-site">{item.site}</span>
              </span>
            </span>
          </a>
          <button type="button" className="adm-research-del" aria-label={`Remove ${item.title}`} title="Remove" onClick={() => setDeleting(item)}>
            <Icon name="trash" size={15} />
          </button>
        </li>)}
      </ul>}

      {deleting && <ConfirmDelete title="Remove this link?" close={() => setDeleting(null)} onConfirm={async () => {
        await api(`research/${deleting.id}`, { method: "DELETE" });
        setLinks((current) => current?.filter((item) => item.id !== deleting.id) ?? null);
        setDeleting(null);
      }}>This removes <b>{deleting.title}</b> from Research.</ConfirmDelete>}
    </section>
  );
}
