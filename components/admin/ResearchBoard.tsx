"use client";

import { useEffect, useState, type FormEvent, type KeyboardEvent, type ReactNode } from "react";
import { api, Empty, Icon } from "./ui";
import { ConfirmDelete } from "./ConfirmDelete";

export type ResearchPreview = { url: string; kind: "youtube" | "article"; title: string; site: string; image: string };
export type ResearchLink = ResearchPreview & { id: string; createdAt: number; videoId: string; videoTitle: string };

function ResearchCard({ item, onRemove, removeLabel, children }: {
  item: ResearchPreview;
  onRemove: () => void;
  removeLabel: string;
  children?: ReactNode;
}) {
  const [broken, setBroken] = useState(false);
  return <li className="adm-research-card">
    <a href={item.url} target="_blank" rel="noopener noreferrer" className="adm-research-link">
      <span className={`adm-research-thumb kind-${item.kind}`}>
        {item.image && !broken
          // eslint-disable-next-line @next/next/no-img-element
          ? <img src={item.image} alt="" loading="lazy" referrerPolicy="no-referrer" onError={() => setBroken(true)} />
          : <span className="adm-research-ph"><Icon name={item.kind === "youtube" ? "video" : "book"} size={24} /><small>{item.site}</small></span>}
        {item.kind === "youtube" && <span className="adm-research-play" aria-hidden><Icon name="play" size={14} /></span>}
      </span>
      <span className="adm-research-body">
        <b title={item.title}>{item.title}</b>
        <span className="adm-research-meta">
          <span className={`adm-research-kind kind-${item.kind}`}>{item.kind === "youtube" ? "YouTube" : "Article"}</span>
          <span className="adm-research-site">{item.site}</span>
        </span>
        {children}
      </span>
    </a>
    <button type="button" className="adm-research-del" aria-label={removeLabel} title="Remove" onClick={onRemove}>
      <Icon name="trash" size={14} />
    </button>
  </li>;
}

function LinkInput({ value, setValue, busy, add, compact }: { value: string; setValue: (v: string) => void; busy: boolean; add: () => void; compact?: boolean }) {
  return <div className={`adm-research-add${compact ? " compact" : ""}`}>
    <label className="adm-research-input"><Icon name="link" size={15} />
      <input type="text" inputMode="url" aria-label="Link to a YouTube video or article" placeholder="Paste a YouTube video or article link"
        value={value} onChange={(e) => setValue(e.target.value)} maxLength={1000} disabled={busy}
        onKeyDown={(e: KeyboardEvent<HTMLInputElement>) => { if (e.key === "Enter") { e.preventDefault(); add(); } }} />
    </label>
    <button type="button" className={`adm-btn primary${compact ? " sm" : ""}`} disabled={busy || !value.trim()} onClick={add}>
      {busy ? "Adding…" : <><Icon name="plus" size={15} /> Add</>}
    </button>
  </div>;
}

