import { useState } from 'react'
import { ChartNoAxesColumn, CheckCheck, Trophy } from 'lucide-react'
import {
  active,
  measuredTotals,
  add,
  cap,
  days,
  format,
  length,
  monday,
  month,
  monthLabel,
  range,
  shiftMonth,
  shortDate,
  streaks,
  summary,
} from './domain/model'
import { Arrows, Badge, Empty, type Tracker } from './ui'

const modes = ['Semana', 'Mes', 'Año']
export function Stats({ habits, today }: Tracker) {
  const [mode, setMode] = useState(1)
  const [anchor, setAnchor] = useState(today)
  const [picked, setPicked] = useState<number | null>(null)
  const start =
    mode === 0 ? monday(anchor) : mode === 1 ? month(anchor) : anchor.slice(0, 4) + '-01-01'
  const move = (n: number) =>
    mode === 0 ? add(start, n * 7) : shiftMonth(start, mode === 1 ? n : n * 12)
  const until = move(1)
  const dates = range(start, length(start, until))
  const elapsed = dates.filter((d) => d <= today)
  const total = summary(habits, elapsed)
  const values = (mode === 2 ? dates.filter((d) => d.endsWith('01')) : dates).map((d, i) => {
    const span = mode === 2 ? elapsed.filter((a) => month(a) === d) : d <= today ? [d] : []
    return {
      ...summary(habits, span),
      d,
      tick:
        mode === 2
          ? cap(format(d, { month: 'short' })).slice(0, 3)
          : mode === 0
            ? days[i]
            : i === 0 || (i + 1) % 5 === 0
              ? i + 1
              : '',
      label: mode === 2 ? monthLabel(d) : shortDate(d),
    }
  })
  const label =
    mode === 2
      ? start.slice(0, 4)
      : mode === 1
        ? monthLabel(start)
        : shortDate(start) + ' – ' + shortDate(add(start, 6)) + ', ' + add(start, 6).slice(0, 4)
  const rows = habits
    .map((h) => ({ h, ...summary([h], elapsed) }))
    .filter((row) => row.total || (active(row.h, today) && until > today))
  const selected = picked === null ? null : values[picked]
  return (
    <div className="stats">
      <div className="split wrap">
        <div className="segments">
          {modes.map((m, i) => (
            <button
              key={m}
              aria-pressed={i === mode}
              onClick={() => {
                setMode(i)
                setAnchor(today)
                setPicked(null)
              }}
            >
              {m}
            </button>
          ))}
        </div>
        <div className="actions">
          <h2>{label}</h2>
          <Arrows
            onStep={(n) => {
              setAnchor(move(n))
              setPicked(null)
            }}
            next={until <= today}
            prev={move(-1) >= '1900-01-01'}
          />
        </div>
      </div>
      <div className="metrics">
        <article className="card">
          <ChartNoAxesColumn />
          <span>Cumplimiento</span>
          <strong>{total.rate}%</strong>
        </article>
        <article className="card">
          <CheckCheck />
          <span>Completados</span>
          <strong>
            {total.done} <small>/ {total.total}</small>
          </strong>
        </article>
        <article className="card">
          <Trophy />
          <span>Días perfectos</span>
          <strong>{total.perfect}</strong>
        </article>
      </div>
      <section className="card panel">
        <div className="split wrap">
          <h2>Progreso {mode === 2 ? 'mensual' : 'diario'}</h2>
          <small aria-live="polite">
            {selected
              ? selected.label +
                ' · ' +
                selected.done +
                ' de ' +
                selected.total +
                ' (' +
                selected.rate +
                '%)'
              : 'Seleccioná una barra para ver el detalle'}
          </small>
        </div>
        <div className="chart">
          <div className="axis">
            <span>100%</span>
            <span>50%</span>
            <span>0%</span>
          </div>
          {values.map((v, i) => (
            <button
              key={v.d}
              disabled={v.d > today}
              aria-label={v.label + ': ' + v.rate + '%'}
              aria-pressed={picked === i}
              onClick={() => setPicked(i === picked ? null : i)}
            >
              <i style={{ height: v.rate + '%' }} />
              <span>{v.tick}</span>
            </button>
          ))}
        </div>
      </section>
      <section className="card panel">
        <h2>Detalle por hábito</h2>
        <div className="detail labels">
          <span>Hábito</span>
          <span>Progreso</span>
          <span>Racha actual</span>
          <span>Récord</span>
        </div>
        {rows.map(({ h, rate, done, total }) => {
          const { current, best } = streaks(h, today)
          return (
            <div key={h.id} className="detail">
              <div className="habit-label">
                <Badge h={h} />
                <span>
                  {h.name}
                  <small className="goal-sub">{measuredTotals(h, elapsed)}</small>
                </span>
              </div>
              <div className="result">
                <span>
                  {done}/{total}
                </span>
                <div>
                  <i style={{ width: rate + '%' }} />
                </div>
                {rate}%
              </div>
              <span>{active(h, today) ? current : '–'}</span>
              <span>{best}</span>
            </div>
          )
        })}
        {!rows.length && <Empty>No hay registros en este período.</Empty>}
        <p className="hint">
          El progreso incluye los días programados hasta hoy. Las rachas y los récords se calculan
          con todo tu historial y respetan los días de descanso.
        </p>
      </section>
    </div>
  )
}
