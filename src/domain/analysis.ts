import {
  add,
  daily,
  goalAt,
  measuredTotals,
  percent,
  range,
  reached,
  ruleAt,
  scheduled,
  weekday,
  type Habit,
} from './model.ts'

export type Entry = {
  habit: Habit
  date: string
  dow: number
  planned?: string
  time?: string
  outcome: 'done' | 'partial' | 'miss' | 'open'
  closed: boolean
  amount: number
  goal?: ReturnType<typeof goalAt>
}
export function events(habits: Habit[], dates: string[], today: string): Entry[] {
  const list: Entry[] = []
  for (const date of dates) {
    if (date > today) continue
    const dow = weekday(date)
    for (const habit of habits) {
      if (!scheduled(habit, date)) continue
      const amount = Number(habit.done[date] ?? 0)
      list.push({
        habit,
        date,
        dow,
        amount,
        closed: date < today,
        planned: ruleAt(habit, date)?.at,
        time: habit.times?.[date],
        goal: goalAt(habit, date),
        outcome: reached(habit, date)
          ? 'done'
          : amount
            ? 'partial'
            : date < today
              ? 'miss'
              : 'open',
      })
    }
  }
  return list
}
export const success = (e: Entry) => e.outcome === 'done'
export const missed = (e: Entry) => e.closed && !success(e)
export function tally(list: Entry[]) {
  const total = list.length,
    done = list.filter(success).length
  const failed = list.filter(missed).length
  return {
    done,
    total,
    failed,
    pending: total - done - failed,
    rate: total ? percent(done, total) : null,
  }
}
export function aggregate(list: Entry[], dates: string[]) {
  const mapped = new Map<string, Entry[]>()
  for (const event of list) {
    const entries = mapped.get(event.date) ?? []
    entries.push(event)
    mapped.set(event.date, entries)
  }
  const series = dates.map((date) => ({ date, ...tally(mapped.get(date) ?? []) }))
  const perfect = series.filter((day) => day.done && day.total === day.done).length
  return { ...tally(list), series, perfect, days: mapped.size }
}
function performance(h: Habit, list: Entry[], dates: string[]) {
  let run = 0,
    best = 0,
    opportunities = 0,
    recoveries = 0,
    afterMiss = false
  for (const e of list) {
    if (success(e)) {
      if (afterMiss && e.closed) recoveries++
      best = Math.max(best, ++run)
    } else if (e.closed) run = 0
    if (afterMiss && e.closed) opportunities++
    afterMiss = missed(e)
  }
  return {
    h,
    ...tally(list),
    best,
    opportunities,
    recoveries,
    byDate: new Map(list.map((e) => [e.date, e])),
    amounts: measuredTotals(h, dates),
  }
}
export function analyze(habits: Habit[], today: string, end: string, size: number) {
  const dates = range(add(end, 1 - size), size)
  const previousDates = range(add(end, 1 - size * 2), size)
  const list = events(habits, dates, today)
  const previous = events(habits, previousDates, today)
  const current = aggregate(list, dates),
    prior = aggregate(previous, previousDates)
  const closed = list.filter((e) => e.closed)
  const weekdays = daily.map((dow) => {
    const same = closed.filter((e) => e.dow === dow)
    return { dow, ...tally(same), samples: new Set(same.map((e) => e.date)).size }
  })
  const eligible = weekdays
    .filter((d) => d.samples >= 2)
    .sort((a, b) => b.done / b.total - a.done / a.total)
  const distinct = eligible.length > 1 && eligible[0].rate !== eligible.at(-1)?.rate
  const byHabit = habits
    .map((h) =>
      performance(
        h,
        list.filter((e) => e.habit.id === h.id),
        dates,
      ),
    )
    .filter((x) => x.total)
  const recovery = byHabit.reduce(
    (a, h) => ({ done: a.done + h.recoveries, total: a.total + h.opportunities }),
    { done: 0, total: 0 },
  )
  const timed = list.filter((e) => success(e) && e.time)
  const planned = closed.filter((e) => e.planned)
  const hours = Array.from({ length: 24 }, (_, hour) => {
    const marked = timed.filter((e) => Number(e.time!.slice(0, 2)) === hour)
    const expected = planned.filter((e) => Number(e.planned!.slice(0, 2)) === hour)
    return {
      hour,
      count: marked.length,
      days: daily.map((d) => marked.filter((e) => e.dow === d).length),
      expected: tally(expected),
    }
  })
  const peak = Math.max(...hours.map((h) => h.count))
  const peaks = hours.filter((x) => x.count && x.count === peak)
  return {
    list,
    dates,
    current,
    prior,
    weekdays,
    hours,
    byHabit,
    recovery,
    timed: timed.length,
    peak,
    peaks,
    best: distinct ? eligible[0] : null,
    worst: distinct ? eligible.at(-1) : null,
    planned: planned.length,
    delta: current.rate !== null && prior.rate !== null ? current.rate - prior.rate : null,
  }
}
export type Report = ReturnType<typeof analyze>
