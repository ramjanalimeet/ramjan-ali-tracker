import { EDITORIAL_QUEUE } from "../lib/editorial-queue";
import { editorialSlots } from "../lib/editorial-slots";
import { CLOUDFLARE_FROM, sendCloudflareMail } from "./cloudflare-mail";
import { POSTS } from "../lib/posts";
// The dashboard's backend: one Durable Object with a SQLite database holding
// accounts, contacts, outreach campaigns, the inbox, bookings
// and settings. Every /api/admin request, the public lead/booking webhooks and
// the 5-minute cron all run here.
import { DurableObject } from "cloudflare:workers";
import { aiWrite } from "./ai";
import { fetchNewMail, sendMail, testEmail, withDefaults, type EmailConfig } from "./mail";
import {
  EMAIL_RE,
  addrOf,
  b64,
  cleanReplyBody,
  err,
  errMsg,
  hashPassword,
  hex,
  hmac,
  fromB64,
  json,
  nameOf,
  now,
  parseCookies,
  safeEqual,
  startOfDay,
  stripHtml,
  uid,
  verifyPassword,
} from "./util";

export interface Env {
  ADMIN_STORE: DurableObjectNamespace<AdminStore>;
  /** Optional: overrides the dashboard password (set as a Worker secret). */
  ADMIN_PASSWORD?: string;
  LEAD_NOTIFY_EMAIL?: string;
  EMAIL?: SendEmail;
  CLOUDFLARE_LEAD_MAIL?: string;
}

// Default password hash (PBKDF2). Change the password from Settings, or set
// the ADMIN_PASSWORD secret in Cloudflare.
const DEFAULT_PASSWORD_HASH = "pbkdf2$100000$YWiHgA9TjAMol/TX0crtuQ==$mCWWefDX1fhuhtKnSjXfZO2TZq8ID4mf6J3jeOgg5iM=";
const COOKIE = "ra_admin";
const DAY = 86_400_000;
const RESEND_INBOUND_ADDRESS = "0ca11aba@selumelol.resend.app";
const SECRET_KEYS = ["password", "resendKey", "resendWebhookSecret", "apiKey", "apiSecret", "accessToken", "accessSecret", "token", "refreshToken"];

type Row = Record<string, SqlStorageValue>;
type MessageRow = Row & { id: string; contact_id: string; channel: string };

interface Step {
  delayDays: number;
  subject: string;
  body: string;
}

interface Campaign {
  id: string;
  name: string;
  steps: Step[];
  accountIds: string[];
  dailyLimit: number;
  status: "draft" | "active" | "paused";
  autoSources: string[];
  startHour: number;
  endHour: number;
  weekdaysOnly: boolean;
  createdAt: number;
}

// Delimited files and spreadsheet clipboard rows can quote cells with embedded line breaks.
function delimitedLeadRows(input: string, separator: "," | "\t"): string[][] {
  const rows: string[][] = [];
  const cell = separator === ","
    ? /(?:"((?:[^"]|"")*)"|([^",\r\n]*))(,|\r\n|\r|\n|$)/y
    : /(?:"((?:[^"]|"")*)"|([^"\t\r\n]*))(\t|\r\n|\r|\n|$)/y;
  input = input.replace(/^\uFEFF/, "");
  let row: string[] = [];
  while (cell.lastIndex < input.length) {
    const match = cell.exec(input);
    if (!match) throw new Error("Invalid delimited lead data");
    const [, quoted, plain, delimiter] = match;
    row.push((quoted === undefined ? plain : quoted.replaceAll('""', '"')).trim());
    if (delimiter === separator) continue;
    if (row.some(Boolean)) rows.push(row);
    row = [];
  }
  if (row.some(Boolean)) rows.push(row);
  if (rows[0]?.[0].toLowerCase() === "email") rows.shift();
  return rows;
}

const EMAIL_ADDRESS = /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9.-]+\.[a-z]{2,}$/i;
const RESERVED_BLOG_SLUGS = new Set(["local-seo", "google-maps", "technical-seo", "content-seo", "seo-strategy"]);

const SCHEMA = `
CREATE TABLE IF NOT EXISTS settings (key TEXT PRIMARY KEY, value TEXT);
CREATE TABLE IF NOT EXISTS accounts (
  id TEXT PRIMARY KEY, kind TEXT, platform TEXT, label TEXT, config TEXT,
  status TEXT DEFAULT 'ok', last_error TEXT, created_at INTEGER);
CREATE TABLE IF NOT EXISTS contacts (
  id TEXT PRIMARY KEY, email TEXT UNIQUE, name TEXT, company TEXT, website TEXT, phone TEXT,
  source TEXT, status TEXT DEFAULT 'new', notes TEXT, created_at INTEGER, updated_at INTEGER);
CREATE TABLE IF NOT EXISTS campaigns (id TEXT PRIMARY KEY, data TEXT, created_at INTEGER);
CREATE TABLE IF NOT EXISTS enrollments (
  id TEXT PRIMARY KEY, campaign_id TEXT, contact_id TEXT, step INTEGER DEFAULT 0, next_at INTEGER,
  account_id TEXT, thread_id TEXT, thread_subject TEXT, status TEXT DEFAULT 'active',
  attempts INTEGER DEFAULT 0, last_error TEXT, created_at INTEGER, UNIQUE(campaign_id, contact_id));
CREATE INDEX IF NOT EXISTS enr_due ON enrollments(status, next_at);
CREATE TABLE IF NOT EXISTS messages (
  id TEXT PRIMARY KEY, direction TEXT, channel TEXT, account_id TEXT, contact_id TEXT, campaign_id TEXT,
  from_addr TEXT, from_name TEXT, to_addr TEXT, subject TEXT, body TEXT, message_id TEXT, in_reply_to TEXT,
  ext_id TEXT UNIQUE, url TEXT, meta TEXT, read INTEGER DEFAULT 0, created_at INTEGER);
CREATE INDEX IF NOT EXISTS msg_dir ON messages(direction, created_at);
CREATE INDEX IF NOT EXISTS msg_mid ON messages(message_id);
CREATE TABLE IF NOT EXISTS spam_conversations (
  id TEXT PRIMARY KEY, contact_id TEXT, email TEXT, created_at INTEGER);
CREATE INDEX IF NOT EXISTS spam_contact ON spam_conversations(contact_id);
CREATE INDEX IF NOT EXISTS spam_email ON spam_conversations(email);
CREATE TABLE IF NOT EXISTS bookings (
  id TEXT PRIMARY KEY, uid TEXT UNIQUE, title TEXT, start_at INTEGER, end_at INTEGER, name TEXT, email TEXT,
  status TEXT, notes TEXT, meeting_url TEXT, raw TEXT, created_at INTEGER);
CREATE TABLE IF NOT EXISTS blog_entries (
  slug TEXT PRIMARY KEY, title TEXT NOT NULL, excerpt TEXT NOT NULL, body TEXT NOT NULL,
  status TEXT NOT NULL, publish_at INTEGER, updated_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS editorial_blog_imports (slug TEXT PRIMARY KEY);
CREATE TABLE IF NOT EXISTS marketing_leads (
  id TEXT PRIMARY KEY, email TEXT NOT NULL UNIQUE, name TEXT NOT NULL, consent_source TEXT NOT NULL,
  subscribed_at INTEGER NOT NULL, unsubscribed_at INTEGER, token TEXT NOT NULL UNIQUE);
CREATE TABLE IF NOT EXISTS marketing_lead_archive (lead_id TEXT PRIMARY KEY);
CREATE TABLE IF NOT EXISTS marketing_lead_details (
  lead_id TEXT PRIMARY KEY, business TEXT NOT NULL, website TEXT NOT NULL, phone TEXT NOT NULL, notes TEXT NOT NULL);
CREATE TABLE IF NOT EXISTS marketing_drafts (
  id TEXT PRIMARY KEY, content TEXT NOT NULL, updated_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS marketing_templates (
  id TEXT PRIMARY KEY, name TEXT NOT NULL, subject TEXT NOT NULL, body TEXT NOT NULL, updated_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS marketing_jobs (
  id TEXT PRIMARY KEY, lead_id TEXT NOT NULL, account_id TEXT NOT NULL, subject TEXT NOT NULL, body TEXT NOT NULL,
  due_at INTEGER NOT NULL, status TEXT NOT NULL, sent_at INTEGER, error TEXT, contact_id TEXT);
CREATE TABLE IF NOT EXISTS marketing_followups (job_id TEXT PRIMARY KEY, parent_id TEXT NOT NULL UNIQUE, delay_days INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS marketing_sequence_jobs (
  job_id TEXT PRIMARY KEY, root_id TEXT NOT NULL, step INTEGER NOT NULL, message_id TEXT);
CREATE INDEX IF NOT EXISTS marketing_sequence_root ON marketing_sequence_jobs(root_id, step);
CREATE INDEX IF NOT EXISTS marketing_due ON marketing_jobs(status, due_at);
CREATE INDEX IF NOT EXISTS marketing_contact ON marketing_jobs(contact_id, status);
CREATE TABLE IF NOT EXISTS lead_notifications (
  id TEXT PRIMARY KEY, recipient TEXT NOT NULL, account_id TEXT NOT NULL, reply_to TEXT,
  subject TEXT NOT NULL, body TEXT NOT NULL, attempts INTEGER NOT NULL DEFAULT 0, due_at INTEGER NOT NULL);
CREATE TABLE IF NOT EXISTS activity (id INTEGER PRIMARY KEY AUTOINCREMENT, level TEXT, text TEXT, created_at INTEGER);
`;

export class AdminStore extends DurableObject<Env> {
  private sql: SqlStorage;
  private fails = { count: 0, until: 0 };
  private leadHits = new Map<string, number[]>();
  private ticking = false;
  private notifying = false;

  constructor(ctx: DurableObjectState, env: Env) {
    super(ctx, env);
    this.sql = ctx.storage.sql;
    ctx.blockConcurrencyWhile(async () => {
      this.sql.exec(SCHEMA);
      if (!this.setting("marketing_leads_reset_2026_12_04")) {
        this.ctx.storage.transactionSync(() => {
          this.sql.exec("INSERT OR IGNORE INTO marketing_lead_archive(lead_id) SELECT id FROM marketing_leads");
          this.sql.exec(`UPDATE marketing_jobs SET status='cancelled', error='Lead archived'
            WHERE status IN ('scheduled','waiting') AND lead_id IN (SELECT lead_id FROM marketing_lead_archive)`);
          this.setSetting("marketing_leads_reset_2026_12_04", "done");
        });
      }
      if (!this.setting("session_secret")) this.setSetting("session_secret", uid() + uid() + uid());
      if (!this.setting("hook_key")) this.setSetting("hook_key", uid() + uid());
    });
  }

  /** Receives replies addressed to hello@ through Cloudflare Email Routing. */
  async ingestRoutedEmail(mail: {
    from: string; fromName?: string; to: string; subject?: string; body: string;
    messageId?: string; inReplyTo?: string; references?: string; attachments?: { filename: string; contentType: string; size: number }[];
  }) {
    const from = addrOf(mail.from);
    if (!EMAIL_ADDRESS.test(from)) throw new Error("Invalid routed sender");
    const refs = [mail.inReplyTo, ...(mail.references || "").split(/\s+/)].filter(Boolean) as string[];
    const original = refs.length ? this.one<{ contact_id: string }>(
      `SELECT contact_id FROM messages WHERE direction='out' AND message_id IN (${refs.map(() => "?").join(",")}) LIMIT 1`, ...refs,
    ) : undefined;
    const contact = this.one<{ id: string }>("SELECT id FROM contacts WHERE email=?", from);
    const contactId = original?.contact_id || contact?.id || this.upsertContact({ email: from, name: mail.fromName || "", source: "email-routing" });
    const added = this.addInbound({
      channel: "email", accountId: "cloudflare-routing", contactId, from, fromName: mail.fromName || "", to: mail.to,
      subject: mail.subject || "(no subject)", body: cleanReplyBody(mail.body || "(empty email)").slice(0, 100000),
      messageId: mail.messageId, inReplyTo: mail.inReplyTo, extId: mail.messageId ? `routing:${mail.messageId}` : undefined,
      meta: mail.attachments?.length ? { attachments: mail.attachments } : undefined,
    });
    if (added) {
      const unsub = /\b(unsubscribe|remove me|stop emailing|no thanks|not interested)\b/i.test(mail.body);
      this.sql.exec("UPDATE contacts SET status=?,updated_at=? WHERE id=?", unsub ? "unsubscribed" : "replied", now(), contactId);
      this.sql.exec("UPDATE enrollments SET status='replied' WHERE contact_id=? AND status='active'", contactId);
      this.log("info", `Email reply from ${from}${unsub ? " (asked to stop)" : ""}`);
    }
    return { ok: true, added };
  }

  // ---------- db helpers ----------

