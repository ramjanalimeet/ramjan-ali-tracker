export const PROJECT_STATUSES = ["Active", "Pending", "Paused", "Completed"] as const;
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export type ProjectInput = {
  title: string;
  client: string;
  status: ProjectStatus;
  dueDate: string;
  valueCents: number;
  receivedCents: number;
  notes: string;
  fields: { name: string; value: string }[];
};

export type Project = ProjectInput & { id: string; revision: number };
