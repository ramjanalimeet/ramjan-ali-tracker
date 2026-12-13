// Personal vault: bank/account cards and stored documents (Personal Information pages).

/** What kind of institution a bank card is (shown as the pill on the card). */
export const BANK_TYPES = ["Bank", "Mobile banking", "Card issuer", "Investment", "Other"] as const;
/** Kinds of account inside one bank. */
export const ACCOUNT_TYPES = ["Savings", "Current", "Salary", "Credit card", "Debit card", "Mobile wallet", "DPS / FDR", "Loan", "Other"] as const;

/** Preset card covers; `cover` holds the id, or "image" when `coverImage` is set. */
export const BANK_COVERS = [
  { id: "forest", css: "linear-gradient(135deg, #1d4d12 0%, #2f8f2f 100%)" },
  { id: "ocean", css: "linear-gradient(135deg, #0f2f5c 0%, #2563eb 100%)" },
  { id: "plum", css: "linear-gradient(135deg, #3b1450 0%, #8b3fb5 100%)" },
  { id: "sunset", css: "linear-gradient(135deg, #b4380f 0%, #f59e0b 100%)" },
  { id: "rose", css: "linear-gradient(135deg, #8a1538 0%, #e5484d 100%)" },
  { id: "teal", css: "linear-gradient(135deg, #0b4a4a 0%, #0d9488 100%)" },
  { id: "graphite", css: "linear-gradient(135deg, #1f1f1d 0%, #55554f 100%)" },
  { id: "sand", css: "linear-gradient(135deg, #8c6a3a 0%, #d6b37a 100%)" },
] as const;

export type BankAccount = {
  id: string;
  label: string;
  type: string;
  holder: string;
  number: string;
  branch: string;
  routing: string;
  swift: string;
  phone: string;
  notes: string;
};
export const ACCOUNT_FIELDS = ["label", "type", "holder", "number", "branch", "routing", "swift", "phone"] as const;
export const MAX_ACCOUNTS = 30;

export type BankEntry = {
  name: string;
  type: string;
  notes: string;
  cover: string;
  coverImage: string;
  accounts: BankAccount[];
};
export type BankRecord = BankEntry & { id: string; revision: number; updatedAt: number };

export const DOC_CATEGORIES = ["Identity", "Bank & finance", "Property", "Education", "Medical", "Work", "Other"] as const;

export type FolderEntry = { name: string; parentId: string; color: string };
export type FolderRecord = FolderEntry & { id: string; revision: number; updatedAt: number };
export const FOLDER_COLORS = ["#2f8f2f", "#2563eb", "#d97706", "#8b3fb5", "#e5484d", "#0d9488", "#55554f"] as const;

export type DocumentEntry = {
  name: string;
  /** "" means the top level. */
  folderId: string;
  category: string;
  notes: string;
  fileName: string;
  mime: string;
  size: number;
};
export type DocumentRecord = DocumentEntry & { id: string; revision: number; updatedAt: number };

/** Raw bytes per upload chunk (stays under the Durable Object 2 MB row limit once stored). */
export const DOC_CHUNK_BYTES = 1_500_000;
export const DOC_MAX_BYTES = 25_000_000;
export const COVER_IMAGE_MAX = 400_000;

/** Older bank cards stored one account's fields on the card itself. */
export function normalizeBank<T extends Partial<BankEntry> & Record<string, unknown>>(raw: T): T & BankEntry {
  if (Array.isArray(raw.accounts)) return raw as T & BankEntry;
  const legacy = ["holder", "number", "branch", "routing", "swift", "phone"].some((key) => raw[key]);
  const account: BankAccount = {
    id: "legacy", label: "", type: raw.type === "Mobile banking" ? "Mobile wallet" : String(raw.type ?? "").includes("card") ? "Credit card" : "Savings",
    holder: String(raw.holder ?? ""), number: String(raw.number ?? ""), branch: String(raw.branch ?? ""), routing: String(raw.routing ?? ""),
    swift: String(raw.swift ?? ""), phone: String(raw.phone ?? ""), notes: "",
  };
  const type = raw.type === "Mobile banking" ? "Mobile banking" : String(raw.type ?? "").includes("card") ? "Card issuer" : "Bank";
  return { ...raw, type, accounts: legacy ? [account] : [] } as T & BankEntry;
}

// ---------- Goals ----------
export const GOAL_CATEGORIES = [
  { id: "Money", color: "#2f8f2f", icon: "sparkle" },
  { id: "YouTube", color: "#e5484d", icon: "video" },
  { id: "Business", color: "#2563eb", icon: "folder" },
  { id: "Health", color: "#0d9488", icon: "check" },
  { id: "Learning", color: "#8b3fb5", icon: "book" },
  { id: "Personal", color: "#d97706", icon: "users" },
] as const;
export type GoalPeriod = "month" | "year";
export type GoalEntry = {
  title: string;
  period: GoalPeriod;
  /** "2026-12" for a month, "2026" for a year. */
  periodKey: string;
  category: string;
  /** 0 means a yes/no goal that is simply done or not. */
  target: number;
  current: number;
  unit: string;
  done: boolean;
  notes: string;
};
export type GoalRecord = GoalEntry & { id: string; revision: number; updatedAt: number };

export function goalProgress(goal: Pick<GoalEntry, "target" | "current" | "done">) {
  if (goal.done) return 1;
  return goal.target > 0 ? Math.min(goal.current / goal.target, 1) : 0;
}
