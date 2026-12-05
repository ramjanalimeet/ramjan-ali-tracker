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
