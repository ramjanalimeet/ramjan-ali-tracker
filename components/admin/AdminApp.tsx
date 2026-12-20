"use client";

import { useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { BlogsView } from "./BlogsView";
import { ContactsView } from "./ContactsView";
import { EarningsView } from "./EarningsView";
import { ProjectsView } from "./ProjectsView";
import { WorkspaceRecordsView } from "./WorkspaceRecordsView";
import { ContentEarningsView } from "./ContentEarningsView";
import { LoansView } from "./LoansView";
import { GoalsView } from "./GoalsView";
import { BanksView } from "./BanksView";
import { DocumentsView } from "./DocumentsView";
import { WORKSPACE_PAGES, type WorkspacePage } from "@/lib/workspace-records";
import { MeetingsView } from "./MeetingsView";
import { InboxView } from "./InboxView";
import { OverviewView } from "./OverviewView";
import { SettingsModal, type SettingsTab } from "./SettingsModal";
import type { EarningsEntry, Project } from "@/lib/projects";
import type { Account, Overview, View } from "./types";
import { api, Icon, PageBoundary, prefetch } from "./ui";

const MAIN_NAV: { id: View; label: string; icon: string }[] = [
  { id: "overview", label: "Overview", icon: "home" },
  { id: "inbox", label: "Leads", icon: "inbox" },
  { id: "meetings", label: "Meetings", icon: "calendar" },
  { id: "blogs", label: "Blogs", icon: "book" },
  { id: "contacts", label: "Contacts", icon: "users" },
];
const NAV_GROUPS = [
  { title: "Project Management", items: [
    { id: "projects", label: "Projects", icon: "folder" },
    { id: "earnings", label: "Earnings", icon: "form" },
  ] },
  { title: "YouTube Management", items: [
    { id: "youtube-content", label: "Content", icon: "book" },
    { id: "sponsorship", label: "Content Earnings", icon: "sparkle" },
  ] },
  { title: "Personal Information", items: [
    { id: "goals", label: "Goals", icon: "target" },
    { id: "loans", label: "Lend & Borrow", icon: "swap" },
    { id: "banks", label: "Banks & Accounts", icon: "bank" },
    { id: "documents", label: "Documents", icon: "file" },
  ] },
] as const;
const NAV: { id: View; label: string; icon: string }[] = [...MAIN_NAV, ...NAV_GROUPS.flatMap(({ items }) => [...items])];
/** Data each page opens with, loaded early when the pointer rests on its link. */
const PAGE_DATA: Partial<Record<string, string[]>> = {
  overview: ["overview"], projects: ["projects"], earnings: ["earnings", "earnings/recurring"], meetings: ["meetings"], blogs: ["blogs"],
  goals: ["vault/goals"], loans: ["workspace/money-paid", "workspace/money-owed"], banks: ["vault/banks"],
  documents: ["vault/documents", "vault/folders"], "youtube-content": ["workspace/youtube-content"], sponsorship: ["workspace/sponsorship"],
};
const warm = (id: string) => PAGE_DATA[id]?.forEach(prefetch);
/** Pages that get their own tab on phones; everything else sits under More. */
const TABS: View[] = ["overview", "inbox", "projects", "goals"];

export interface AppCtx {
  accounts: Account[];
  reloadAccounts: () => Promise<void>;
  openSettings: (tab?: SettingsTab) => void;
  go: (v: View) => void;
  toast: (msg: string, kind?: "ok" | "error") => void;
  refreshBadge: () => void;
}

type InitialData =
  | { view: "overview"; overview: Promise<Overview> }
  | { view: "projects"; projects: Promise<Project[]> }
  | { view: "earnings"; earnings: Promise<EarningsEntry[]>; recurring: Promise<{ monthlyCents: number }> };

function preload<T>(path: string) {
  const request = api<T>(path);
  // The destination will handle errors once the session check finishes.
  void request.catch(() => {});
  return request;
}

const UNTITLED_VIEWS: string[] = ["loans", "banks", "documents"];

export function AdminApp() {
  const [authed, setAuthed] = useState<boolean | null>(null);

  const [initial, setInitial] = useState<InitialData>();
  const clearInitial = useCallback(() => setInitial(undefined), []);

  useEffect(() => {
    let active = true;
    const view = viewFromHash();
    const session = api("me");
    if (view === "overview") setInitial({ view, overview: preload<Overview>("overview") });
    if (view === "projects") setInitial({ view, projects: preload<Project[]>("projects") });
    if (view === "earnings") setInitial({
      view, earnings: preload<EarningsEntry[]>("earnings"), recurring: preload<{ monthlyCents: number }>("earnings/recurring"),
    });
    const out = () => {
      active = false;
      setInitial(undefined);
      setAuthed(false);
    };
    session.then(() => {
      if (active) setAuthed(true);
    }).catch(() => {
      if (active) out();
    });
    window.addEventListener("admin:logout", out);
    return () => {
      active = false;
      window.removeEventListener("admin:logout", out);
    };
  }, []);

  if (authed === false) return <Login onDone={() => setAuthed(true)} />;
  return <Shell ready={authed === true} initial={initial} clearInitial={clearInitial} />;
}

function Login({ onDone }: { onDone: () => void }) {
  const [password, setPassword] = useState("");
  const [passwordVisible, setPasswordVisible] = useState(false);
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);
  return (
    <div className="adm-login">
      <form
        className="adm-login-card"
        onSubmit={async (e) => {
          e.preventDefault();
          setBusy(true);
          setError("");
          try {
            await api("login", { body: { password } });
            onDone();
          } catch (err) {
            setError((err as Error).message);
          } finally {
            setBusy(false);
          }
        }}
      >
        <div className="adm-ws-logo big">R</div>
        <h1>Ramjan Ali</h1>
        <p>Sign in to your workspace</p>
        <div className="adm-login-password">
          <input
            type={passwordVisible ? "text" : "password"}
            autoFocus
            autoComplete="current-password"
            spellCheck={false}
            autoCapitalize="none"
            aria-label="Password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
          />
          <button
            type="button"
            aria-label={passwordVisible ? "Hide password" : "Show password"}
            onClick={() => setPasswordVisible((visible) => !visible)}
          >
            <Icon name={passwordVisible ? "eye-off" : "eye"} size={18} />
          </button>
        </div>
        {error && <div className="adm-error">{error}</div>}
        <button className="adm-btn primary block" disabled={busy || !password}>
          {busy ? "Signing in…" : "Continue"}
        </button>
      </form>
    </div>
  );
}

