export const PROJECT_STATUSES = ["Active", "Pending", "Paused", "Completed"] as const;
export const PROJECT_TYPES = ["One-time", "Monthly"] as const;
export type ProjectType = (typeof PROJECT_TYPES)[number];
export type ProjectStatus = (typeof PROJECT_STATUSES)[number];

export const FIELD_TYPES = ["Text", "Date", "Number", "Link"] as const;
export type FieldType = (typeof FIELD_TYPES)[number];
export const CONTACT_FIELDS = ["clientEmail", "clientPhone", "clientWebsite", "loginUrl", "loginUsername", "loginReference"] as const;
export type ProjectContact = Partial<Record<(typeof CONTACT_FIELDS)[number], string>>;

export type ProjectInput = {
  title: string;
  client: string;
  status: ProjectStatus;
  startDate: string;
  dueDate: string;
  projectType: ProjectType;
  valueCents: number;
  notes: string;
  fields: { name: string; value: string; type?: FieldType }[];
} & ProjectContact;

export type Project = ProjectInput & { id: string; revision: number; receivedCents: number };


export type ProjectPayment = { id: string; amountCents: number; paidOn: string | null; note: string; projectType?: ProjectType };
export type EarningsEntry = ProjectPayment & { project: string; client: string };
export const BDT_PER_USD = 120;

export function dhakaDay(time = Date.now()) {
  return new Date(time + 6 * 3600_000).toISOString().slice(0, 10);
}
