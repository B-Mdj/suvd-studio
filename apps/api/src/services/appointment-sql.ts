/** How long an unpaid appointment keeps its slot. */
export const HOLD_MS = 15 * 60 * 1000;

/** PENDING appointments created at or before this no longer hold their slot. */
export function getHoldCutoff(now: Date): number {
  return now.getTime() - HOLD_MS;
}

/** SQL: whether the row still holds its slot. `cutoff` is the bound hold cutoff. */
export function holdsSlot(row: string, cutoff: string): string {
  return `(${row}.status = 'PAID' OR (${row}.status = 'PENDING' AND ${row}.created_at > ${cutoff}))`;
}

/** SQL: the row's start time in minutes after midnight. */
export function startMinutes(row: string): string {
  const part = (start: number): string => `CAST(substr(${row}.start_time, ${start}, 2) AS INTEGER)`;
  return `(${part(1)} * 60 + ${part(4)})`;
}
