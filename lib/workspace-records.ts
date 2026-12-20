export const WORKSPACE_PAGES = ["youtube-content", "sponsorship", "money-paid", "money-owed"] as const;
export type WorkspacePage = (typeof WORKSPACE_PAGES)[number];
export const CONTENT_STAGES = ["Ideas", "Working", "Published"] as const;

export function contentStage(stage: string) {
  if (stage === "Idea" || stage === "Ideas") return "Ideas";
  if (stage === "Published") return "Published";
  return "Working";
}
export const CONTENT_FORMATS = ["Video", "Short", "Live"] as const;
export const SPONSOR_STAGES = ["In discussion", "Confirmed", "Delivered", "Closed"] as const;

/** Content earnings live in the "sponsorship" records; `format` holds the source. Older rows have none: they were sponsorships. */
export const EARNING_SOURCES = ["YouTube AdSense", "Sponsorship", "Facebook", "TikTok", "Affiliate", "Other"] as const;
export type EarningSource = (typeof EARNING_SOURCES)[number];
export function earningSource(format: string): EarningSource {
  return EARNING_SOURCES.find((source) => source === format) ?? "Sponsorship";
}
export const EARNING_STATES = ["Received", "Partial", "Pending"] as const;
export type EarningState = (typeof EARNING_STATES)[number];
export function earningState(record: Pick<WorkspaceEntry, "amount" | "received">): EarningState {
  return record.received >= record.amount ? "Received" : record.received > 0 ? "Partial" : "Pending";
}

export type WorkspaceEntry = {
  title: string;
  date: string;
  status: string;
  format: string;
  link: string;
  notes: string;
  amount: number;
  received: number;
};
export type WorkspaceRecord = WorkspaceEntry & { id: string; revision: number };

export const LOAN_STATES = ["Pending", "Partial", "Done"] as const;
export type LoanState = (typeof LOAN_STATES)[number];

/** Repaid amount for a loan; older "Repaid" entries had no amount recorded. */
export function loanRepaid(record: Pick<WorkspaceEntry, "amount" | "received" | "status">) {
  return record.status === "Repaid" ? record.amount : Math.min(record.received || 0, record.amount);
}

export function loanState(record: Pick<WorkspaceEntry, "amount" | "received" | "status">): LoanState {
  const repaid = loanRepaid(record);
  return repaid >= record.amount ? "Done" : repaid > 0 ? "Partial" : "Pending";
}