  private q<T = Row>(query: string, ...args: SqlStorageValue[]): T[] {
    return this.sql.exec(query, ...args).toArray() as T[];
  }
  private one<T = Row>(query: string, ...args: SqlStorageValue[]): T | undefined {
    return this.q<T>(query, ...args)[0];
  }
  private setting(key: string): string | undefined {
    return this.one<{ value: string }>("SELECT value FROM settings WHERE key=?", key)?.value;
  }
  private setSetting(key: string, value: string) {
    this.sql.exec("INSERT INTO settings(key,value) VALUES(?,?) ON CONFLICT(key) DO UPDATE SET value=excluded.value", key, value);
  }
  private log(level: "info" | "warn" | "error", text: string) {
    this.sql.exec("INSERT INTO activity(level,text,created_at) VALUES(?,?,?)", level, text.slice(0, 500), now());
    this.sql.exec("DELETE FROM activity WHERE id <= (SELECT MAX(id) - 500 FROM activity)");
  }

  // ---------- auth ----------

  private async sessionValid(req: Request): Promise<boolean> {
    const c = parseCookies(req.headers.get("cookie"))[COOKIE];
    if (!c) return false;
    const [exp, sig] = c.split(".");
    if (!exp || !sig || Number(exp) < now()) return false;
    const want = hex(await hmac(this.setting("session_secret")!, `admin.${exp}`));
    return safeEqual(sig, want);
  }

  private async login(req: Request): Promise<Response> {
    if (this.fails.until > now()) return err("Too many attempts. Try again in a few minutes.", 429);
    const { password } = await req.json<{ password?: string }>();
    const stored = this.setting("password_hash");
    const ok = this.env.ADMIN_PASSWORD
      ? safeEqual(String(password ?? ""), this.env.ADMIN_PASSWORD)
      : await verifyPassword(String(password ?? ""), stored || DEFAULT_PASSWORD_HASH);
    if (!ok) {
      if (++this.fails.count >= 8) this.fails = { count: 0, until: now() + 10 * 60_000 };
      return err("Wrong password", 401);
    }
    this.fails.count = 0;
    const exp = now() + 30 * DAY;
    const sig = hex(await hmac(this.setting("session_secret")!, `admin.${exp}`));
    return json(
      { ok: true },
      200,
      { "set-cookie": `${COOKIE}=${exp}.${sig}; Path=/; HttpOnly; Secure; SameSite=Lax; Max-Age=${30 * 86400}` },
    );
  }

  // ---------- request entry ----------

  async fetch(req: Request): Promise<Response> {
    const url = new URL(req.url);
    const path = url.pathname;
    try {
      if (!this.setting("resend_inbox_connected_v1")) this.ctx.waitUntil(this.ensureResendInbox(url));
      else if (!this.setting("resend_self_test_sent_at")) this.ctx.waitUntil(this.sendResendSelfTest());
      if (req.method === "GET" && (path === "/api/blog-entries" || path.startsWith("/api/blog-entries/"))) return this.publicBlogs(path);
      if (path === "/api/marketing/unsubscribe") return this.marketingUnsubscribe(req, url);
      if (path === "/api/lead") return await this.lead(req);
      if (path === "/api/hooks/cal") return await this.calHook(req, url);
      if (path === "/api/hooks/resend") return await this.resendHook(req, url);
      if (!path.startsWith("/api/admin")) return err("Not found", 404);
      const route = path.slice("/api/admin".length) || "/";
      if (route === "/login" && req.method === "POST") return await this.login(req);
      if (!(await this.sessionValid(req))) return err("Not signed in", 401);
      if (req.method !== "GET" && req.method !== "DELETE" && !(req.headers.get("content-type") || "").includes("json"))
        return err("Expected JSON", 415);
      return await this.admin(req, route, url);
    } catch (e) {
      this.log("error", `${path}: ${errMsg(e)}`);
      return err(errMsg(e), 500);
    }
  }

  private async body<T = Record<string, unknown>>(req: Request): Promise<T> {
    return (await req.json().catch(() => ({}))) as T;
  }

  private publicBlogs(path: string) {
    const slug = path.split("/")[3];
    const visible = "status IN ('scheduled','published') AND publish_at<=?";
    if (!slug) return json(this.q(`SELECT slug,title,excerpt,publish_at FROM blog_entries WHERE ${visible} ORDER BY publish_at DESC`, now()));
    const entry = this.one(`SELECT slug,title,excerpt,body,publish_at FROM blog_entries WHERE ${visible} AND slug=?`, now(), slug);
    return entry ? json(entry) : err("Not found", 404);
  }

  private async blogs(req: Request, slug?: string) {
    if (req.method === "GET") {
      const entries = this.q(`SELECT *, CASE WHEN status='scheduled' AND publish_at<=? THEN 'published' ELSE status END AS current_status
                              FROM blog_entries ORDER BY updated_at DESC`, now());
      return json(entries);
    }
    if (req.method !== "POST") return err("Not found", 404);
    const b = await this.body<{ slug?: string; title?: string; excerpt?: string; body?: string; status?: string; publishAt?: number }>(req);
    const name = String(b.slug ?? "").trim();
    const title = String(b.title ?? "").trim();
    const body = String(b.body ?? "").trim();
    const excerpt = String(b.excerpt ?? "").trim();
    if (!/^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(name) || name.length > 100 || RESERVED_BLOG_SLUGS.has(name) || POSTS.some((p) => p.slug === name))
      return err("Choose a unique slug with lowercase letters, numbers and hyphens", 400);
    if (!title || title.length > 160 || excerpt.length > 500 || body.length > 100_000)
      return err("Check the title, summary and article length", 400);
    const status = b.status;
    if (status !== "draft" && status !== "scheduled" && status !== "published") return err("Choose a blog status", 400);
    if (status !== "draft" && !body) return err("Write the article before publishing or scheduling it", 400);
    const timestamp = now();
    const existing = this.one<{ publish_at: number | null; status: string }>("SELECT publish_at, status FROM blog_entries WHERE slug=?", name);
    if (slug ? slug !== name || !existing : Boolean(existing)) return err("This article could not be saved at that slug", 409);
    const publishAt = status === "draft" ? null : status === "scheduled" ? b.publishAt : existing?.status !== "draft" && existing?.publish_at && existing.publish_at <= timestamp ? existing.publish_at : timestamp;
    if (status === "scheduled" && (!Number.isSafeInteger(publishAt) || Number(publishAt) <= timestamp)) return err("Choose a future publication time", 400);
    this.sql.exec(`INSERT INTO blog_entries(slug,title,excerpt,body,status,publish_at,updated_at) VALUES(?,?,?,?,?,?,?)
      ON CONFLICT(slug) DO UPDATE SET title=excluded.title,excerpt=excluded.excerpt,body=excluded.body,status=excluded.status,
      publish_at=excluded.publish_at,updated_at=excluded.updated_at`, name,title,excerpt,body,status,publishAt ?? null,timestamp);
    return json({ ok: true });
  }

  private async admin(req: Request, route: string, url: URL): Promise<Response> {
    const m = req.method;
    const seg = route.split("/").filter(Boolean);
    const [res, id, action] = seg;

    if (res === "logout") return json({ ok: true }, 200, { "set-cookie": `${COOKIE}=; Path=/; Max-Age=0; HttpOnly; Secure; SameSite=Lax` });
    if (res === "me") return json({ ok: true });
    if (res === "overview") return json(this.overview());
    if (res === "activity") return json(this.q("SELECT * FROM activity ORDER BY id DESC LIMIT 100"));
    if (res === "run" && m === "POST") {
      await this.tick();
      return json({ ok: true, overview: this.overview() });
    }


    if (res === "marketing") return this.marketing(req, id, action);

    if (res === "blogs") return this.blogs(req, id);

    if (res === "accounts") {
      if (m === "GET") return json(this.listAccounts());
      if (m === "POST" && !id) {
        const saved = await this.saveAccount(await this.body(req));
        if (saved?.config?.provider === "resend" && !saved.secretsSet.includes("resendWebhookSecret")) {
          await this.connectResendInbox(saved.id, url);
          this.setSetting("resend_inbox_connected_v1", String(now()));
          return json(this.listAccounts().find((account) => account.id === saved.id));
        }
        return json(saved);
      }
      if (m === "POST" && action === "test") return json(await this.testAccount(id));
      if (m === "POST" && action === "connect-inbox") return json(await this.connectResendInbox(id, url));
      if (m === "DELETE" && id) {
        this.sql.exec("DELETE FROM accounts WHERE id=? AND kind='email'", id);
        return json({ ok: true });
      }
    }

    if (res === "contacts") {
      if (m === "GET") {
        const q = `%${url.searchParams.get("q") ?? ""}%`;
        const status = url.searchParams.get("status");
        return json(
          this.q(
            `SELECT * FROM contacts WHERE (email LIKE ? OR name LIKE ? OR company LIKE ? OR website LIKE ?) ${status ? "AND status=?" : ""} ORDER BY created_at DESC LIMIT 1000`,
            ...([q, q, q, q, ...(status ? [status] : [])] as string[]),
          ),
        );
      }
      if (m === "POST" && id === "find") return json(await this.findEmails(await this.body(req)));
      if (m === "POST" && id === "import") return json(this.importContacts(await this.body(req)));
      if (m === "POST" && id && !action) return json(this.updateContact(id, await this.body(req)));
      if (m === "DELETE" && id) {
        this.sql.exec("DELETE FROM contacts WHERE id=?", id);
        this.sql.exec("DELETE FROM enrollments WHERE contact_id=?", id);
        return json({ ok: true });
      }
    }

    if (res === "campaigns") {
      if (m === "GET") return json(this.listCampaigns());
      if (m === "POST" && !id) return json(this.saveCampaign(await this.body(req)));
      if (m === "POST" && action === "enroll") return json(this.enroll(id, await this.body(req)));
      if (m === "DELETE" && id) {
        this.sql.exec("DELETE FROM campaigns WHERE id=?", id);
        this.sql.exec("DELETE FROM enrollments WHERE campaign_id=?", id);
        return json({ ok: true });
      }
    }

    if (res === "inbox") {
      if (m === "GET" && id && action === "sender") {
        const message = this.replyMessage(id);
        if (!message) return err("Message not found", 404);
        const sender = this.replySender(message);
        return json({ email: sender?.email ?? "", signature: Boolean(sender?.account?.cfg.signature) });
      }
      if (m === "GET" && id && action === "thread") return json(this.thread(id));
      if (m === "GET") {
        const ch = url.searchParams.get("channel");
        const spam = url.searchParams.get("box") === "spam";
        const marketing = url.searchParams.get("marketing") === "1";
        const rows = this.q<MessageRow>(
            `SELECT m.*, c.name AS contact_name, c.company AS contact_company FROM messages m LEFT JOIN contacts c ON c.id=m.contact_id
             WHERE m.direction='in' AND m.channel IN ('email','form','booking')
             AND ${spam ? "" : "NOT "}EXISTS (SELECT 1 FROM spam_conversations s WHERE (m.contact_id!='' AND s.contact_id=m.contact_id) OR (m.from_addr!='' AND s.email=m.from_addr))
             ${ch ? "AND m.channel=?" : ""}
             ${marketing ? "AND m.channel='email' AND EXISTS (SELECT 1 FROM marketing_jobs j WHERE j.contact_id=m.contact_id AND j.account_id=m.account_id AND j.status='sent' AND (j.sent_at<=m.created_at OR EXISTS (SELECT 1 FROM marketing_sequence_jobs s WHERE s.job_id=j.id AND s.message_id=m.in_reply_to)))" : ""}
             ORDER BY m.created_at DESC LIMIT 300`,
            ...(ch ? [ch] : []),
          );
        const seen = new Set<string>();
        return json(rows.filter((message) => {
          const conversation = message.contact_id ? `contact:${message.contact_id}` : `message:${message.id}`;
          if (seen.has(conversation)) return false;
          seen.add(conversation);
          return true;
        }).map((message) => message.channel === "email" && typeof message.body === "string" ? { ...message, body: cleanReplyBody(message.body) } : message));
      }
      if (m === "POST" && action === "read") {
        this.sql.exec("UPDATE messages SET read=1 WHERE id=?", id);
        return json({ ok: true });
      }
      if (m === "POST" && id === "read-all") {
        const marketing = url.searchParams.get("marketing") === "1";
        this.sql.exec(`UPDATE messages SET read=1 WHERE direction='in' AND channel IN ('email','form','booking')
          ${marketing ? "AND channel='email' AND EXISTS (SELECT 1 FROM marketing_jobs j WHERE j.contact_id=messages.contact_id AND j.account_id=messages.account_id AND j.status='sent' AND (j.sent_at<=messages.created_at OR EXISTS (SELECT 1 FROM marketing_sequence_jobs s WHERE s.job_id=j.id AND s.message_id=messages.in_reply_to)))" : ""}`);
        return json({ ok: true });
      }
      if (m === "POST" && action === "reply") return json(await this.reply(id, await this.body(req)));
      if (m === "POST" && action === "spam") {
        const message = this.replyMessage(id);
        if (!message) return err("Conversation not found", 404);
        const body = await this.body<{ confirm?: string }>(req);
        if (String(body.confirm ?? "").trim().toLowerCase() !== "spam") return err("Type spam to confirm", 400);
        this.sql.exec("INSERT OR REPLACE INTO spam_conversations(id,contact_id,email,created_at) VALUES(?,?,?,?)", message.contact_id || message.from_addr, message.contact_id || "", message.from_addr, now());
        this.sql.exec("UPDATE messages SET read=1 WHERE contact_id=? OR from_addr=?", message.contact_id || "", message.from_addr);
        return json({ ok: true });
      }
      if (m === "POST" && action === "not-spam") {
        const message = this.replyMessage(id);
        if (!message) return err("Conversation not found", 404);
        this.sql.exec("DELETE FROM spam_conversations WHERE contact_id=? OR email=?", message.contact_id || "", message.from_addr);
        return json({ ok: true });
      }
      if (m === "POST" && action === "delete-conversation") {
        const message = this.replyMessage(id);
        if (!message) return err("Conversation not found", 404);
        const body = await this.body<{ confirmEmail?: string }>(req);
        if (String(body.confirmEmail ?? "").trim().toLowerCase() !== message.from_addr.toLowerCase()) return err("Enter the client email to confirm", 400);
        if (message.contact_id) this.sql.exec("DELETE FROM messages WHERE contact_id=?", message.contact_id);
        else this.sql.exec("DELETE FROM messages WHERE from_addr=? OR to_addr=?", message.from_addr, message.from_addr);
        this.sql.exec("DELETE FROM spam_conversations WHERE contact_id=? OR email=?", message.contact_id || "", message.from_addr);
        return json({ ok: true });
      }
      if (m === "DELETE" && id) {
        this.sql.exec("DELETE FROM messages WHERE id=?", id);
        return json({ ok: true });
      }
    }

    if (res === "sent" && m === "GET")
      return json(this.q("SELECT m.*, c.name AS contact_name FROM messages m LEFT JOIN contacts c ON c.id=m.contact_id WHERE direction='out' AND channel='email' ORDER BY created_at DESC LIMIT 300"));

    if (res === "compose" && m === "POST") return json(await this.compose(await this.body(req)));

    if (res === "bookings" && m === "GET") return json(this.q("SELECT id,uid,title,start_at,end_at,name,email,status,notes,meeting_url,created_at FROM bookings ORDER BY start_at DESC LIMIT 300"));

    if (res === "calendar" && m === "GET") {
      const from = Number(url.searchParams.get("from")) || startOfDay() - 31 * DAY;
      const to = Number(url.searchParams.get("to")) || startOfDay() + 62 * DAY;
      return json({
        bookings: this.q("SELECT id,title,start_at,end_at,name,email,status,meeting_url FROM bookings WHERE start_at BETWEEN ? AND ? ORDER BY start_at", from, to),
        sends: this.q(
          `SELECT (next_at / 86400000) * 86400000 AS day, COUNT(*) AS n FROM enrollments WHERE status='active' AND next_at BETWEEN ? AND ? GROUP BY day`,
          from,
          to,
        ),
      });
    }

    if (res === "settings" && id === "test-lead-notification" && m === "POST") {
      const { email, account } = this.leadNotificationSettings();
      const sender = this.emailAccounts().find((a) => a.id === account && a.status === "ok");
      if (!email || (!sender && !this.cloudflareLeadMail()))
        return err("Save a notification recipient and connect a sending account first", 400);
      try {
        await this.sendFormMail(sender?.cfg, {
          to: email,
          subject: "Website form notification test",
          body: "Your website dashboard sent this test to check delivery of new form notifications.",
        });
        return json({ ok: true });
      } catch {
        this.log("warn", "Test form notification failed. Check the connected sender in Email accounts.");
        return err("The mail provider rejected the test. Check the sending account in Email accounts.", 502);
      }
    }

    if (res === "settings") {
      if (m === "GET") return json(this.settingsOut(url));
      if (m === "POST") return json(await this.saveSettings(await this.body(req), url));
    }

    if (res === "ai" && m === "POST") {
      const key = this.setting("anthropic_key");
      if (!key) return err("Add an Anthropic API key in Settings → General to use AI writing.");
      const b = await this.body<{ kind?: "email" | "reply" | "marketing"; brief?: string }>(req);
      const kind = b.kind === "reply" || b.kind === "marketing" ? b.kind : "email";
      const brief = String(b.brief ?? "");
      if (kind === "marketing" && (!brief.trim() || brief.length > 8000)) return err("Enter a short brief for the email", 400);
      return json({ text: await aiWrite(key, kind, brief) });
    }

    return err("Not found", 404);
  }

