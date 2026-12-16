import { useState } from 'react'
import {
  active,
  add,
  canLog,
  days,
  length,
  longDate,
  monday,
  month,
  monthLabel,
  range,
  shiftMonth,
  summary,
  weekday,
} from './domain/model'
import { Arrows, Badge, HabitName, CheckButton, Empty, type Tracker } from './ui'

export function Calendar({ habits, today, log, edit }: Tracker) {
  const [day, setDay] = useState(today)
  const [filter, setFilter] = useState('')
  const from = month(day)
  const until = shiftMonth(day, 1)
  const entries = range(monday(from), Math.ceil((weekday(from) + length(from, until)) / 7) * 7)
  const visible = habits.filter((h) => !filter || filter === h.id)
  const rows = visible.filter(
    (h) => canLog(h, day) && (active(h, day) || h.done[day] || active(h, today)),
  )
  const count = summary(visible, [day])
  return (
    <div className="calendar-layout">
      <section className="card panel">
        <div className="split wrap">
          <h2>{monthLabel(from)}</h2>
          <div className="actions">
            {day !== today && (
              <button className="link" onClick={() => setDay(today)}>
                Hoy
              </button>
            )}
            <Arrows
              onStep={(n) => {
                const m = shiftMonth(day, n)
                setDay(m === month(today) ? today : m)
              }}
              next={until <= today}
              prev={from > '1900-01-01'}
            />
          </div>
        </div>
        <select
          aria-label="Filtrar por hábito"
          value={filter}
          onChange={(e) => setFilter(e.target.value)}
        >
          <option value="">Todos los hábitos</option>
          {habits.map((h) => (
            <option key={h.id} value={h.id}>
              {h.name}
              {active(h, today) ? '' : ' (archivado)'}
            </option>
          ))}
        </select>
        <div className="month">
          {days.map((d) => (
            <small key={d}>{d}</small>
          ))}
          {entries.map((d) => {
            if (d < from || d >= until) return <span key={d} />
            const { rate, total, done } = summary(visible, [d])
            return (
              <button
                key={d}
                className={
                  'shade' + (rate ? Math.ceil(rate / 25) : 0) + (d === today ? ' today-number' : '')
                }
                aria-label={longDate(d) + ', ' + done + ' de ' + total}
                aria-pressed={d === day}
                disabled={d > today}
                onClick={() => setDay(d)}
              >
                {Number(d.slice(-2))}
                <small>{d <= today && total ? done + '/' + total : ' '}</small>
              </button>
            )
          })}
        </div>
        <div className="legend">
          Menos{' '}
          {[0, 1, 2, 3, 4].map((i) => (
            <i key={i} className={'shade' + i} />
          ))}{' '}
          Más
        </div>
      </section>
      <section className="card panel list">
        <h2>{longDate(day)}</h2>
        <p>
          {count.done} de {count.total} completados
        </p>
        {rows.map((h) => (
          <div key={h.id} className="split entry">
            <button className="habit-label" onClick={() => edit(h)}>
              <Badge h={h} />
              <HabitName h={h} d={day} />
            </button>
            <CheckButton h={h} d={day} today={today} onLog={() => log(h, day)} />
          </div>
        ))}
        {rows.some((h) => h.rules[0].from > day) && (
          <p className="hint">
            Podés registrar hábitos anteriores a su creación. Solo cuentan si los marcás.
          </p>
        )}
        {!rows.length && <Empty>Sin hábitos para esta fecha.</Empty>}
      </section>
    </div>
  )
}
