export const TASK_CATEGORIES = ["Project tasks", "Marketing", "Meetings"] as const;
export type TaskCategory = (typeof TASK_CATEGORIES)[number];
export type TaskInput = { title: string; day: string; category: TaskCategory; done: boolean; time: string; daily?: boolean };
export type WeekTask = TaskInput & { id: string; revision: number; startDay?: string };
export type WeekMeeting = { id: string; title: string; start_at: number; name: string; meeting_url: string };
export type TaskWeek = { tasks: WeekTask[]; meetings: WeekMeeting[] };

export function shiftDay(day: string, offset: number) {
  const date = new Date(day + "T00:00:00Z");
  date.setUTCDate(date.getUTCDate() + offset);
  return date.toISOString().slice(0, 10);
}

export function saturdayOf(day: string) {
  return shiftDay(day, -((new Date(day + "T00:00:00Z").getUTCDay() + 1) % 7));
}