  // ---------- overview ----------

  private overview() {
    const n = (sql: string, ...a: SqlStorageValue[]) => Number(this.one<{ n: number }>(sql, ...a)?.n ?? 0);
    const today = startOfDay();
    return {
      unread: n(`SELECT COUNT(*) n FROM messages m WHERE direction='in' AND read=0 AND channel IN ('email','form','booking')
        AND NOT EXISTS (SELECT 1 FROM spam_conversations s WHERE (m.contact_id!='' AND s.contact_id=m.contact_id) OR (m.from_addr!='' AND s.email=m.from_addr))`),
      sentToday: n("SELECT COUNT(*) n FROM messages WHERE direction='out' AND channel='email' AND created_at>=?", today),
      sentWeek: n("SELECT COUNT(*) n FROM messages WHERE direction='out' AND channel='email' AND created_at>=?", now() - 7 * DAY),
      repliesWeek: n("SELECT COUNT(*) n FROM messages WHERE direction='in' AND channel='email' AND created_at>=?", now() - 7 * DAY),
      contacts: n("SELECT COUNT(*) n FROM contacts"),
      activeSequences: n("SELECT COUNT(*) n FROM enrollments WHERE status='active'"),
      leadsWeek: n("SELECT COUNT(*) n FROM messages WHERE direction='in' AND channel IN ('form','booking') AND created_at>=?", now() - 7 * DAY),
      upcomingBookings: this.q("SELECT id,title,start_at,name,email,meeting_url,status FROM bookings WHERE start_at>=? AND status!='cancelled' ORDER BY start_at LIMIT 5", now() - 3600_000),
      recentInbox: this.q(`SELECT id,channel,from_addr,from_name,subject,body,read,created_at FROM messages m
        WHERE direction='in' AND channel IN ('email','form','booking')
        AND NOT EXISTS (SELECT 1 FROM spam_conversations s WHERE (m.contact_id!='' AND s.contact_id=m.contact_id) OR (m.from_addr!='' AND s.email=m.from_addr))
        ORDER BY created_at DESC LIMIT 6`),
      accounts: this.listAccounts().map((a) => ({ id: a.id, kind: a.kind, platform: a.platform, label: a.label, status: a.status })),
      daily: this.q(
        `SELECT (created_at / 86400000) * 86400000 AS day, direction, COUNT(*) AS n FROM messages WHERE channel='email' AND created_at>=? GROUP BY day, direction`,
        today - 13 * DAY,
      ),
      activity: this.q("SELECT * FROM activity ORDER BY id DESC LIMIT 8"),
    };
  }

  // ---------- accounts ----------

  private listAccounts() {
    return this.q<{ id: string; kind: string; platform: string; label: string; config: string; status: string; last_error: string; created_at: number }>(
      "SELECT * FROM accounts WHERE kind='email' ORDER BY created_at",
    ).map((a) => {
      const cfg = JSON.parse(a.config || "{}");
      const set: string[] = [];
      for (const k of SECRET_KEYS)
        if (cfg[k]) {
          set.push(k);
          cfg[k] = "";
        }
      const sentToday = Number(this.one<{ n: number }>("SELECT COUNT(*) n FROM messages WHERE direction='out' AND account_id=? AND created_at>=?", a.id, startOfDay())?.n ?? 0);
      return { ...a, config: cfg, secretsSet: set, sentToday };
    });
  }

