const DAY_MS = 86_400_000;
const HOUR_MS = 3_600_000;
const DHAKA_OFFSET = 6 * HOUR_MS;
const HOURS = [9, 13, 18];

export function editorialSlots(timestamp: number, occupied: readonly number[], count: number) {
  const localDay = (time: number) => Math.floor((time + DHAKA_OFFSET) / DAY_MS);
  const existing = new Set(occupied);
  const perDay = new Map<number, number>();
  for (const time of occupied) {
    const day = localDay(time);
    perDay.set(day, (perDay.get(day) ?? 0) + 1);
  }
  const slots: number[] = [];
  for (let day = localDay(timestamp) + 1; slots.length < count; day++) {
    let used = perDay.get(day) ?? 0;
    for (const hour of HOURS) {
      if (used >= HOURS.length || slots.length >= count) break;
      const slot = day * DAY_MS + hour * HOUR_MS - DHAKA_OFFSET;
      if (existing.has(slot)) continue;
      slots.push(slot);
      used++;
    }
  }
  return slots;
}
