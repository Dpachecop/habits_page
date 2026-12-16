// Day keys are local calendar dates. UTC arithmetic keeps 23/25-hour days aligned.
export function localDay(d = new Date()) {
  return key(new Date(Date.UTC(d.getFullYear(), d.getMonth(), d.getDate())))
}
function key(date: Date) {
  return date.toISOString().slice(0, 10)
}
export const date = (day: string) => new Date(day + 'T12:00:00Z')
export function add(day: string, n: number) {
  const d = date(day)
  d.setUTCDate(d.getUTCDate() + n)
  return key(d)
}
export const weekday = (d: string) => (date(d).getUTCDay() + 6) % 7
export const monday = (d: string) => add(d, -weekday(d))
export const month = (d: string) => d.slice(0, 7) + '-01'
export function shiftMonth(day: string, n: number) {
  const d = date(month(day))
  d.setUTCMonth(d.getUTCMonth() + n)
  return key(d)
}
export const range = (start: string, count: number) =>
  Array.from({ length: count }, (_, i) => add(start, i))
export const length = (from: string, until: string) =>
  Math.round((+date(until) - +date(from)) / 86400000)
export const days = ['Lun', 'Mar', 'Mié', 'Jue', 'Vie', 'Sáb', 'Dom']
export const daily = [0, 1, 2, 3, 4, 5, 6]
export const format = (d: string, options: Intl.DateTimeFormatOptions) =>
  date(d).toLocaleDateString('es-ES', { ...options, timeZone: 'UTC' })
export const cap = (str: string) => str.charAt(0).toUpperCase() + str.slice(1)
export const longDate = (d: string) =>
  cap(format(d, { weekday: 'long', day: 'numeric', month: 'long' }))
export const shortDate = (d: string) =>
  format(d, { day: 'numeric', month: 'short' }).replace('.', '')
export const monthLabel = (d: string) => cap(format(d, { month: 'long', year: 'numeric' }))
export const percent = (done: number, total: number) =>
  total ? Math.round((100 * done) / total) : 0

export const symbols = [
  'water',
  'book',
  'run',
  'lotus',
  'moon',
  'pen',
  'heart',
  'apple',
  'music',
  'walk',
  'sun',
  'goal',
  'coffee',
  'leaf',
  'code',
  'bike',
  'brush',
  'brain',
  'bed',
  'star',
] as const
export type SymbolId = (typeof symbols)[number]
export type Goal = { target: number; unit: string }
export type Rule = { from: string; days: number[]; goal?: Goal; at?: string }
export type Habit = {
  id: string
  name: string
  icon: SymbolId
  color: number
  rules: Rule[]
  pausedDays?: number[]
  priorGoal?: Goal | null
  times?: Record<string, string>
  done: Record<string, true | number>
}
export type Journal = { version: 1; habits: Habit[] }
export const storageKey = 'ritmo.journal.v1'

export function initial(today: string): Journal {
  const names = [
    'Tomar agua',
    'Leer 20 minutos',
    'Hacer ejercicio',
    'Meditar',
    'Dormir 8 horas',
    'Escribir en mi diario',
  ]
  return {
    version: 1,
    habits: names.map((name, i) => ({
      id: 'starter-' + i,
      name,
      icon: symbols[i],
      color: i,
      rules: [{ from: today, days: daily }],
      done: {},
    })),
  }
}
export function ruleAt(h: Habit, day: string) {
  return h.rules.findLast((rule) => rule.from <= day)
}
export const active = (h: Habit, d: string) => !!ruleAt(h, d)?.days.length
export const scheduled = (h: Habit, d: string) =>
  Boolean(h.done[d] || ruleAt(h, d)?.days.includes(weekday(d)))
// A user can record a past accomplishment before creating a habit. Don't create missed goals retroactively.
export const canLog = (h: Habit, d: string) =>
  scheduled(h, d) || (d < h.rules[0].from && h.rules[0].days.includes(weekday(d)))
