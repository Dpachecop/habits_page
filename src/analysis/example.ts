import { add, initial, range, weekday, type Habit } from '../domain/model'

// Independent, deterministic data for exploring the charts. Never passed to a repository.
export function example(today: string): Habit[] {
  const start = add(today, -729)
  const habits = initial(start).habits
  const plans = ['08:00', '21:00', '17:00', '07:00', '23:00', '20:00']
  let seed = 786
  function random() {
    seed = (seed * 16807) % 2147483647
    return seed / 2147483647
  }
  habits.forEach((h, i) => {
    h.rules[0].at = plans[i]
    if (i === 1) {
      h.name = 'Leer un libro'
      h.rules[0].goal = { target: 20, unit: 'páginas' }
    }
    if (i === 2) {
      h.name = 'Caminar'
      h.icon = 'walk'
      h.rules[0].goal = { target: 8000, unit: 'pasos' }
    }
    h.times = {}
    for (const d of range(start, 730)) {
      const chance =
        [0.92, 0.74, 0.71, 0.82, 0.76, 0.65][i] +
        [0.08, 0.11, 0, 0.06, -0.07, -0.21, -0.12][weekday(d)] +
        (d > add(today, -30) ? 0.06 : 0)
      const done = random() < chance
      const goal = h.rules[0].goal
      if (!done && (!goal || random() > 0.48)) continue
      h.done[d] = goal
        ? Math.floor(goal.target * (done ? 1 + 0.65 * random() : 0.36 + 0.6 * random()))
        : true
      const hour = Number(plans[i].slice(0, 2))
      const minutes = Math.min(1439, Math.floor((hour + random() * 3.5 - 1.5) * 60))
      h.times[d] =
        String(Math.floor(minutes / 60)).padStart(2, '0') +
        ':' +
        String(minutes % 60).padStart(2, '0')
    }
  })
  return habits
}
