import type { Habit } from '../domain/model.ts'

// One atomic Firestore field per calendar day. Untimed v1 records remain scalar.
type Entry = true | number | { value: true | number; time: string }

export function encodeDay(h: Habit, d: string): Entry | undefined {
  const time = h.times?.[d]
  return time ? { value: h.done[d], time } : h.done[d]
}

export const encodeLog = (h: Habit) =>
  Object.fromEntries(Object.keys(h.done).map((d) => [d, encodeDay(h, d)]))

export function decodeLog(log: Record<string, Entry>) {
  const done: Habit['done'] = {}
  const times: Record<string, string> = {}
  for (const [date, entry] of Object.entries(log)) {
    if (typeof entry === 'object') {
      done[date] = entry.value
      times[date] = entry.time
    } else done[date] = entry
  }
  return Object.keys(times).length ? { done, times } : { done }
}