/** Content > Research: every inspiration link, five cards to a row. */
export function ResearchBoard({ query, onCount }: { query: string; onCount?: (count: number) => void }) {
  const [links, setLinks] = useState<ResearchLink[] | null>(null);
  const [error, setError] = useState("");
  const [refresh, setRefresh] = useState(0);
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const [addError, setAddError] = useState("");
  const [deleting, setDeleting] = useState<ResearchLink | null>(null);

  useEffect(() => {
    let active = true;
    api<ResearchLink[]>("research").then((rows) => { if (active) { setLinks(rows); setError(""); } })
      .catch((e: Error) => { if (active) setError(e.message); });
    return () => { active = false; };
  }, [refresh]);

  useEffect(() => { if (links) onCount?.(links.length); }, [links, onCount]);

  async function add(event?: FormEvent) {
    event?.preventDefault();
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
  const visible = links?.filter((item) => !term || [item.title, item.site, item.url, item.videoTitle].some((v) => v.toLowerCase().includes(term)));

  return (
    <section className="adm-research" aria-label="Research">
      <LinkInput value={link} setValue={setLink} busy={busy} add={() => void add()} />
      {addError && <p className="adm-error" role="alert">{addError}</p>}

      {error ? <div className="adm-card adm-project-empty">
        <p className="adm-error" role="alert">{error}</p>
        <button type="button" className="adm-btn sm" onClick={() => { setError(""); setRefresh((n) => n + 1); }}>Retry</button>
      </div> : !visible ? <div className="adm-research-grid board" role="status" aria-label="Loading">
        {[0, 1, 2, 3, 4].map((n) => <div className="adm-research-card" key={n}><div className="adm-research-thumb adm-skel" /></div>)}
      </div> : !visible.length ? <div className="adm-card flush">
        <Empty icon="link" title={links?.length ? "Nothing matches your search" : "No research yet"}>
          {!links?.length && "Paste a YouTube video or article link to save it as inspiration."}
        </Empty>
      </div> : <ul className="adm-research-grid board">
        {visible.map((item) => <ResearchCard key={item.id} item={item} removeLabel={`Remove ${item.title}`} onRemove={() => setDeleting(item)}>
          {item.videoTitle && <span className="adm-research-for"><Icon name="video" size={12} /> {item.videoTitle}</span>}
        </ResearchCard>)}
      </ul>}

      {deleting && <ConfirmDelete title="Remove this link?" close={() => setDeleting(null)} onConfirm={async () => {
        await api(`research/${deleting.id}`, { method: "DELETE" });
        setLinks((current) => current?.filter((item) => item.id !== deleting.id) ?? null);
        setDeleting(null);
      }}>This removes <b>{deleting.title}</b> from Research.</ConfirmDelete>}
    </section>
  );
}

/** Saves links that were added to a new video before it existed. */
export async function saveVideoResearch(videoId: string, pending: ResearchPreview[]) {
  for (const item of [...pending].reverse()) await api("research", { body: { link: item.url, video: videoId } });
}

/**
 * Research inside the video popup, two cards to a row. For a saved video each
 * link is saved straight away; for a new one they wait in `pending` until the
 * video is added.
 */
export function VideoResearch({ videoId, pending, setPending }: {
  videoId?: string;
  pending: ResearchPreview[];
  setPending: (items: ResearchPreview[]) => void;
}) {
  const [links, setLinks] = useState<ResearchLink[] | null>(videoId ? null : []);
  const [link, setLink] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!videoId) return;
    let active = true;
    api<ResearchLink[]>(`research?video=${encodeURIComponent(videoId)}`).then((rows) => { if (active) setLinks(rows); })
      .catch((e: Error) => { if (active) { setLinks([]); setError(e.message); } });
    return () => { active = false; };
  }, [videoId]);

  async function add() {
    if (busy || !link.trim()) return;
    setBusy(true);
    setError("");
    try {
      if (videoId) {
        const saved = await api<ResearchLink>("research", { body: { link, video: videoId } });
        setLinks((current) => [saved, ...(current ?? [])]);
      } else {
        setPending([await api<ResearchPreview>("research/preview", { body: { link } }), ...pending]);
      }
      setLink("");
    } catch (e) { setError((e as Error).message); }
    finally { setBusy(false); }
  }

  async function remove(item: ResearchLink) {
    setError("");
    try {
      await api(`research/${item.id}`, { method: "DELETE" });
      setLinks((current) => current?.filter((row) => row.id !== item.id) ?? null);
    } catch (e) { setError((e as Error).message); }
  }

  const items: (ResearchPreview & { id?: string })[] = videoId ? links ?? [] : pending;

  return <fieldset className="adm-video-research">
    <legend>Research {items.length > 0 && <span className="adm-sponsor-stage-count">{items.length}</span>}</legend>
    <LinkInput value={link} setValue={setLink} busy={busy} add={() => void add()} compact />
    {error && <p className="adm-error" role="alert">{error}</p>}
    {videoId && !links ? <div className="adm-research-grid" role="status" aria-label="Loading">
      {[0, 1].map((n) => <div className="adm-research-card" key={n}><div className="adm-research-thumb adm-skel" /></div>)}
    </div> : items.length > 0 ? <ul className="adm-research-grid">
      {items.map((item, index) => <ResearchCard key={item.id ?? `${item.url}-${index}`} item={item} removeLabel={`Remove ${item.title}`}
        onRemove={() => item.id ? void remove(item as ResearchLink) : setPending(pending.filter((_, i) => i !== index))} />)}
    </ul> : <p className="adm-research-hint">Save YouTube videos or articles that inspire this video.</p>}
  </fieldset>;
}