  private async saveAccount(b: { id?: string; kind?: string; platform?: string; label?: string; config?: Record<string, unknown> }) {
    if (b.kind !== "email") throw new Error("Only email accounts are supported");
    const existing = b.id ? this.one<{ config: string }>("SELECT config FROM accounts WHERE id=? AND kind='email'", b.id) : undefined;
    if (b.id && !existing) throw new Error("Email account not found");
    const old = existing ? JSON.parse(existing.config) : {};
    const cfg: Record<string, unknown> = { ...old };
    for (const [k, v] of Object.entries(b.config ?? {})) {
      if (SECRET_KEYS.includes(k) && (v === "" || v == null)) continue; // keep the saved secret
      cfg[k] = typeof v === "string" ? v.trim() : v;
    }
    cfg.email = String(cfg.email ?? "").toLowerCase();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(String(cfg.email))) throw new Error("Enter a valid email address");
    cfg.provider = cfg.provider === "resend" ? "resend" : "smtp";
    cfg.dailyLimit = Math.max(1, Math.min(500, Number(cfg.dailyLimit) || 40));
    if (cfg.smtpPort) cfg.smtpPort = Number(cfg.smtpPort);
    if (cfg.imapPort) cfg.imapPort = Number(cfg.imapPort);
    const id = b.id || uid("acc_");
    const label = String(b.label || cfg.email || "Email account");
    if (existing)
      this.sql.exec("UPDATE accounts SET label=?, config=?, platform=? WHERE id=?", label, JSON.stringify(cfg), "email", id);
    else
      this.sql.exec(
        "INSERT INTO accounts(id,kind,platform,label,config,status,created_at) VALUES(?,?,?,?,?,?,?)",
        id,
        "email",
        "email",
        label,
        JSON.stringify(cfg),
        "unchecked",
        now(),
      );
    // Check the connection straight away so problems show up in Settings.
    await this.testAccount(id).catch(() => {});
    return this.listAccounts().find((a) => a.id === id);
  }

  private async testAccount(id: string) {
    const a = this.one<{ kind: string; platform: string; config: string; label: string }>("SELECT * FROM accounts WHERE id=? AND kind='email'", id);
    if (!a) throw new Error("Account not found");
    try {
      const note = await testEmail(JSON.parse(a.config));
      this.sql.exec("UPDATE accounts SET status='ok', last_error=NULL WHERE id=?", id);
      return { ok: true, note };
    } catch (e) {
      this.sql.exec("UPDATE accounts SET status='error', last_error=? WHERE id=?", errMsg(e), id);
      return { ok: false, error: errMsg(e) };
    }
  }

  private async connectResendInbox(id: string, url: URL) {
    const account = this.one<{ config: string }>("SELECT config FROM accounts WHERE id=? AND kind='email'", id);
    if (!account) throw new Error("Account not found");
    const cfg = JSON.parse(account.config || "{}") as EmailConfig & Record<string, unknown>;
    if (cfg.provider !== "resend" || !cfg.resendKey) throw new Error("Connect a Resend API account first");
    const inbound = String(cfg.resendInboundAddress ?? "").trim().toLowerCase();
    if (!EMAIL_ADDRESS.test(inbound)) throw new Error("Add the Resend inbound address shown in Resend → Emails → Receiving");
    if (cfg.resendWebhookId && cfg.resendWebhookSecret) {
      return { ok: true, note: "Resend inbox is already connected", inbound };
    }
    const endpoint = `${url.origin}/api/hooks/resend?account=${encodeURIComponent(id)}`;
    const response = await fetch("https://api.resend.com/webhooks", {
      method: "POST",
      headers: { authorization: `Bearer ${cfg.resendKey}`, "content-type": "application/json" },
      body: JSON.stringify({ endpoint, events: ["email.received"] }),
    });
    const result = (await response.json().catch(() => ({}))) as { id?: string; signing_secret?: string; signingSecret?: string; message?: string };
    if (!response.ok) throw new Error(result.message || `Resend rejected the webhook (${response.status})`);
    const secret = result.signing_secret || result.signingSecret;
    if (!result.id || !secret) throw new Error("Resend created the webhook but did not return its signing secret");
    cfg.resendWebhookId = result.id;
    cfg.resendWebhookSecret = secret;
    this.sql.exec("UPDATE accounts SET config=?,status='ok',last_error=NULL WHERE id=?", JSON.stringify(cfg), id);
    this.log("info", `Resend inbox connected for ${inbound}`);
    return { ok: true, note: "Resend inbox connected", inbound };
  }

  /** One-time production migration for the account's Resend receiving address. */
  private async ensureResendInbox(url: URL) {
    const accounts = this.q<{ id: string; config: string }>("SELECT id,config FROM accounts WHERE kind='email'");
    const account = accounts.find((row) => {
      const cfg = JSON.parse(row.config || "{}") as EmailConfig;
      return cfg.provider === "resend" && Boolean(cfg.resendKey);
    });
    if (!account) return;
    const cfg = JSON.parse(account.config || "{}") as EmailConfig & Record<string, unknown>;
    if (!cfg.resendInboundAddress) {
      cfg.resendInboundAddress = RESEND_INBOUND_ADDRESS;
      this.sql.exec("UPDATE accounts SET config=? WHERE id=?", JSON.stringify(cfg), account.id);
    }
    try {
      await this.connectResendInbox(account.id, url);
      this.setSetting("resend_inbox_connected_v1", String(now()));
      this.setSetting("resend_inbox_setup_error", "");
    } catch (error) {
      const message = errMsg(error).replace(/re_[A-Za-z0-9_-]+/g, "[redacted]").slice(0, 240);
      this.setSetting("resend_inbox_setup_error", message);
      this.log("warn", `Resend inbox setup: ${message}`);
    }
  }

  private async sendResendSelfTest() {
    const account = this.emailAccounts().find((row) => row.cfg.provider === "resend" && row.cfg.resendInboundAddress && row.cfg.resendKey);
    if (!account) return;
    try {
      await sendMail(account.cfg, {
        to: account.cfg.resendInboundAddress!,
        subject: "[System test] Resend inbox connected",
        body: "This automated message confirms that dashboard replies can travel through Resend and return through the signed inbound webhook.",
      });
      this.setSetting("resend_self_test_sent_at", String(now()));
      this.log("info", "Resend end-to-end inbox test sent");
    } catch (error) {
      this.setSetting("resend_self_test_error", errMsg(error).replace(/re_[A-Za-z0-9_-]+/g, "[redacted]").slice(0, 240));
    }
  }

  private async verifyResendWebhook(req: Request, raw: string, secret: string): Promise<boolean> {
    const id = req.headers.get("svix-id") || "";
    const timestamp = req.headers.get("svix-timestamp") || "";
    const signatures = (req.headers.get("svix-signature") || "").split(/\s+/).map((v) => v.split(",")[1]).filter(Boolean);
    if (!id || !timestamp || !signatures.length || Math.abs(Date.now() / 1000 - Number(timestamp)) > 300) return false;
    const key = secret.startsWith("whsec_") ? secret.slice(6) : secret;
    let keyBytes: Uint8Array;
    try { keyBytes = fromB64(key); } catch { return false; }
    const cryptoKey = await crypto.subtle.importKey("raw", keyBytes, { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
    const signed = await crypto.subtle.sign("HMAC", cryptoKey, new TextEncoder().encode(`${id}.${timestamp}.${raw}`));
    const expected = b64(new Uint8Array(signed));
    return signatures.some((sig) => safeEqual(sig, expected));
  }

  private async resendHook(req: Request, url: URL): Promise<Response> {
    if (req.method === "GET") {
      const accounts = this.q<{ config: string }>("SELECT config FROM accounts WHERE kind='email'").map((row) => JSON.parse(row.config || "{}") as Record<string, unknown>);
      const resendAccounts = accounts.filter((cfg) => cfg.provider === "resend");
      const connected = resendAccounts.some((cfg) => {
        return cfg.provider === "resend" && cfg.resendInboundAddress === RESEND_INBOUND_ADDRESS && Boolean(cfg.resendWebhookSecret);
      });
      return json({
        connected,
        resendAccounts: resendAccounts.length,
        apiKeySet: resendAccounts.some((cfg) => Boolean(cfg.resendKey)),
        selfTestSent: Boolean(this.setting("resend_self_test_sent_at")),
        selfTestReceived: Boolean(this.setting("resend_self_test_received_at")),
        error: connected ? (this.setting("resend_self_test_error") || "") : (this.setting("resend_inbox_setup_error") || ""),
      });
    }
    if (req.method !== "POST") return err("Use POST", 405);
    const accountId = url.searchParams.get("account") || "";
    const account = this.one<{ config: string }>("SELECT config FROM accounts WHERE id=? AND kind='email'", accountId);
    if (!account) return err("Unknown account", 404);
    const cfg = JSON.parse(account.config || "{}") as EmailConfig & Record<string, unknown>;
    const raw = await req.text();
    const secret = String(cfg.resendWebhookSecret ?? "");
    if (!secret || !(await this.verifyResendWebhook(req, raw, secret))) return err("Invalid webhook signature", 401);
    const event = JSON.parse(raw) as { type?: string; created_at?: string; data?: { email_id?: string } };
    if (event.type !== "email.received" || !event.data?.email_id) return json({ ok: true });
    const emailId = event.data.email_id;
    if (this.one("SELECT 1 FROM messages WHERE ext_id=?", `resend:${emailId}`)) return json({ ok: true });
    const response = await fetch(`https://api.resend.com/emails/receiving/${encodeURIComponent(emailId)}`, {
      headers: { authorization: `Bearer ${cfg.resendKey}` },
    });
    if (!response.ok) return err(`Could not retrieve received email (${response.status})`, 502);
    const mail = await response.json() as {
      from?: string; to?: string[]; subject?: string; text?: string; html?: string; created_at?: string;
      message_id?: string; headers?: Record<string, string>; attachments?: unknown[];
    };
    const from = addrOf(mail.from || "");
    if (!EMAIL_ADDRESS.test(from)) return err("Invalid sender", 400);
    const headers = Object.fromEntries(Object.entries(mail.headers || {}).map(([k, v]) => [k.toLowerCase(), v]));
    const inReplyTo = headers["in-reply-to"] || "";
    const references = (headers.references || "").split(/\s+/).filter(Boolean);
    const refs = [inReplyTo, ...references].filter(Boolean);
    const original = refs.length ? this.one<{ contact_id: string; campaign_id: string }>(
      `SELECT contact_id,campaign_id FROM messages WHERE direction='out' AND message_id IN (${refs.map(() => "?").join(",")}) LIMIT 1`, ...refs,
    ) : undefined;
    const contact = this.one<{ id: string }>("SELECT id FROM contacts WHERE email=?", from);
    const contactId = original?.contact_id || contact?.id || this.upsertContact({ email: from, name: nameOf(mail.from || ""), source: "resend-inbound" });
    const added = this.addInbound({
      channel: "email", accountId, contactId, from, fromName: nameOf(mail.from || ""), to: mail.to?.join(", ") || "",
      subject: mail.subject || "(no subject)", body: cleanReplyBody(mail.text || stripHtml(mail.html || "") || "(empty email)").slice(0, 100000),
      messageId: mail.message_id, inReplyTo, extId: `resend:${emailId}`,
      meta: { resendEmailId: emailId, attachments: mail.attachments || [] }, at: Date.parse(mail.created_at || event.created_at || "") || now(),
    });
    if (added) {
      if (mail.subject === "[System test] Resend inbox connected") {
        this.setSetting("resend_self_test_received_at", String(now()));
        this.setSetting("resend_self_test_error", "");
      }
      const unsub = /\b(unsubscribe|remove me|stop emailing|no thanks|not interested)\b/i.test(mail.text || "");
      this.sql.exec("UPDATE contacts SET status=?,updated_at=? WHERE id=?", unsub ? "unsubscribed" : "replied", now(), contactId);
      this.sql.exec("UPDATE enrollments SET status='replied' WHERE contact_id=? AND status='active'", contactId);
      this.log("info", `Resend reply from ${from}${unsub ? " (asked to stop)" : ""}`);
    }
    return json({ ok: true });
  }

  // ---------- contacts ----------

  /** Adds or updates a contact by email and returns its id. Enrolls new contacts into matching auto campaigns. */
  private upsertContact(c: { email: string; name?: string; company?: string; website?: string; phone?: string; source?: string; notes?: string }): string {
    const email = addrOf(c.email);
    const found = this.one<{ id: string }>("SELECT id FROM contacts WHERE email=?", email);
    if (found) {
      this.sql.exec(
        `UPDATE contacts SET name=COALESCE(NULLIF(?,''),name), company=COALESCE(NULLIF(?,''),company), website=COALESCE(NULLIF(?,''),website),
         phone=COALESCE(NULLIF(?,''),phone), updated_at=? WHERE id=?`,
        c.name ?? "",
        c.company ?? "",
        c.website ?? "",
        c.phone ?? "",
        now(),
        found.id,
      );
      return found.id;
    }
    const id = uid("ct_");
    this.sql.exec(
      "INSERT INTO contacts(id,email,name,company,website,phone,source,status,notes,created_at,updated_at) VALUES(?,?,?,?,?,?,?,?,?,?,?)",
      id,
      email,
      c.name ?? "",
      c.company ?? "",
      c.website ?? "",
      c.phone ?? "",
      c.source ?? "manual",
      "new",
      c.notes ?? "",
      now(),
      now(),
    );
    for (const camp of this.listCampaigns())
      if (camp.status === "active" && camp.autoSources.includes(c.source ?? "manual")) this.enroll(camp.id, { contactIds: [id] });
    return id;
  }

  private importContacts(b: { csv?: string; rows?: Record<string, string>[]; source?: string }) {
    let rows = b.rows ?? [];
    if (b.csv) rows = parseCsv(b.csv);
    let added = 0;
    let skipped = 0;
    const ids: string[] = [];
    for (const r of rows) {
      const email = (r.email || r["e-mail"] || r["email address"] || Object.values(r).find((v) => /@/.test(v)) || "").trim();
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(email)) {
        skipped++;
        continue;
      }
      const before = this.one("SELECT id FROM contacts WHERE email=?", email.toLowerCase());
      ids.push(
        this.upsertContact({
          email,
          name: r.name || [r.first_name || r["first name"], r.last_name || r["last name"]].filter(Boolean).join(" "),
          company: r.company || r.business || r.organization,
          website: r.website || r.url || r.site,
          phone: r.phone,
          source: b.source || "import",
        }),
      );
      if (!before) added++;
    }
    return { added, updated: ids.length - added, skipped, ids };
  }

  private updateContact(id: string, b: Record<string, unknown>) {
    for (const k of ["name", "company", "website", "phone", "status", "notes"])
      if (k in b) this.sql.exec(`UPDATE contacts SET ${k}=?, updated_at=? WHERE id=?`, String(b[k] ?? ""), now(), id);
    if (["unsubscribed", "replied", "booked", "client", "bounced"].includes(String(b.status)))
      this.sql.exec("UPDATE enrollments SET status=? WHERE contact_id=? AND status='active'", b.status === "replied" || b.status === "booked" ? "replied" : "stopped", id);
    return this.one("SELECT * FROM contacts WHERE id=?", id);
  }

  /** Visits websites (home + contact/about pages) and collects the email addresses on them. */
  private async findEmails(b: { urls?: string[] | string }) {
    const list = (Array.isArray(b.urls) ? b.urls : String(b.urls ?? "").split(/[\s,]+/)).map((u) => u.trim()).filter(Boolean).slice(0, 10);
    const out: { website: string; company: string; emails: string[]; error?: string }[] = [];
    for (const raw of list) {
      const base = /^https?:\/\//i.test(raw) ? raw : `https://${raw}`;
      let origin: string;
      try {
        origin = new URL(base).origin;
      } catch {
        out.push({ website: raw, company: "", emails: [], error: "Invalid URL" });
        continue;
      }
      const host = new URL(origin).hostname.replace(/^www\./, "");
      const emails = new Set<string>();
      let company = "";
      let error: string | undefined;
      for (const p of ["", "/contact", "/contact-us", "/about"]) {
        try {
          const r = await fetch(origin + p, { headers: { "user-agent": "Mozilla/5.0 (compatible; OutreachBot/1.0)" }, redirect: "follow", signal: AbortSignal.timeout(8000) });
          if (!r.ok) continue;
          const html = (await r.text()).slice(0, 400_000);
          if (!company) company = (html.match(/<meta[^>]+property=["']og:site_name["'][^>]+content=["']([^"']+)/i)?.[1] || html.match(/<title>([^<|–-]+)/i)?.[1] || "").trim();
          const text = html.replace(/&#64;|&#x40;|\[at\]|\(at\)/gi, "@");
          for (const e of text.match(EMAIL_RE) ?? []) {
            const em = e.toLowerCase().replace(/^mailto:/, "");
            if (/\.(png|jpe?g|gif|svg|webp|css|js)$/.test(em) || /(sentry|wixpress|example\.|domain\.com|email\.com|yourdomain)/.test(em)) continue;
            emails.add(em);
          }
          if (emails.size >= 3) break;
        } catch (e) {
          error = errMsg(e);
        }
      }
      const sorted = [...emails].sort((a, b) => Number(b.endsWith(host)) - Number(a.endsWith(host)));
      out.push({ website: origin, company: stripHtml(company), emails: sorted, error: sorted.length ? undefined : error || "No email found" });
    }
    return out;
  }

  // ---------- campaigns ----------

  private listCampaigns(): (Campaign & { stats: Record<string, number> })[] {
    return this.q<{ id: string; data: string; created_at: number }>("SELECT * FROM campaigns ORDER BY created_at DESC").map((r) => {
      const c = { ...defaultsCampaign(), ...JSON.parse(r.data), id: r.id, createdAt: r.created_at } as Campaign;
      const stats: Record<string, number> = {};
      for (const s of this.q<{ status: string; n: number }>("SELECT status, COUNT(*) n FROM enrollments WHERE campaign_id=? GROUP BY status", r.id))
        stats[s.status] = Number(s.n);
      stats.sent = Number(this.one<{ n: number }>("SELECT COUNT(*) n FROM messages WHERE direction='out' AND campaign_id=?", r.id)?.n ?? 0);
      return { ...c, stats };
    });
  }

  private saveCampaign(b: Partial<Campaign>) {
    const id = b.id || uid("cmp_");
    const existing = this.listCampaigns().find((c) => c.id === id);
    const data: Partial<Campaign> = { ...defaultsCampaign(), ...(existing ?? {}), ...b };
    delete (data as { stats?: unknown }).stats;
    data.steps = (data.steps ?? []).filter((s) => s.body?.trim()).map((s, i) => ({ delayDays: i === 0 ? 0 : Math.max(1, Number(s.delayDays) || 3), subject: String(s.subject ?? ""), body: String(s.body) }));
    if (!data.steps.length) throw new Error("Add at least one email step");
    if (!data.steps[0].subject) throw new Error("The first email needs a subject");
    data.dailyLimit = Math.max(1, Number(data.dailyLimit) || 50);
    this.sql.exec(
      "INSERT INTO campaigns(id,data,created_at) VALUES(?,?,?) ON CONFLICT(id) DO UPDATE SET data=excluded.data",
      id,
      JSON.stringify({ ...data, id: undefined, createdAt: undefined }),
      existing?.createdAt ?? now(),
    );
    return this.listCampaigns().find((c) => c.id === id);
  }

  private enroll(campaignId: string, b: { contactIds?: string[]; status?: string }) {
    let ids = b.contactIds ?? [];
    if (b.status) ids = this.q<{ id: string }>("SELECT id FROM contacts WHERE status=?", b.status).map((r) => r.id);
    let added = 0;
    for (const cid of ids) {
      const c = this.one<{ status: string }>("SELECT status FROM contacts WHERE id=?", cid);
      if (!c || c.status === "unsubscribed" || c.status === "bounced") continue;
      const r = this.sql.exec(
        "INSERT OR IGNORE INTO enrollments(id,campaign_id,contact_id,step,next_at,status,created_at) VALUES(?,?,?,?,?,?,?)",
        uid("en_"),
        campaignId,
        cid,
        0,
        now(),
        "active",
        now(),
      );
      added += r.rowsWritten > 0 ? 1 : 0;
    }
    return { added };
  }

  // ---------- inbox ----------

  private thread(id: string) {
    const m = this.one<{ contact_id: string }>("SELECT * FROM messages WHERE id=? AND channel IN ('email','form','booking')", id);
    if (!m) return [];
    const messages = m.contact_id
      ? this.q("SELECT * FROM messages WHERE contact_id=? AND channel IN ('email','form','booking') ORDER BY created_at", m.contact_id)
      : this.q("SELECT * FROM messages WHERE id=? AND channel IN ('email','form','booking')", id);
    return messages.map((message) => message.channel === "email" && typeof message.body === "string" ? { ...message, body: cleanReplyBody(message.body) } : message);
  }

  private emailAccounts() {
    return this.q<{ id: string; config: string; label: string; status: string; last_error: string | null }>("SELECT * FROM accounts WHERE kind='email'").map((a) => ({
      ...a,
      cfg: JSON.parse(a.config) as EmailConfig,
    }));
  }

  private replyMessage(id: string) {
    return this.one<{ channel: string; account_id: string; from_addr: string; from_name: string; subject: string; message_id: string; contact_id: string }>(
      "SELECT * FROM messages WHERE id=? AND direction='in' AND channel IN ('email','form','booking')",
      id,
    );
  }

  private replySender(message: { channel: string; account_id: string; contact_id: string }, requestedAccount?: string) {
    const accounts = this.emailAccounts();
    const selected = accounts.find((a) => a.id === (requestedAccount || message.account_id));
    if (message.channel === "email" && message.contact_id && selected && this.one(
      "SELECT id FROM marketing_jobs WHERE contact_id=? AND account_id=? AND status='sent' LIMIT 1", message.contact_id, selected.id,
    )) return { email: selected.cfg.email, account: selected };
    const resendInbox = selected?.cfg.provider === "resend" && selected.cfg.resendInboundAddress
      ? selected
      : accounts.find((a) => a.status === "ok" && a.cfg.provider === "resend" && a.cfg.resendInboundAddress);
    // Keep the whole conversation on Resend once its inbound address is
    // connected. A client's reply changes the message channel from `form` to
    // `email`; falling back to the Cloudflare binding at that point can reject
    // arbitrary recipients as unverified destinations and split the thread.
    if (resendInbox) return { email: resendInbox.cfg.email, account: resendInbox };
    const cloud = this.cloudflareLeadMail();
    if (cloud && (message.channel === "form" || (message.contact_id && this.one(
      "SELECT id FROM messages WHERE contact_id=? AND direction='out' AND from_addr=? LIMIT 1", message.contact_id, CLOUDFLARE_FROM,
    )))) return { email: CLOUDFLARE_FROM, cloud };
    const account = accounts.find((a) => a.id === (requestedAccount || message.account_id)) ?? accounts[0];
    return account ? { email: account.cfg.email, account } : undefined;
  }

  private async reply(id: string, b: { body?: string; subject?: string; accountId?: string; attachments?: { filename?: string; contentType?: string; content?: string; size?: number }[] }) {
    const m = this.replyMessage(id);
    if (!m) throw new Error("Message not found");
    const text = String(b.body ?? "").trim();
    if (!text) throw new Error("Write a reply first");
    if (!EMAIL_ADDRESS.test(m.from_addr)) throw new Error("No email address is available for this conversation");
    const sender = this.replySender(m, b.accountId);
    if (!sender) throw new Error("Connect a mailbox in Settings → Email accounts or enable Cloudflare Email Sending.");
    const enteredSubject = String(b.subject ?? "").replace(/[\r\n]+/g, " ").trim().slice(0, 200);
    const subject = enteredSubject || (m.subject ? (/^re:/i.test(m.subject) ? m.subject : `Re: ${m.subject}`) : "Re: your message");
    const attachments = (b.attachments ?? []).slice(0, 6).map((file) => ({
      filename: String(file.filename ?? "attachment").replace(/[\r\n/\\]/g, "_").slice(0, 120),
      contentType: String(file.contentType ?? "application/octet-stream").slice(0, 100),
      content: String(file.content ?? ""),
      size: Number(file.size) || Math.floor(String(file.content ?? "").length * .75),
    }));
    if (attachments.some((file) => !file.content || file.size > 8_000_000) || attachments.reduce((sum, file) => sum + file.size, 0) > 12_000_000)
      throw new Error("Attachments must be under 8 MB each and 12 MB total");
    const mail = { to: m.from_addr, toName: m.from_name, subject, body: text, replyTo: sender.account && withDefaults(sender.account.cfg).smtpHost === "smtp.gmail.com" ? sender.email : CLOUDFLARE_FROM, inReplyTo: m.message_id || undefined, attachments };
    const firstReply = !this.one("SELECT id FROM messages WHERE direction='out' AND channel='email' AND to_addr=? LIMIT 1", m.from_addr);
    if (sender.cloud) {
      const result = await sendCloudflareMail(sender.cloud, { ...mail, portrait: firstReply });
      this.recordOut({ accountId: "cloudflare", contactId: m.contact_id, to: m.from_addr, subject, body: text, messageId: result.messageId, from: CLOUDFLARE_FROM, attachments });
    } else if (sender.account) {
      const acc = sender.account;
      const messageId = await sendMail(acc.cfg, { ...mail, includePortrait: firstReply });
      this.recordOut({ accountId: acc.id, contactId: m.contact_id, to: m.from_addr, subject, body: text, messageId, from: acc.cfg.email, attachments });
    }
    this.sql.exec("UPDATE messages SET read=1 WHERE id=?", id);
    this.log("info", `Replied to ${m.from_addr}`);
    return { ok: true };
  }

  private async compose(b: { to?: string; subject?: string; body?: string; accountId?: string }) {
    const to = addrOf(String(b.to ?? ""));
    if (!/@/.test(to)) throw new Error("Enter a valid recipient");
    const acc = this.emailAccounts().find((a) => a.id === b.accountId) ?? this.emailAccounts()[0];
    if (!acc) throw new Error("Add an email account in Settings first");
    const subject = String(b.subject ?? "").trim() || "(no subject)";
    const body = String(b.body ?? "");
    const messageId = await sendMail(acc.cfg, { to, subject, body });
    const contactId = this.upsertContact({ email: to, source: "manual" });
    this.recordOut({ accountId: acc.id, contactId, to, subject, body, messageId, from: acc.cfg.email });
    return { ok: true };
  }

  private recordOut(o: { accountId: string; contactId?: string; campaignId?: string; to: string; subject: string; body: string; messageId: string; from: string; attachments?: { filename: string; contentType: string; size: number }[] }) {
    this.sql.exec(
      "INSERT INTO messages(id,direction,channel,account_id,contact_id,campaign_id,from_addr,to_addr,subject,body,message_id,meta,read,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?,1,?)",
      uid("msg_"),
      "out",
      "email",
      o.accountId,
      o.contactId ?? null,
      o.campaignId ?? null,
      o.from,
      o.to,
      o.subject,
      o.body,
      o.messageId,
      o.attachments?.length ? JSON.stringify({ attachments: o.attachments.map(({ filename, contentType, size }) => ({ filename, contentType, size })) }) : "",
      now(),
    );
  }

  private addInbound(o: {
    channel: string;
    accountId?: string;
    contactId?: string;
    from: string;
    fromName?: string;
    to?: string;
    subject?: string;
    body: string;
    messageId?: string;
    inReplyTo?: string;
    extId?: string;
    url?: string;
    meta?: unknown;
    at?: number;
  }): boolean {
    const r = this.sql.exec(
      `INSERT OR IGNORE INTO messages(id,direction,channel,account_id,contact_id,from_addr,from_name,to_addr,subject,body,message_id,in_reply_to,ext_id,url,meta,read,created_at)
       VALUES(?,?,?,?,?,?,?,?,?,?,?,?,?,?,?,0,?)`,
      uid("msg_"),
      "in",
      o.channel,
      o.accountId ?? null,
      o.contactId ?? null,
      o.from,
      o.fromName ?? "",
      o.to ?? "",
      o.subject ?? "",
      o.body,
      o.messageId ?? "",
      o.inReplyTo ?? "",
      o.extId ?? null,
      o.url ?? "",
      o.meta ? JSON.stringify(o.meta) : "",
      o.at ?? now(),
    );
    return r.rowsWritten > 0;
  }

  // ---------- public: website forms & bookings ----------

  private async lead(req: Request): Promise<Response> {
    const cors = { "access-control-allow-origin": "*", "access-control-allow-headers": "content-type" };
    if (req.method === "OPTIONS") return new Response(null, { status: 204, headers: { ...cors, "access-control-allow-methods": "POST" } });
    if (req.method !== "POST") return err("Use POST", 405);
    const ip = req.headers.get("cf-connecting-ip") || "?";
    const hits = (this.leadHits.get(ip) ?? []).filter((t) => t > now() - 3600_000);
    if (hits.length >= 10) return json({ error: "Too many submissions" }, 429, cors);
    hits.push(now());
    this.leadHits.set(ip, hits);

    const ct = req.headers.get("content-type") || "";
    let data: Record<string, string> = {};
    if (ct.includes("json")) data = Object.fromEntries(Object.entries(await req.json<Record<string, unknown>>()).map(([k, v]) => [k, String(v ?? "")]));
    else {
      const f = await req.formData();
      for (const [k, v] of f.entries()) if (typeof v === "string") data[k] = v;
    }
    const redirect = data._redirect;
    delete data._redirect;
    // Honeypot: real people never fill this hidden field.
    if (data._gotcha || data.company_website_hp) return redirect ? Response.redirect(redirect, 303) : json({ ok: true }, 200, cors);
    delete data._gotcha;
    const email = (data.email || data.Email || Object.values(data).find((v) => /^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(v)) || "").trim();
    const name = data.name || data.full_name || [data.first_name, data.last_name].filter(Boolean).join(" ");
    const formName = data._form || data.form || "Website form";
    delete data._form;
    const lines = Object.entries(data)
      .filter(([k, v]) => v && !["email", "name"].includes(k))
      .map(([k, v]) => `${k.replace(/[_-]/g, " ")}: ${v}`);
    const { email: recipient, account: sender } = this.leadNotificationSettings();
    const body = lines.join("\n") || "(empty form)";
    this.ctx.storage.transactionSync(() => {
      const contactId = EMAIL_ADDRESS.test(email) ? this.upsertContact({ email, name, phone: data.phone, company: data.company || data.business, website: data.website, source: "website" }) : undefined;
      this.addInbound({
        channel: "form",
        accountId: sender,
        contactId,
        from: email || data.phone || "Website visitor",
        fromName: name,
        subject: formName,
        body,
        meta: { page: req.headers.get("referer") || "", fields: data },
      });
      if (recipient) {
        this.sql.exec("INSERT INTO lead_notifications(id,recipient,account_id,reply_to,subject,body,due_at) VALUES(?,?,?,?,?,?,?)",
          uid("lead_"), recipient, sender ?? "", EMAIL_ADDRESS.test(email) ? email : null, "New website form submission",
          [`Form: ${formName}`, name && `Name: ${name}`, email && `Email: ${email}`, "", body].filter(Boolean).join("\n"),
          now());
      }
    });
    if (recipient && (sender || this.cloudflareLeadMail())) this.ctx.waitUntil(this.sendLeadNotifications());
    this.log("info", `New form submission from ${email || name || "a visitor"}`);
    if (redirect && /^https?:\/\//.test(redirect)) return Response.redirect(redirect, 303);
    return json({ ok: true }, 200, cors);
  }

  private async sendLeadNotifications() {
    if (this.notifying) return;
    this.notifying = true;
    try {
      const accounts = this.emailAccounts();
      for (const n of this.q<{ id: string; recipient: string; account_id: string; reply_to: string | null; subject: string; body: string; attempts: number }>(
        "SELECT * FROM lead_notifications WHERE due_at<=? AND attempts<5 ORDER BY due_at LIMIT 10", now(),
      )) {
        try {
          const preferred = accounts.find((a) => a.id === n.account_id && a.status === "ok");
          const selectedId = preferred?.id || this.leadNotificationSettings().account;
          const sender = accounts.find((a) => a.id === selectedId && a.status === "ok");
          if (!sender && !this.cloudflareLeadMail()) {
            this.sql.exec("UPDATE lead_notifications SET due_at=? WHERE id=?", now() + 300_000, n.id);
            continue;
          }
          await this.sendFormMail(sender?.cfg, { to: n.recipient, replyTo: n.reply_to ?? undefined, subject: n.subject, body: n.body });
          this.sql.exec("DELETE FROM lead_notifications WHERE id=?", n.id);
        } catch {
          this.sql.exec("UPDATE lead_notifications SET attempts=attempts+1,due_at=? WHERE id=?", now() + 300_000 * 2 ** n.attempts, n.id);
          this.log("warn", n.attempts === 4 ? "Form notification failed after five attempts. The submission is in Inbox." : "Form notification delivery failed. The dashboard will retry.");
        }
      }
    } finally {
      this.notifying = false;
    }
  }

  /** Cal.com webhook (BOOKING_CREATED / RESCHEDULED / CANCELLED). */
  private async calHook(req: Request, url: URL): Promise<Response> {
    if (req.method !== "POST") return err("Use POST", 405);
    const raw = await req.text();
    const key = url.searchParams.get("key") || "";
    const calSecret = this.setting("cal_secret");
    const sig = req.headers.get("x-cal-signature-256") || "";
    const keyOk = safeEqual(key, this.setting("hook_key")!);
    const sigOk = calSecret ? safeEqual(sig, hex(await hmac(calSecret, raw))) : false;
    if (!keyOk && !sigOk) return err("Unauthorized", 401);
    const evt = JSON.parse(raw) as { triggerEvent?: string; payload?: Record<string, unknown> };
    const p = (evt.payload ?? {}) as {
      uid?: string;
      title?: string;
      startTime?: string;
      endTime?: string;
      attendees?: { name?: string; email?: string; timeZone?: string }[];
      responses?: Record<string, { value?: unknown } | unknown>;
      additionalNotes?: string;
      description?: string;
      metadata?: { videoCallUrl?: string };
      location?: string;
      rescheduleUid?: string;
    };
    if (evt.triggerEvent === "PING") {
      this.setSetting("cal_webhook_received", String(now()));
      return json({ ok: true });
    }
    const att = p.attendees?.[0] ?? {};
    const trigger = evt.triggerEvent || "BOOKING_CREATED";
    const status = /CANCEL/.test(trigger) ? "cancelled" : /RESCHEDULE/.test(trigger) ? "rescheduled" : "booked";
    const meeting = p.metadata?.videoCallUrl || (typeof p.location === "string" && /^https?:/.test(p.location) ? p.location : "");
    const notes = [p.additionalNotes || p.description || ""]
      .concat(
        Object.entries(p.responses ?? {})
          .filter(([k]) => !["name", "email", "guests", "location", "rescheduleReason"].includes(k))
          .map(([k, v]) => {
            const val = v && typeof v === "object" && "value" in v ? (v as { value: unknown }).value : v;
            return val ? `${k}: ${typeof val === "string" ? val : JSON.stringify(val)}` : "";
          }),
      )
      .filter(Boolean)
      .join("\n");
    const bUid = p.uid || uid("bk_");
    if (p.rescheduleUid) this.sql.exec("UPDATE bookings SET status='rescheduled' WHERE uid=?", p.rescheduleUid);
    this.sql.exec(
      `INSERT INTO bookings(id,uid,title,start_at,end_at,name,email,status,notes,meeting_url,raw,created_at) VALUES(?,?,?,?,?,?,?,?,?,?,?,?)
       ON CONFLICT(uid) DO UPDATE SET title=excluded.title, start_at=excluded.start_at, end_at=excluded.end_at, status=excluded.status,
       notes=excluded.notes, meeting_url=COALESCE(NULLIF(excluded.meeting_url,''), meeting_url)`,
      uid("bk_"),
      bUid,
      p.title || "Call",
      Date.parse(p.startTime || "") || now(),
      Date.parse(p.endTime || "") || now(),
      att.name || "",
      (att.email || "").toLowerCase(),
      status,
      notes,
      meeting,
      raw.slice(0, 20000),
      now(),
    );
    const contactId = att.email ? this.upsertContact({ email: att.email, name: att.name, source: "booking" }) : undefined;
    if (contactId) this.sql.exec("UPDATE contacts SET status='booked' WHERE id=? AND status IN ('new','contacted','replied')", contactId);
    const when = p.startTime ? new Date(p.startTime).toUTCString() : "";
    this.addInbound({
      channel: "booking",
      contactId,
      from: att.email || "Cal.com",
      fromName: att.name,
      subject: `${status === "cancelled" ? "Cancelled" : status === "rescheduled" ? "Rescheduled" : "New booking"}: ${p.title || "Call"}`,
      body: [`When: ${when}`, att.timeZone ? `Their time zone: ${att.timeZone}` : "", meeting ? `Meeting link: ${meeting}` : "", notes].filter(Boolean).join("\n"),
      extId: `cal:${bUid}:${trigger}:${p.startTime}`,
      url: meeting,
    });
    this.setSetting("cal_webhook_received", String(now()));
    this.log("info", `Booking ${status}: ${att.name || att.email || ""} (${when})`);
    return json({ ok: true });
  }

  // ---------- settings ----------

  private cloudflareLeadMail() {
    return this.env.CLOUDFLARE_LEAD_MAIL === "1" ? this.env.EMAIL : undefined;
  }

  private async sendFormMail(sender: EmailConfig | undefined, mail: { to: string; subject: string; body: string; replyTo?: string }) {
    const email = this.cloudflareLeadMail();
    if (email) return sendCloudflareMail(email, mail);
    if (!sender) throw new Error("Notification sending account is unavailable");
    return sendMail(sender, mail);
  }

  private leadNotificationSettings() {
    const email = this.setting("lead_notify_email") ?? this.env.LEAD_NOTIFY_EMAIL ?? "";
    const explicitAccount = this.setting("lead_notify_account");
    const connected = email ? this.emailAccounts().filter((a) => a.status === "ok") : [];
    const account = explicitAccount || connected.find((a) => a.cfg.email.toLowerCase() === email.toLowerCase())?.id || connected[0]?.id;
    return { email, account };
  }

  private settingsOut(url: URL) {
    const origin = url.origin;
    const key = this.setting("hook_key")!;
    const leadNotify = this.leadNotificationSettings();
    return {
      timezone: this.setting("timezone") || "Asia/Dhaka",
      anthropicKeySet: !!this.setting("anthropic_key"),
      calSecretSet: !!this.setting("cal_secret"),
      calConnected: Boolean(this.setting("cal_webhook_received") || this.one("SELECT 1 FROM bookings LIMIT 1")),
      passwordFromEnv: !!this.env.ADMIN_PASSWORD,
      calWebhookUrl: `${origin}/api/hooks/cal?key=${key}`,
      leadNotifyEmail: leadNotify.email,
      leadNotifyAccount: this.setting("lead_notify_account") || "",
      cloudflareLeadMail: Boolean(this.cloudflareLeadMail()),
      cloudflareEmailAddress: CLOUDFLARE_FROM,
      leadNotifySender: (this.cloudflareLeadMail() ? CLOUDFLARE_FROM : "") || this.emailAccounts().find((a) => a.id === leadNotify.account && a.status === "ok")?.cfg.email || "",
      leadEndpoint: `${origin}/api/lead`,
      unsubscribeLine: this.setting("unsubscribe_line") ?? "If this isn't relevant, just reply \"no thanks\" and I won't email again.",
    };
  }

  private async saveSettings(b: Record<string, string>, url: URL) {
    if (typeof b.leadNotifyEmail === "string") {
      const email = b.leadNotifyEmail.trim();
      const account = b.leadNotifyAccount || "";
      if (email && (!EMAIL_ADDRESS.test(email) || (account && !this.emailAccounts().some((a) => a.id === account && a.status === "ok"))))
        throw new Error("Enter a valid recipient and choose a connected sender or Automatic");
      this.setSetting("lead_notify_email", email);
      this.setSetting("lead_notify_account", email ? account : "");
    }
    if (b.timezone) {
      try {
        new Intl.DateTimeFormat("en-US", { timeZone: b.timezone });
        this.setSetting("timezone", b.timezone);
      } catch {
        throw new Error("Unknown time zone");
      }
    }
    if (typeof b.unsubscribeLine === "string") this.setSetting("unsubscribe_line", b.unsubscribeLine);
    if (b.anthropicKey) this.setSetting("anthropic_key", b.anthropicKey.trim());
    if (b.calSecret) this.setSetting("cal_secret", b.calSecret.trim());
    if (b.newPassword) {
      if (b.newPassword.length < 8) throw new Error("Use at least 8 characters for the password");
      this.setSetting("password_hash", await hashPassword(b.newPassword));
      this.setSetting("session_secret", uid() + uid() + uid()); // signs everyone else out
    }
    if (b.rotateHookKey) this.setSetting("hook_key", uid() + uid());
    return this.settingsOut(url);
  }

  private marketingUnsubscribe(req: Request, url: URL) {
    if (req.method !== "GET" && req.method !== "POST") return err("Method not allowed", 405);
    const token = url.searchParams.get("token") ?? "";
    if (!/^[a-z0-9-]{30,100}$/i.test(token) || !this.one("SELECT id FROM marketing_leads WHERE token=?", token)) {
      return new Response("Unsubscribe link not found.", { status: 404 });
    }
    if (req.method === "POST") {
      this.ctx.storage.transactionSync(() => {
        this.sql.exec("UPDATE marketing_leads SET unsubscribed_at=? WHERE token=? AND unsubscribed_at IS NULL", now(), token);
        this.sql.exec("UPDATE marketing_jobs SET status='cancelled' WHERE status IN ('scheduled','waiting') AND lead_id=(SELECT id FROM marketing_leads WHERE token=?)", token);
      });
    }
    const content = req.method === "POST"
      ? "<p>You have been unsubscribed from marketing emails.</p>"
      : '<p>Stop receiving marketing emails from Ramjan Ali.</p><form method="post"><button>Unsubscribe</button></form>';
    return new Response(`<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>Unsubscribe</title><main><h1>Email preferences</h1>${content}</main></html>`, {
      headers: { "content-type": "text/html; charset=utf-8", "cache-control": "no-store", "referrer-policy": "no-referrer" },
    });
  }

  private marketingLead(email: string) {
    return this.one<{ id: string; unsubscribed_at: number | null; archived: number }>(`
      SELECT l.id,l.unsubscribed_at,EXISTS(SELECT 1 FROM marketing_lead_archive a WHERE a.lead_id=l.id) AS archived
      FROM marketing_leads l WHERE l.email=?`, email);
  }

  private saveMarketingLead(email: string, name: string, source: string, subscribedAt: number, archivedId?: string) {
    if (archivedId) {
      this.sql.exec("UPDATE marketing_leads SET name=?,consent_source=?,subscribed_at=? WHERE id=?",
        name, source, subscribedAt, archivedId);
      this.sql.exec("DELETE FROM marketing_lead_archive WHERE lead_id=?", archivedId);
      return archivedId;
    }
    const id = uid();
    this.sql.exec("INSERT INTO marketing_leads(id,email,name,consent_source,subscribed_at,token) VALUES(?,?,?,?,?,?)",
      id, email, name, source, subscribedAt, uid() + uid());
    return id;
  }

  private async marketing(req: Request, section?: string, id?: string) {
    const method = req.method;
    if (section === "leads" && method === "GET") {
      return json(this.q(`SELECT l.id,l.email,l.name,l.consent_source,l.subscribed_at,l.unsubscribed_at,
        d.business,d.website,d.phone,d.notes FROM marketing_leads l
        LEFT JOIN marketing_lead_details d ON d.lead_id=l.id
        WHERE NOT EXISTS (SELECT 1 FROM marketing_lead_archive a WHERE a.lead_id=l.id) ORDER BY l.subscribed_at DESC LIMIT 1000`));
    }
    if (section === "leads" && method === "POST" && id === "bulk") {
      const b = await this.body<{ emails?: string; format?: string; source?: string; consent?: boolean }>(req);
      const source = typeof b.source === "string" ? b.source.trim() : "";
      if (!source || source.length > 300 || b.consent !== true) return err("Document where everyone on the list opted in", 400);
      if (typeof b.emails !== "string" || b.emails.length > 1500000) return err("Paste up to 500 leads at a time", 400);
      let entries: string[][];
      try {
        entries = b.format === "spreadsheet" || b.format === "csv"
          ? delimitedLeadRows(b.emails, b.format === "csv" ? "," : "\t")
          : b.emails.split(/[,;\s]+/).filter(Boolean).map((email) => [email]);
      } catch {
        return err(b.format === "csv" ? "Check the CSV for unclosed quotes or export it again" : "Copy the cells directly from your spreadsheet and try again", 400);
      }
      if (!entries.length || entries.length > 500) return err("Paste between 1 and 500 leads", 400);

      const result = { added: 0, duplicates: 0, optedOut: 0, invalid: 0 };
      const seen = new Set<string>();
      const subscribedAt = now();
      this.ctx.storage.transactionSync(() => {
        for (const entry of entries) {
          const [address, name = "", business = "", website = "", phone = "", notes = ""] = entry;
          const email = address.toLowerCase();
          if (entry.length > 6 || email.length > 254 || !EMAIL_ADDRESS.test(email)
            || name.length > 120 || business.length > 160 || website.length > 500
            || phone.length > 60 || notes.length > 2000) {
            result.invalid++;
            continue;
          }
          if (seen.has(email)) {
            result.duplicates++;
            continue;
          }
          seen.add(email);
          const existing = this.marketingLead(email);
          if (existing?.unsubscribed_at != null || this.one("SELECT id FROM contacts WHERE email=? AND status='unsubscribed'", email)) {
            result.optedOut++;
          } else if (existing && !existing.archived) {
            result.duplicates++;
          } else {
            const leadId = this.saveMarketingLead(email, name, source, subscribedAt, existing?.id);
            if (business || website || phone || notes) {
              this.sql.exec(`INSERT INTO marketing_lead_details(lead_id,business,website,phone,notes) VALUES(?,?,?,?,?)
                ON CONFLICT(lead_id) DO UPDATE SET business=excluded.business,website=excluded.website,
                phone=excluded.phone,notes=excluded.notes`, leadId, business, website, phone, notes);
            }
            result.added++;
          }
        }
      });
      return json(result);
    }
    if (section === "leads" && method === "POST" && !id) {
      const b = await this.body<{ email?: string; name?: string; source?: string; consent?: boolean }>(req);
      const email = addrOf(String(b.email ?? ""));
      const source = String(b.source ?? "").trim().slice(0, 300);
      if (!EMAIL_ADDRESS.test(email) || !source || b.consent !== true) return err("Enter an email and document where they opted in", 400);
      const existing = this.marketingLead(email);
      if (existing && !existing.archived) return err("This email is already in Email Leads", 409);
      if (existing?.unsubscribed_at != null || this.one("SELECT id FROM contacts WHERE email=? AND status='unsubscribed'", email)) return err("This contact has opted out", 409);
      this.ctx.storage.transactionSync(() => {
        this.saveMarketingLead(email, String(b.name ?? "").trim().slice(0, 120), source, now(), existing?.id);
      });
      return json({ ok: true });
    }
    if (section === "leads" && method === "DELETE" && id) {
      this.sql.exec("UPDATE marketing_leads SET unsubscribed_at=? WHERE id=? AND unsubscribed_at IS NULL", now(), id);
      this.sql.exec("UPDATE marketing_jobs SET status='cancelled' WHERE lead_id=? AND status IN ('scheduled','waiting')", id);
      return json({ ok: true });
    }
    if (section === "templates" && method === "GET") return json(this.q("SELECT * FROM marketing_templates ORDER BY updated_at DESC LIMIT 200"));
    if (section === "templates" && method === "DELETE" && id) {
      this.sql.exec("DELETE FROM marketing_templates WHERE id=?", id);
      return json({ ok: true });
    }
    if (section === "templates" && method === "POST") {
      const b = await this.body<{ name?: string; subject?: string; body?: string }>(req);
      const name = String(b.name ?? "").trim();
      const subject = String(b.subject ?? "").trim();
      const body = String(b.body ?? "").trim();
      if (!name || name.length > 100 || !subject || subject.length > 200 || /[\r\n]/.test(subject) || !body || body.length > 20000) return err("Check the template name, subject and message", 400);
      if (id && !this.one("SELECT id FROM marketing_templates WHERE id=?", id)) return err("Template not found", 404);
      this.sql.exec("INSERT INTO marketing_templates VALUES(?,?,?,?,?) ON CONFLICT(id) DO UPDATE SET name=excluded.name,subject=excluded.subject,body=excluded.body,updated_at=excluded.updated_at",
        id ?? uid(), name, subject, body, now());
      return json({ ok: true });
    }
    if (section === "drafts" && method === "GET") {
      return json(this.q<{ id: string; content: string; updated_at: number }>(
        "SELECT id,content,updated_at FROM marketing_drafts ORDER BY updated_at DESC",
      ).map(({ id, content, updated_at }) => ({ ...JSON.parse(content), id, updated_at })));
    }
    if (section === "drafts" && method === "POST") {
      const b = await this.body<{ subject?: string; body?: string; accountId?: string; leadIds?: string[];
        sendTime?: string; followUps?: { days?: string; body?: string }[]; followUp?: { days?: string; body?: string } }>(req);
      const limit = (value: unknown, max: number) => typeof value === "string" ? value.slice(0, max) : "";
      const draft = {
        subject: limit(b?.subject, 200),
        body: limit(b?.body, 20000),
        accountId: limit(b?.accountId, 128),
        leadIds: Array.isArray(b?.leadIds) ? [...new Set(b.leadIds.filter((lead) => typeof lead === "string" && lead.length <= 128))].slice(0, 50) : [],
        sendTime: limit(b?.sendTime, 32),
        followUps: (Array.isArray(b?.followUps) ? b.followUps : b?.followUp ? [b.followUp] : [])
          .slice(0, 3).map((step) => ({ days: limit(step?.days, 2), body: limit(step?.body, 20000) })),
      };
      if (!draft.subject.trim() && !draft.body.trim() && !draft.followUps.some((step) => step.body.trim())) return err("Write a subject or message first", 400);
      const draftId = id ?? uid();
      const updatedAt = now();
      const content = JSON.stringify(draft);
      const changed = id
        ? this.sql.exec("UPDATE marketing_drafts SET content=?,updated_at=? WHERE id=?", content, updatedAt, id).rowsWritten
        : this.sql.exec("INSERT INTO marketing_drafts VALUES(?,?,?)", draftId, content, updatedAt).rowsWritten;
      return changed ? json({ id: draftId }) : err("Draft no longer exists", 404);
    }
    if (section === "drafts" && method === "DELETE" && id) {
      this.sql.exec("DELETE FROM marketing_drafts WHERE id=?", id);
      return json({ ok: true });
    }
    if (section === "jobs" && method === "GET" && id) {
      const message = this.one("SELECT body FROM marketing_jobs WHERE id=?", id);
      return message ? json(message) : err("Email not found", 404);
    }
    if (section === "jobs" && method === "GET") return json(this.q(
      `SELECT j.id,j.subject,j.due_at,j.sent_at,j.status,j.error,l.email AS recipient,f.delay_days,
        COALESCE(s.step, CASE WHEN f.job_id IS NOT NULL THEN 1 ELSE 0 END) AS step
        FROM marketing_jobs j JOIN marketing_leads l ON l.id=j.lead_id
        LEFT JOIN marketing_followups f ON f.job_id=j.id LEFT JOIN marketing_sequence_jobs s ON s.job_id=j.id
        ORDER BY j.due_at DESC LIMIT 1000`,
    ));
    if (section === "jobs" && method === "DELETE" && id) {
      const changed = this.ctx.storage.transactionSync(() => {
        const updated = this.sql.exec("UPDATE marketing_jobs SET status='cancelled' WHERE id=? AND status IN ('scheduled','waiting')", id).rowsWritten;
        if (updated) this.cancelMarketingDescendants(id);
        return updated;
      });
      return changed ? json({ ok: true }) : err("This email is no longer scheduled", 409);
    }
    if (section === "jobs" && method === "POST" && !id) {
      const b = await this.body<{ draftId?: string; leadIds?: string[]; accountId?: string; subject?: string; body?: string; dueAt?: number; followUps?: { days?: number; body?: string }[]; followUp?: { days?: number; body?: string } }>(req);
      const subject = String(b.subject ?? "").trim();
      const body = String(b.body ?? "").trim();
      const followUps = b.followUps ?? (b.followUp ? [b.followUp] : []);
      if (!Array.isArray(followUps) || followUps.length > 3 || followUps.some((step) =>
        !step || typeof step.body !== "string" || !step.body.trim() || step.body.length > 20000
        || typeof step.days !== "number" || !Number.isInteger(step.days) || step.days < 1 || step.days > 30)) {
        return err("Use up to three follow-ups, each with a message and a delay of 1–30 days", 400);
      }
      const dueAt = b.dueAt ?? now();
      if (!subject || subject.length > 200 || /[\r\n]/.test(subject) || !body || body.length > 20000) return err("Enter a subject and message", 400);
      if (!Number.isSafeInteger(dueAt) || (b.dueAt !== undefined && dueAt <= now())) return err("Choose a future send time", 400);
      const account = this.emailAccounts().find((account) => account.id === b.accountId && account.status === "ok" && withDefaults(account.cfg).smtpHost === "smtp.gmail.com" && account.cfg.password);
      if (!account) return err("Connect and test a Gmail mailbox first", 400);
      const ids = Array.isArray(b.leadIds) ? [...new Set(b.leadIds)] : [];
      if (!ids.length || ids.length > 50 || ids.some((lead) => typeof lead !== "string")) return err("Select 1–50 email leads", 400);
      const eligible = this.q(
        `SELECT l.id FROM marketing_leads l WHERE l.id IN (${ids.map(() => "?").join(",")})
         AND l.unsubscribed_at IS NULL
         AND NOT EXISTS (SELECT 1 FROM marketing_lead_archive a WHERE a.lead_id=l.id)
         AND NOT EXISTS (SELECT 1 FROM contacts c WHERE c.email=l.email AND c.status='unsubscribed')`, ...ids,
      );
      if (eligible.length !== ids.length) return err("One or more leads no longer accept marketing email", 409);
      if (b.draftId !== undefined && (typeof b.draftId !== "string" || !this.one("SELECT id FROM marketing_drafts WHERE id=?", b.draftId))) {
        return err("This draft was already queued or removed", 409);
      }
      this.ctx.storage.transactionSync(() => {
        for (const lead of ids) {
          const root = uid();
          this.sql.exec("INSERT INTO marketing_jobs(id,lead_id,account_id,subject,body,due_at,status) VALUES(?,?,?,?,?,?,'scheduled')",
            root, lead, account.id, subject, body, dueAt);
          if (followUps.length) this.sql.exec("INSERT INTO marketing_sequence_jobs(job_id,root_id,step) VALUES(?,?,0)", root, root);
          let previous = root;
          let plannedAt = dueAt;
          const followSubject = (/^re:/i.test(subject) ? subject : `Re: ${subject}`).slice(0, 200);
          for (const [index, step] of followUps.entries()) {
            const child = uid();
            const delay = step.days!;
            plannedAt += delay * DAY;
            this.sql.exec("INSERT INTO marketing_jobs(id,lead_id,account_id,subject,body,due_at,status) VALUES(?,?,?,?,?,?,'waiting')",
              child, lead, account.id, followSubject, step.body!.trim(), plannedAt);
            this.sql.exec("INSERT INTO marketing_followups VALUES(?,?,?)", child, previous, delay);
            this.sql.exec("INSERT INTO marketing_sequence_jobs(job_id,root_id,step) VALUES(?,?,?)", child, root, index + 1);
            previous = child;
          }
        }
        if (b.draftId) this.sql.exec("DELETE FROM marketing_drafts WHERE id=?", b.draftId);
      });
      return json({ ok: true, count: ids.length });
    }
    return err("Not found", 404);
  }

  private cancelMarketingDescendants(jobId: string) {
    this.sql.exec(`WITH RECURSIVE pending(id) AS (
      SELECT job_id FROM marketing_followups WHERE parent_id=?
      UNION ALL SELECT f.job_id FROM marketing_followups f JOIN pending p ON p.id=f.parent_id
    )
    UPDATE marketing_jobs SET status='cancelled', error='Previous email was not sent'
    WHERE status IN ('scheduled','waiting') AND id IN (SELECT id FROM pending)`, jobId);
  }

  private cancelRepliedMarketing(jobId?: string) {
    this.sql.exec(`UPDATE marketing_jobs AS j SET status='cancelled', error='Recipient replied'
      WHERE j.status IN ('scheduled','waiting') ${jobId ? "AND j.id=?" : ""} AND EXISTS (
        SELECT 1 FROM marketing_followups f
        LEFT JOIN marketing_sequence_jobs s ON s.job_id=f.job_id
        JOIN marketing_jobs root ON root.id=COALESCE(s.root_id,f.parent_id)
        JOIN messages m ON m.contact_id=root.contact_id AND m.account_id=root.account_id
        WHERE f.job_id=j.id AND m.channel='email' AND m.direction='in' AND (
          m.created_at>=root.sent_at OR EXISTS (
            SELECT 1 FROM marketing_sequence_jobs sent
            WHERE sent.root_id=s.root_id AND sent.message_id=m.in_reply_to
          )
        )
      )`, ...(jobId ? [jobId] : []));
  }

  private async sendScheduledMarketing(inboxBacklog: Set<string>) {
    this.sql.exec(`UPDATE marketing_jobs AS j SET status='cancelled', error='Recipient opted out'
      WHERE j.status IN ('scheduled','waiting') AND EXISTS (
        SELECT 1 FROM marketing_leads l WHERE l.id=j.lead_id AND (
          l.unsubscribed_at IS NOT NULL OR EXISTS (SELECT 1 FROM contacts c WHERE c.email=l.email AND c.status='unsubscribed')
        )
      )`);
    this.sql.exec(`WITH RECURSIVE stopped(id) AS (
      SELECT f.job_id FROM marketing_followups f JOIN marketing_jobs p ON p.id=f.parent_id
        WHERE p.status IN ('failed','cancelled')
      UNION SELECT f.job_id FROM marketing_followups f JOIN stopped s ON s.id=f.parent_id
    )
    UPDATE marketing_jobs SET status='cancelled', error='Previous email was not sent'
    WHERE status='waiting' AND id IN (SELECT id FROM stopped)`);
    this.cancelRepliedMarketing();
    const dhakaMidnight = Math.floor((now() + 6 * 3600_000) / DAY) * DAY - 6 * 3600_000;
    const jobs = this.q<{ id: string; account_id: string; email: string; name: string; token: string; subject: string; body: string; opted_out: number; parent_id: string | null; parent_message_id: string | null; root_message_id: string | null }>(
      `SELECT j.*, l.email, l.name, l.token, (l.unsubscribed_at IS NOT NULL OR EXISTS (
        SELECT 1 FROM contacts c WHERE c.email=l.email AND c.status='unsubscribed'
      )) AS opted_out, f.parent_id, parent.message_id AS parent_message_id, root.message_id AS root_message_id
      FROM marketing_jobs j JOIN marketing_leads l ON l.id=j.lead_id
      LEFT JOIN marketing_followups f ON f.job_id=j.id
      LEFT JOIN marketing_sequence_jobs parent ON parent.job_id=f.parent_id
      LEFT JOIN marketing_sequence_jobs step ON step.job_id=j.id
      LEFT JOIN marketing_sequence_jobs root ON root.job_id=step.root_id
      WHERE j.status='scheduled' AND j.due_at<=? ORDER BY j.due_at LIMIT 30`, now(),
    );
    if (!jobs.length) return;
    const accounts = this.emailAccounts();
    let attempts = 0;
    for (const job of jobs) {
      if (attempts >= 3) break;
      if (inboxBacklog.has(job.account_id) && job.parent_id) continue;
      if (job.parent_id) this.cancelRepliedMarketing(job.id);
      const account = accounts.find((account) => account.id === job.account_id && account.status === "ok" && withDefaults(account.cfg).smtpHost === "smtp.gmail.com" && account.cfg.password);
      const inboxUnavailable = accounts.some((candidate) => candidate.id === job.account_id && candidate.last_error?.startsWith("Inbox:"));
      if (!job.opted_out && inboxUnavailable) continue;
      if (job.opted_out || !account) {
        this.sql.exec("UPDATE marketing_jobs SET status=?, error=? WHERE id=? AND status='scheduled'",
          job.opted_out ? "cancelled" : "failed", job.opted_out ? "Recipient opted out" : "Gmail mailbox unavailable", job.id);
        this.cancelMarketingDescendants(job.id);
        continue;
      }
      const sent = this.one<{ n: number }>("SELECT COUNT(*) AS n FROM messages WHERE direction='out' AND account_id=? AND created_at>=?", account.id, dhakaMidnight)?.n ?? 0;
      if (sent >= (account.cfg.dailyLimit ?? 40)) continue;
      // Recheck consent when claiming a job, since an earlier SMTP call may have yielded.
      const claimed = this.sql.exec(`UPDATE marketing_jobs SET status='sending' WHERE id=? AND status='scheduled' AND EXISTS (
        SELECT 1 FROM marketing_leads l WHERE l.id=marketing_jobs.lead_id AND l.unsubscribed_at IS NULL
        AND NOT EXISTS (SELECT 1 FROM marketing_lead_archive a WHERE a.lead_id=l.id) AND NOT EXISTS (
          SELECT 1 FROM contacts c WHERE c.email=l.email AND c.status='unsubscribed'
        )
      )`, job.id).rowsWritten;
      if (!claimed) continue;
      attempts++;
      const body = `${job.body}\n\nUnsubscribe: https://ramjanaliakash.com/api/marketing/unsubscribe?token=${encodeURIComponent(job.token)}`;
      try {
        const inReplyTo = job.parent_message_id || undefined;
        const references = [...new Set([job.root_message_id, inReplyTo].filter(Boolean))].join(" ") || undefined;
        const messageId = await sendMail(account.cfg, { to: job.email, subject: job.subject, body, replyTo: account.cfg.email, inReplyTo, references });
        this.ctx.storage.transactionSync(() => {
          const sentAt = now();
          const contactId = this.one<{ id: string }>("SELECT id FROM contacts WHERE email=?", job.email)?.id
            ?? this.upsertContact({ email: job.email, name: job.name, source: "email-marketing" });
          this.recordOut({ accountId: account.id, contactId, to: job.email, subject: job.subject, body: job.body, messageId, from: account.cfg.email });
          this.sql.exec("UPDATE marketing_jobs SET status='sent', sent_at=?, contact_id=? WHERE id=?", sentAt, contactId, job.id);
          this.sql.exec("UPDATE marketing_sequence_jobs SET message_id=? WHERE job_id=?", messageId, job.id);
          this.sql.exec(`UPDATE marketing_jobs AS j SET status='scheduled', due_at=? + ? * (
            SELECT delay_days FROM marketing_followups WHERE job_id=j.id
          ) WHERE j.status='waiting' AND j.id IN (SELECT job_id FROM marketing_followups WHERE parent_id=?)`, sentAt, DAY, job.id);
        });
      } catch {
        // An SMTP timeout can happen after acceptance. Do not retry automatically.
        this.sql.exec("UPDATE marketing_jobs SET status='failed', error=? WHERE id=?", "Delivery could not be confirmed. Check Gmail before sending again.", job.id);
        this.cancelMarketingDescendants(job.id);
      }
    }
  }

  private stockEditorialQueue() {
    const key = "editorial_queue_count";
    if (this.setting(key) === String(EDITORIAL_QUEUE.length)) return;
    this.ctx.storage.transactionSync(() => {
      const existing = new Set(this.q<{ slug: string }>(
        "SELECT slug FROM blog_entries UNION SELECT slug FROM editorial_blog_imports",
      ).map(({ slug }) => slug));
      const builtIn = new Set(POSTS.map(({ slug }) => slug));
      const pending = EDITORIAL_QUEUE.filter(({ slug }) =>
        !existing.has(slug) && !builtIn.has(slug) && !RESERVED_BLOG_SLUGS.has(slug),
      );
      const timestamp = now();
      const occupied = this.q<{ publish_at: number }>(
        "SELECT publish_at FROM blog_entries WHERE status IN ('scheduled','published') AND publish_at > ?", timestamp,
      ).map(({ publish_at }) => publish_at);
      const slots = editorialSlots(timestamp, occupied, pending.length);
      for (const [index, { slug, title, excerpt, body }] of pending.entries()) {
        this.sql.exec("INSERT INTO blog_entries VALUES (?, ?, ?, ?, 'scheduled', ?, ?)",
          slug, title, excerpt, body, slots[index], timestamp);
        this.sql.exec("INSERT INTO editorial_blog_imports VALUES (?)", slug);
      }
      this.setSetting(key, String(EDITORIAL_QUEUE.length));
    });
  }

  // ---------- automation (cron) ----------

  async tick(): Promise<void> {
    if (this.ticking) return;
    this.ticking = true;
    try {
      try {
        this.stockEditorialQueue();
      } catch (error) {
        this.log("error", `Editorial queue: ${errMsg(error)}`);
      }
      await this.sendLeadNotifications();

      const inboxBacklog = await this.pollMail();
      await this.sendScheduledMarketing(inboxBacklog);
    } finally {
      this.ticking = false;
    }
  }

  private async pollMail() {
    const inboxBacklog = new Set<string>();
    for (const acc of this.emailAccounts()) {
      const c = withDefaults(acc.cfg);
      if (!c.imapHost || !c.password) continue;
      try {
        const r = await fetchNewMail(c);
        if (r.hasMore) inboxBacklog.add(acc.id);
        for (const mail of r.mails) {
          const contact = this.one<{ id: string }>("SELECT id FROM contacts WHERE email=?", mail.from);
          const refs = [mail.inReplyTo, ...mail.references.split(/\s+/)].filter(Boolean);
          const original = refs.length
            ? this.one<{ contact_id: string; campaign_id: string }>(
                `SELECT contact_id, campaign_id FROM messages WHERE direction='out' AND message_id IN (${refs.map(() => "?").join(",")}) LIMIT 1`,
                ...refs,
              )
            : undefined;
          const contactId = contact?.id ?? original?.contact_id;
          // Only replies from people we emailed (or answering our emails) go to the inbox.
          const emailed = contactId && this.one("SELECT id FROM messages WHERE direction='out' AND contact_id=? LIMIT 1", contactId);
          if (!emailed && !original) continue;
          const added = this.addInbound({
            channel: "email",
            accountId: acc.id,
            contactId,
            from: mail.from,
            fromName: mail.fromName,
            to: c.email,
            subject: mail.subject,
            body: cleanReplyBody(mail.body),
            messageId: mail.messageId,
            inReplyTo: mail.inReplyTo,
            extId: `mail:${mail.messageId || `${acc.id}:${mail.uid}`}`,
            at: mail.date,
          });
          if (!added || !contactId) continue;
          const unsub = /\b(unsubscribe|remove me|stop emailing|no thanks|not interested)\b/i.test(mail.body.slice(0, 300));
          if (unsub) {
            this.ctx.storage.transactionSync(() => {
              this.sql.exec("UPDATE marketing_leads SET unsubscribed_at=? WHERE email=? AND unsubscribed_at IS NULL", now(), mail.from);
              this.sql.exec(`UPDATE marketing_jobs SET status='cancelled', error='Recipient opted out'
                WHERE status IN ('scheduled','waiting') AND lead_id IN (SELECT id FROM marketing_leads WHERE email=?)`, mail.from);
            });
          }
          const status = unsub ? "unsubscribed" : "replied";
          this.sql.exec("UPDATE contacts SET status=?, updated_at=? WHERE id=?", status, now(), contactId);
          this.sql.exec("UPDATE enrollments SET status='replied' WHERE contact_id=? AND status='active'", contactId);
          this.log("info", `Reply from ${mail.from}${unsub ? " (asked to stop)" : ""}`);
        }
        acc.cfg.imapUid = r.uid;
        acc.cfg.imapValidity = r.validity;
        this.sql.exec(`UPDATE accounts SET config=?,
          status=CASE WHEN last_error LIKE 'Inbox:%' THEN 'ok' ELSE status END,
          last_error=CASE WHEN last_error LIKE 'Inbox:%' THEN NULL ELSE last_error END WHERE id=?`, JSON.stringify(acc.cfg), acc.id);
      } catch (e) {
        this.sql.exec("UPDATE accounts SET status='error', last_error=? WHERE id=? AND (status='ok' OR last_error LIKE 'Inbox:%')", `Inbox: ${errMsg(e)}`, acc.id);
        this.log("warn", `Checking ${c.email} failed: ${errMsg(e)}`);
      }
    }
    return inboxBacklog;
  }

}

function defaultsCampaign(): Omit<Campaign, "id" | "createdAt"> {
  return { name: "New campaign", steps: [], accountIds: [], dailyLimit: 50, status: "draft", autoSources: [], startHour: 9, endHour: 18, weekdaysOnly: true };
}

/** Minimal CSV parser (handles quotes). Returns rows keyed by lower-cased header. */
function parseCsv(text: string): Record<string, string>[] {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let q = false;
  const sep = (text.split("\n")[0].match(/\t/g)?.length ?? 0) > (text.split("\n")[0].match(/,/g)?.length ?? 0) ? "\t" : ",";
  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (q) {
      if (ch === '"' && text[i + 1] === '"') {
        cell += '"';
        i++;
      } else if (ch === '"') q = false;
      else cell += ch;
    } else if (ch === '"') q = true;
    else if (ch === sep) {
      row.push(cell);
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      row.push(cell);
      rows.push(row);
      row = [];
      cell = "";
    } else cell += ch;
  }
  if (cell || row.length) {
    row.push(cell);
    rows.push(row);
  }
  const clean = rows.filter((r) => r.some((c) => c.trim()));
  if (!clean.length) return [];
  const hasHeader = !clean[0].some((c) => /@/.test(c));
  const header = hasHeader ? clean[0].map((h) => h.trim().toLowerCase()) : ["email", "name", "company", "website"];
  return (hasHeader ? clean.slice(1) : clean).map((r) => Object.fromEntries(header.map((h, i) => [h, (r[i] ?? "").trim()])));
}
