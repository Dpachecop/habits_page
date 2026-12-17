import { add, range, summary, type Habit } from './model.ts'

// Only a direct log for today can start a celebration. A percentage may round up to 100.
export function finishesToday(before: Habit[], after: Habit[], day: string, today: string) {
  return (
    day === today && summary(before, [today]).perfect === 0 && summary(after, [today]).perfect === 1
  )
}

function dayState(habits: Habit[], day: string) {
  const { total, perfect } = summary(habits, [day])
  return { day, total, state: !total ? 'rest' : perfect ? 'complete' : 'incomplete' } as const
}

// Rest days neither extend nor interrupt the run. Stop at the earliest recorded day,
// including marks made retrospectively before the first scheduled day.
export function dailyStreak(habits: Habit[], today: string) {
  let earliest = today
  for (const habit of habits) {
    for (const d of Object.keys(habit.done)) {
      if (d < earliest) earliest = d
    }
  }
  let count = 0
  for (let d = today; d >= earliest; d = add(d, -1)) {
    const { state } = dayState(habits, d)
    if (state === 'incomplete') break
    if (state === 'complete') count++
  }
  const week = range(add(today, -6), 7).map((d) => dayState(habits, d))
  return { count, week, total: week[6].total }
}
