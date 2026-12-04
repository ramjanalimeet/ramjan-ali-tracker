"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { BlogsView } from "./BlogsView";
import { ContactsView } from "./ContactsView";
import { EmailMarketingView, MARKETING_PAGES, type MarketingPage } from "./EmailMarketingView";
import { InboxView } from "./InboxView";
import { OverviewView } from "./OverviewView";
import { MarketingMailboxes, SettingsModal, type SettingsTab } from "./SettingsModal";
import type { Account, View } from "./types";
import { api, Icon, Modal } from "./ui";

const MAIN_NAV: { id: View; label: string; icon: string }[] = [
  { id: "overview", label: "Overview", icon: "home" },
  { id: "inbox", label: "Inbox", icon: "inbox" },
  { id: "blogs", label: "Blogs", icon: "book" },
  { id: "contacts", label: "Contacts", icon: "users" },
];

const NAV = [...MAIN_NAV, ...MARKETING_PAGES];

export interface AppCtx {
  accounts: Account[];
  reloadAccounts: () => Promise<void>;
  openMarketingSettings: () => void;
  openSettings: (tab?: SettingsTab) => void;
  go: (v: View) => void;
  toast: (msg: string, kind?: "ok" | "error") => void;
  refreshBadge: () => void;
}

export function AdminApp() {
  const [authed, setAuthed] = useState<boolean | null>(null);

  useEffect(() => {
    api("me")
      .then(() => setAuthed(true))
      .catch(() => setAuthed(false));
    const out = () => setAuthed(false);
    window.addEventListener("admin:logout", out);
    return () => window.removeEventListener("admin:logout", out);
  }, []);

  if (authed === null) return <div className="adm-boot" />;
  if (!authed) return <Login onDone={() => setAuthed(true)} />;
  return <Shell />;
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

function Shell() {
  const [view, setView] = useState<View>("overview");
  const [accounts, setAccounts] = useState<Account[]>([]);
  const [unread, setUnread] = useState(0);
  const [marketingSettings, setMarketingSettings] = useState(false);
  const [settings, setSettings] = useState<SettingsTab | null>(null);
  const [toasts, setToasts] = useState<{ id: number; msg: string; kind: string }[]>([]);
  const [navOpen, setNavOpen] = useState(false);
  const [menu, setMenu] = useState(false);
  const unreadRef = useRef<number | null>(null);

  const toast = useCallback((msg: string, kind: "ok" | "error" = "ok") => {
    const id = Date.now() + Math.random();
    setToasts((t) => [...t, { id, msg, kind }]);
    setTimeout(() => setToasts((t) => t.filter((x) => x.id !== id)), kind === "error" ? 6000 : 3000);
  }, []);

  const reloadAccounts = useCallback(async () => {
    setAccounts(await api<Account[]>("accounts"));
  }, []);

  const refreshBadge = useCallback(() => {
    api<{ unread: number }>("overview")
      .then((o) => {
        const previous = unreadRef.current;
        if (previous !== null && o.unread > previous) {
          const added = o.unread - previous;
          toast(`${added === 1 ? "New message" : `${added} new messages`} in Inbox`);
          if (document.visibilityState !== "visible" && "Notification" in window && Notification.permission === "granted") {
            new Notification("New inbox message", { body: added === 1 ? "A client sent you a new message." : `${added} clients sent new messages.`, icon: "/assets/ramjan-ali-avatar.webp" });
          }
        }
        unreadRef.current = o.unread;
        setUnread(o.unread);
        document.title = o.unread ? `(${o.unread}) Inbox · Ramjan Ali` : "Ramjan Ali · Admin";
      })
      .catch(() => {});
  }, [toast]);

  useEffect(() => {
    const fromHash = () => {
      const h = location.hash.slice(1);
      const match = NAV.find((item) => item.id === h);
      if (match) setView(match.id);
      if (["email-scheduled", "email-sent", "email-templates"].includes(h)) setView("email-outbox");
      if (h === "email-settings") { setView("email-leads"); setMarketingSettings(true); }
      if (location.hash === "#settings") setSettings("email");
    };
    fromHash();
    window.addEventListener("hashchange", fromHash);
    reloadAccounts().catch(() => {});
    refreshBadge();
    const t = setInterval(refreshBadge, 5_000);
    return () => {
      window.removeEventListener("hashchange", fromHash);
      clearInterval(t);
    };
  }, [reloadAccounts, refreshBadge]);

  const go = (v: View) => {
    setView(v);
    setNavOpen(false);
    history.replaceState(null, "", `#${v}`);
    if (v === "inbox" && "Notification" in window && Notification.permission === "default") void Notification.requestPermission();
  };

  const ctx: AppCtx = { accounts, reloadAccounts, openMarketingSettings: () => setMarketingSettings(true), openSettings: (t) => setSettings(t ?? "email"), go, toast, refreshBadge };
  const current = NAV.find((n) => n.id === view)!;
  const marketing = MARKETING_PAGES.some(({ id }) => id === view);

  return (
    <div className={`adm${navOpen ? " nav-open" : ""}`}>
      <aside className="adm-side">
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
            <button key={n.id} className={`adm-nav-item${view === n.id ? " active" : ""}`} onClick={() => go(n.id)}>
              <Icon name={n.icon} />
              <span>{n.label}</span>
              {n.id === "inbox" && unread > 0 && <span className="adm-badge">{unread > 99 ? "99+" : unread}</span>}
            </button>
          ))}
          <button className={`adm-nav-item adm-marketing-mobile${marketing ? " active" : ""}`} onClick={() => go("email-leads")}>
            <Icon name="mail" /><span>Email</span>
          </button>
          <div className="adm-marketing-nav" aria-label="Email Marketing">
            <p>Email Marketing</p>
            {MARKETING_PAGES.map((item) => (
              <button key={item.id} className={`adm-nav-item${view === item.id ? " active" : ""}`}
                aria-current={view === item.id ? "page" : undefined} onClick={() => go(item.id)}>
                <Icon name={item.icon} /><span>{item.label}</span>
              </button>
            ))}
            <button className="adm-nav-item" onClick={ctx.openMarketingSettings}><Icon name="settings" /><span>Email Settings</span></button>
          </div>
        </nav>
        <div className="adm-side-foot">
          <button className="adm-nav-item" onClick={() => setSettings("email")}>
            <Icon name="settings" />
            <span>Settings</span>
          </button>
        </div>
      </aside>
      <div className="adm-scrim" onClick={() => setNavOpen(false)} />

      <div className="adm-main">
        <div className="adm-topbar">
          <button className="adm-icon-btn adm-burger" onClick={() => setNavOpen(true)} aria-label="Menu">
            <Icon name="menu" />
          </button>
          <span className="adm-crumb">
            <Icon name={current.icon} size={16} /> {current.label}
          </span>
        </div>
        {marketing && (
          <nav className="adm-marketing-tabs" aria-label="Email Marketing">
            {MARKETING_PAGES.map((item) => (
              <button key={item.id} className={`adm-chip${view === item.id ? " on" : ""}`}
                aria-current={view === item.id ? "page" : undefined} onClick={() => go(item.id)}>{item.label}</button>
            ))}
            <button className="adm-chip" onClick={ctx.openMarketingSettings}>Email Settings</button>
          </nav>
        )}
        <div className="adm-page">
          {view === "overview" && <OverviewView ctx={ctx} />}
          {view === "inbox" && <InboxView key="inbox" ctx={ctx} />}
          {view === "blogs" && <BlogsView ctx={ctx} />}
          {view === "contacts" && <ContactsView ctx={ctx} />}
          {view === "email-inbox" && <InboxView key="email-inbox" ctx={ctx} marketing />}
          {view !== "email-inbox" && marketing && <EmailMarketingView key={view} ctx={ctx} page={view as MarketingPage} />}
        </div>
      </div>

      {marketingSettings && (
        <Modal title="Email Settings" onClose={() => {
          setMarketingSettings(false);
          if (location.hash === "#email-settings") history.replaceState(null, "", `#${view}`);
        }} wide>
          <MarketingMailboxes ctx={ctx} />
        </Modal>
      )}

      {settings && (
        <SettingsModal
          ctx={ctx}
          initial={settings}
          onClose={() => {
            setSettings(null);
            if (location.hash === "#settings") history.replaceState(null, "", `#${view}`);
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
