export const PROJECT_STATUSES = ["Active", "Pending", "Paused", "Completed"] as const;
export const PROJECT_TYPES = ["One-time", "Monthly"] as const;
export type ProjectType = (typeof PROJECT_TYPES)[number];
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export type ProjectInput = {
  title: string;
  client: string;
  status: ProjectStatus;
  startDate: string;
  dueDate: string;
  projectType: ProjectType;
  valueCents: number;
  notes: string;
  fields: { name: string; value: string }[];
};

export type Project = ProjectInput & { id: string; revision: number; receivedCents: number };


export type ProjectPayment = { id: string; amountCents: number; paidOn: string | null; note: string };
export type EarningsEntry = ProjectPayment & { project: string; client: string };
export type BdtRate = { rate: number; date: string };

export function dhakaDay(time = Date.now()) {
  return new Date(time + 6 * 3600_000).toISOString().slice(0, 10);
}