function viewFromHash(): View {
  if (typeof window === "undefined") return "overview";
  const hash = window.location.hash.slice(1);
  if (hash === "money-paid" || hash === "money-owed") return "loans";
  if (hash === "task") return "youtube-content";
  return NAV.find((item) => item.id === hash)?.id ?? "overview";
}

function Shell({ ready, initial, clearInitial }: { ready: boolean; initial?: InitialData; clearInitial: () => void }) {
  const [view, setView] = useState<View | null>(null);
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [unread, setUnread] = useState(0);
  const [settings, setSettings] = useState<SettingsTab | null>(null);
  const [toasts, setToasts] = useState<{ id: number; msg: string; kind: string }[]>([]);
  const [navOpen, setNavOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const [more, setMore] = useState(false);
  // Phone layout: the compact top bar fades in once the large page title scrolls away.
  const [scrolled, setScrolled] = useState(false);
  const unreadRef = useRef<number | null>(null);
  const badgeRequest = useRef(0);

  const toast = useCallback((msg: string, kind: "ok" | "error" = "ok") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, msg, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === "error" ? 6000 : 3000);
  }, []);

  const reloadAccounts = useCallback(async () => {
    setAccounts(await api<Account[]>("accounts"));
  }, []);

  const refreshBadge = useCallback(() => {
    const request = ++badgeRequest.current;
    api<{ unread: number }>("inbox/unread-count")
      .then((o) => {
        if (request !== badgeRequest.current || unreadRef.current === o.unread) return;
        const previous = unreadRef.current;
        if (previous !== null && o.unread > previous) {
          const added = o.unread - previous;
          toast(`${added === 1 ? "New message" : `${added} new messages`} in Leads`);
          if (document.visibilityState !== "visible" && "Notification" in window && Notification.permission === "granted") {
            new Notification("New lead", { body: added === 1 ? "A client sent you a new message." : `${added} clients sent new messages.`, icon: "/assets/ramjan-ali-avatar.webp" });
          }
        }
        unreadRef.current = o.unread;
        setUnread(o.unread);
        document.title = o.unread ? `(${o.unread}) Leads · Ramjan Ali` : "Ramjan Ali · Admin";
      })
      .catch(() => {});
  }, [toast]);

  useLayoutEffect(() => {
    // Keep a dashboard entry behind its views, so Back never drops directly
    // into the public site after arriving at /admin.
    if (!history.state?.adminView && !history.state?.adminBoundary) {
      const firstView = viewFromHash();
      history.replaceState({ ...history.state, adminBoundary: true }, "", "#overview");
      history.pushState({ ...history.state, adminBoundary: false, adminView: firstView }, "", `#${firstView}`);
    }
    const fromHash = () => {
      const h = location.hash.slice(1);
      if (h === "settings") setSettings("email");
      setView((current) => h === "settings" && current ? current : viewFromHash());
    };
    fromHash();
    const navigateFromHash = () => {
      if (location.hash !== "#settings") clearInitial();
      fromHash();
    };
    const onBack = (event: PopStateEvent) => {
      if (event.state?.adminBoundary) {
        history.pushState({ ...event.state, adminBoundary: false, adminView: "overview" }, "", "#overview");
      }
      navigateFromHash();
    };
    window.addEventListener("hashchange", navigateFromHash);
    window.addEventListener("popstate", onBack);
    return () => {
      window.removeEventListener("hashchange", navigateFromHash);
      window.removeEventListener("popstate", onBack);
    };
  }, [clearInitial]);

  useEffect(() => {
    if (!ready) return;
    reloadAccounts().catch(() => {});
    refreshBadge();
    // Check for new leads every 10s (every 30s while the tab is in the background), and at once on return.
    let hiddenTicks = 0;
    const t = setInterval(() => {
      if (document.visibilityState === "visible" || ++hiddenTicks % 3 === 0) refreshBadge();
    }, 10_000);
    const onVisible = () => { if (document.visibilityState === "visible") refreshBadge(); };
    document.addEventListener("visibilitychange", onVisible);
    return () => {
      ++badgeRequest.current;
      clearInterval(t);
      document.removeEventListener("visibilitychange", onVisible);
    };
  }, [ready, reloadAccounts, refreshBadge]);

  useLayoutEffect(() => {
    window.scrollTo({ top: 0, behavior: "instant" });
  }, [view]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 48);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!more) return;
    const key = (e: KeyboardEvent) => { if (e.key === "Escape") setMore(false); };
    document.addEventListener("keydown", key);
    return () => document.removeEventListener("keydown", key);
  }, [more]);

  const go = (v: View) => {
    if (v !== view) clearInitial();
    setView(v);
    setNavOpen(false);
    setMore(false);
    if (v !== view) history.pushState({ ...history.state, adminBoundary: false, adminView: v }, "", `#${v}`);
    if (v === "inbox" && "Notification" in window && Notification.permission === "default") void Notification.requestPermission();
  };

  const ctx: AppCtx = { accounts, reloadAccounts, openSettings: (t) => setSettings(t ?? "email"), go, toast, refreshBadge };
  const current = NAV.find((n) => n.id === view);
  const workspacePage = WORKSPACE_PAGES.find((page): page is WorkspacePage => page === view);
  const widePage = view === "inbox" || view === "blogs" || view === "contacts" || view === "goals" || view === "loans" || view === "banks" || view === "documents" || view === "projects" || view === "earnings" || view === "meetings" || workspacePage;

  return (
    <div className={`adm${navOpen ? " nav-open" : ""}${scrolled ? " scrolled" : ""}`}>
      <aside className="adm-side" inert={!ready}>
        <div className="adm-ws-wrap">
          <button className="adm-ws" onClick={() => setMenu((m) => !m)} aria-expanded={menu}>
            <span className="adm-ws-logo">R</span>
            <span className="adm-ws-name">Ramjan Ali</span>
            <Icon name="chevron" size={15} />
          </button>
          {menu && (
            <div className="adm-menu" onMouseLeave={() => setMenu(false)}>
              <a href="/" target="_blank" rel="noopener">
                <Icon name="globe" size={16} /> Open website
              </a>
              <button
                onClick={async () => {
                  await api("logout", { body: {} }).catch(() => {});
                  location.reload();
                }}
              >
                <Icon name="logout" size={16} /> Sign out
              </button>
            </div>
          )}
        </div>
        <nav className="adm-nav">
          {MAIN_NAV.map((n) => (
            <button key={n.id} className={`adm-nav-item${view === n.id ? " active" : ""}`} onPointerEnter={() => warm(n.id)} onFocus={() => warm(n.id)} onClick={() => go(n.id)}>
              <Icon name={n.icon} />
              <span>{n.label}</span>
              {n.id === "inbox" && unread > 0 && <span className="adm-badge">{unread > 99 ? "99+" : unread}</span>}
            </button>
          ))}
          {NAV_GROUPS.map(({ title, items }) => (
            <div key={title} className="adm-project-nav" role="group" aria-label={title}>
              <p>{title}</p>
              {items.map((item) => <button key={item.id} className={`adm-nav-item${view === item.id ? " active" : ""}`}
                aria-current={view === item.id ? "page" : undefined} onPointerEnter={() => warm(item.id)} onFocus={() => warm(item.id)} onClick={() => go(item.id)}>
                <Icon name={item.icon} /><span>{item.label}</span>
              </button>)}
            </div>
          ))}
        </nav>
        <div className="adm-side-foot">
          <button className="adm-nav-item" onClick={() => setSettings("email")}>
            <Icon name="settings" />
            <span>Settings</span>
          </button>
        </div>
      </aside>
      <div className="adm-scrim" onClick={() => setNavOpen(false)} />

      <nav className="adm-tabbar" aria-label="Main" inert={!ready}>
        {TABS.map((id) => {
          const item = NAV.find((n) => n.id === id)!;
          return <button key={id} type="button" className={view === id && !more ? "active" : ""} aria-current={view === id ? "page" : undefined} onClick={() => go(id)}>
            <Icon name={item.icon} /><span>{item.label}</span>
            {id === "inbox" && unread > 0 && <b className="adm-badge">{unread > 99 ? "99+" : unread}</b>}
          </button>;
        })}
        <button type="button" className={more || (view && !TABS.includes(view)) ? "active" : ""} aria-expanded={more} onClick={() => setMore((m) => !m)}>
          <Icon name="menu" /><span>More</span>
        </button>
      </nav>
      {more && <div className="adm-sheet-backdrop" onClick={() => setMore(false)}>
        <div className="adm-sheet" role="dialog" aria-modal="true" aria-label="All pages" onClick={(e) => e.stopPropagation()}>
          <span className="adm-sheet-grip" aria-hidden />
          <div className="adm-sheet-group">
            <p>Main</p>
            <div className="adm-sheet-grid">{MAIN_NAV.map((n) => <button key={n.id} type="button" className={view === n.id ? "active" : ""} onClick={() => go(n.id)}>
              <Icon name={n.icon} /><span>{n.label}</span>{n.id === "inbox" && unread > 0 && <b className="adm-badge">{unread}</b>}</button>)}</div>
          </div>
          {NAV_GROUPS.map(({ title, items }) => <div className="adm-sheet-group" key={title}>
            <p>{title}</p>
            <div className="adm-sheet-grid">{items.map((n) => <button key={n.id} type="button" className={view === n.id ? "active" : ""} onClick={() => go(n.id)}>
              <Icon name={n.icon} /><span>{n.label}</span></button>)}</div>
          </div>)}
          <div className="adm-sheet-foot">
            <button type="button" onClick={() => { setMore(false); setSettings("email"); }}><Icon name="settings" size={17} /> Settings</button>
            <a href="/" target="_blank" rel="noopener"><Icon name="globe" size={17} /> Website</a>
            <button type="button" onClick={async () => { await api("logout", { body: {} }).catch(() => {}); location.reload(); }}><Icon name="logout" size={17} /> Sign out</button>
          </div>
        </div>
      </div>}

      <div className="adm-main">
        <div className="adm-topbar">
          <button className="adm-icon-btn adm-burger" disabled={!ready} onClick={() => setNavOpen(true)} aria-label="Menu">
            <Icon name="menu" />
          </button>
          {current && <span className="adm-crumb">
            <Icon name={current.icon} size={16} /> {current.label}
          </span>}
        </div>
        <div className={`adm-page${widePage ? " adm-project-page-wrap" : ""}`}>
          {!ready && <span className="adm-boot-label" role="status">Loading workspace…</span>}
          {/* These pages have no heading of their own; on phones they get the same large title as the rest. */}
          {ready && current && UNTITLED_VIEWS.includes(current.id) && <h1 className="adm-m-title">{current.label}</h1>}
          {ready && <PageBoundary page={view ?? ""}>
            {view === "overview" && <OverviewView ctx={ctx} initial={initial?.view === "overview" ? initial.overview : undefined} />}
            {view === "inbox" && <InboxView key="inbox" ctx={ctx} />}
            {view === "meetings" && <MeetingsView onSetup={() => ctx.openSettings("website")} />}
            {view === "blogs" && <BlogsView ctx={ctx} />}
            {view === "contacts" && <ContactsView ctx={ctx} />}
            {view === "goals" && <GoalsView />}
            {view === "loans" && <LoansView />}
            {view === "banks" && <BanksView />}
            {view === "documents" && <DocumentsView />}
            {view === "projects" && <ProjectsView initial={initial?.view === "projects" ? initial.projects : undefined} />}
            {view === "earnings" && <EarningsView initial={initial?.view === "earnings" ? initial : undefined} />}
            {workspacePage === "sponsorship" ? <ContentEarningsView /> : workspacePage && <WorkspaceRecordsView key={workspacePage} page={workspacePage} />}
          </PageBoundary>}
        </div>
      </div>

      {ready && settings && (
        <SettingsModal
          ctx={ctx}
          initial={settings}
          onClose={() => {
            setSettings(null);
            if (location.hash === "#settings") history.replaceState({ ...history.state, adminView: view ?? "overview" }, "", `#${view ?? "overview"}`);
          }}
        />
      )}

      <div className="adm-toasts" aria-live="polite">
        {toasts.map((t) => (
          <div key={t.id} className={`adm-toast ${t.kind}`}>
            {t.kind === "ok" ? <Icon name="check" size={16} /> : <Icon name="x" size={16} />} {t.msg}
          </div>
        ))}
      </div>
    </div>
  );
}
