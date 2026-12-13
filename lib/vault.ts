// Personal vault: bank/account cards and stored documents (Personal Information pages).

export const BANK_TYPES = ["Bank account", "Mobile banking", "Credit / debit card", "Savings / DPS", "Other"] as const;
export type BankType = (typeof BANK_TYPES)[number];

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

export type BankEntry = {
  name: string;
  type: string;
  holder: string;
  number: string;
  branch: string;
  routing: string;
  swift: string;
  phone: string;
  notes: string;
  cover: string;
  coverImage: string;
};
export type BankRecord = BankEntry & { id: string; revision: number; updatedAt: number };

export const DOC_CATEGORIES = ["Identity", "Bank & finance", "Property", "Education", "Medical", "Work", "Other"] as const;

export type DocumentEntry = {
  name: string;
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