export function goalAt(h: Habit, d: string) {
  if (h.priorGoal !== undefined && d < h.rules[0].from) return h.priorGoal ?? undefined
  return (ruleAt(h, d) ?? h.rules[0])?.goal
}
export function reached(h: Habit, d: string) {
  const value = h.done[d]
  return (
    value === true || (typeof value === 'number' && value >= (goalAt(h, d)?.target ?? Infinity))
  )
}
export const maxAmount = 999999999
export function validAmount(n: number) {
  return Number.isFinite(n) && n > 0 && n <= maxAmount && Number(n.toFixed(3)) === n
}
export function localTime(now = new Date()) {
  return now.toTimeString().slice(0, 5)
}
export function validTime(s: unknown): s is string {
  return typeof s === 'string' && /^([01]\d|2[0-3]):[0-5]\d$/.test(s)
}
export function setTime(h: Habit, d: string, time: string): Habit {
  if (time && (!validTime(time) || !h.done[d])) return h
  const { times, ...rest } = h
  const next = { ...times }
  if (time) next[d] = time
  else delete next[d]
  return Object.keys(next).length ? { ...rest, times: next } : rest
}
// Capture the first crossing of a numerical goal. Increasing an already
// completed quantity later in the day must not move the completion time.
function record(h: Habit, d: string, today: string, value: number | true, clock: string) {
  const done = { ...h.done }
  if (value) done[d] = value
  else delete done[d]
  const next = { ...h, done }
  if (!value) return setTime(next, d, '')
  if (h.done[d] === value || (reached(h, d) && reached(next, d))) return next
  if (d !== today) return reached(h, d) === reached(next, d) ? next : setTime(next, d, '')
  return setTime(next, d, clock)
}
export function measure(h: Habit, d: string, today: string, n: number, clock = localTime()): Habit {
  if (d > today || !canLog(h, d) || !goalAt(h, d) || (n !== 0 && !validAmount(n))) return h
  return record(h, d, today, n, clock)
}
export function measuredTotals(h: Habit, dates: string[]) {
  const totals = new Map<string, number>()
  for (const d of dates) {
    const v = h.done[d],
      goal = goalAt(h, d)
    if (goal && typeof v === 'number') totals.set(goal.unit, (totals.get(goal.unit) ?? 0) + v)
  }
  return [...totals].map(([unit, n]) => n.toLocaleString('es-CO') + ' ' + unit).join(' · ')
}
export function changeRule(
  h: Habit,
  from: string,
  days: number[],
  goal: Goal | null = goalAt(h, from) ?? null,
  at = ruleAt(h, from)?.at,
): Habit {
  const preserve =
    h.priorGoal === undefined &&
    h.rules[0]?.from === from &&
    Object.keys(h.done).some((d) => d < from)
  return {
    ...h,
    ...(preserve ? { priorGoal: h.rules[0].goal ?? null } : {}),
    rules: [
      ...h.rules.filter((rule) => rule.from < from),
      { from, days, ...(goal ? { goal } : {}), ...(at ? { at } : {}) },
    ],
  }
}
export function archive(h: Habit, today: string) {
  return { ...changeRule(h, today, []), pausedDays: ruleAt(h, today)?.days ?? daily }
}
export function restore(h: Habit, today: string) {
  const { pausedDays, ...rest } = h
  return changeRule(
    rest,
    today,
    pausedDays ?? h.rules.findLast((r) => r.days.length)?.days ?? daily,
  )
}
export function toggle(h: Habit, d: string, today: string, clock = localTime()): Habit {
  if (d > today || !canLog(h, d) || goalAt(h, d)) return h
  return record(h, d, today, h.done[d] ? 0 : true, clock)
}
export function summary(habits: Habit[], dates: string[]) {
  let done = 0,
    total = 0,
    perfect = 0
  for (const d of dates) {
    let count = 0,
      checked = 0
    for (const h of habits) {
      if (scheduled(h, d)) count++
      if (reached(h, d)) checked++
    }
    total += count
    done += checked
    if (checked && checked === count) perfect++
  }
  return { done, total, perfect, rate: percent(done, total) }
}
export function streaks(h: Habit, today: string) {
  let current = 0,
    best = 0
  const logged = Object.keys(h.done)
    .filter((d) => d <= today)
    .sort()
  if (!logged.length) return { current, best }
  for (let d = logged[0]; d <= today; d = add(d, 1)) {
    if (reached(h, d)) best = Math.max(best, ++current)
    else if (d !== today && canLog(h, d)) current = 0
  }
  return { current, best }
}
function validDay(d: unknown): d is string {
  return (
    typeof d === 'string' &&
    /^\d{4}-\d{2}-\d{2}$/.test(d) &&
    d >= '1900-01-01' &&
    d <= '2200-12-31' &&
    Number.isFinite(+date(d)) &&
    key(date(d)) === d
  )
}
function validGoal(goal: Goal) {
  return (
    !!goal &&
    validAmount(goal.target) &&
    typeof goal.unit === 'string' &&
    !!goal.unit.trim() &&
    goal.unit.length <= 24
  )
}
export function parseJournal(raw: string): Journal {
  const data: Journal = JSON.parse(raw)
  const ids = new Set<string>()
  if (data?.version !== 1 || !Array.isArray(data.habits)) throw Error()
  for (const h of data.habits) {
    if (
      !h ||
      typeof h.name !== 'string' ||
      !h.name.trim() ||
      h.name.length > 60 ||
      !symbols.includes(h.icon) ||
      !Number.isInteger(h.color) ||
      h.color < 0 ||
      h.color >= 8 ||
      typeof h.id !== 'string' ||
      !h.id ||
      !/^[a-zA-Z0-9_-]{1,100}$/.test(h.id) ||
      h.id === 'journal' ||
      ids.has(h.id) ||
      (h.pausedDays !== undefined &&
        (!Array.isArray(h.pausedDays) ||
          !h.pausedDays.length ||
          h.pausedDays.some((d) => !daily.includes(d)))) ||
      (h.priorGoal != null && !validGoal(h.priorGoal)) ||
      !Array.isArray(h.rules) ||
      !h.rules.length ||
      h.rules.some(
        (r, i) =>
          !validDay(r.from) ||
          (r.at !== undefined && !validTime(r.at)) ||
          (r.goal !== undefined && !validGoal(r.goal)) ||
          (i > 0 && r.from <= h.rules[i - 1].from) ||
          !Array.isArray(r.days) ||
          r.days.some((day) => !daily.includes(day)),
      ) ||
      !h.done ||
      typeof h.done !== 'object' ||
      Array.isArray(h.done) ||
      (h.times !== undefined &&
        (!h.times ||
          typeof h.times !== 'object' ||
          Array.isArray(h.times) ||
          Object.entries(h.times).some(([d, t]) => !validDay(d) || !h.done[d] || !validTime(t)))) ||
      Object.entries(h.done).some(
        ([d, v]) =>
          !validDay(d) || (goalAt(h, d) ? typeof v !== 'number' || !validAmount(v) : v !== true),
      )
    )
      throw Error()
    ids.add(h.id)
  }
  return data
}
