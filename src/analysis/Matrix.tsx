import { useEffect, useState, type CSSProperties } from 'react'
import { Check, ChevronLeft, ChevronRight, Grid2X2, Minus, X } from 'lucide-react'
import { days, weekday, shortDate } from '../domain/model'
import type { Report } from '../domain/analysis'
import type { Drill } from './Patterns'

const descriptions = { done: 'Cumplida', partial: 'Parcial', miss: 'Sin marca', open: 'Pendiente' }
function width() {
  return window.innerWidth <= 620 ? 7 : window.innerWidth < 1100 ? 14 : 30
}
export function Matrix({ report, drill }: { report: Report; drill: Drill }) {
  const [page, setPage] = useState(0)
  const [step, setStep] = useState(width)
  useEffect(() => {
    function resize() {
      const next = width()
      if (next !== step) {
        setStep(next)
        setPage(0)
      }
    }
    window.addEventListener('resize', resize)
    return () => window.removeEventListener('resize', resize)
  }, [step])
  const end = report.dates.length - page * step
  const start = Math.max(0, end - step)
  const dates = report.dates.slice(start, end)
  const label = shortDate(dates[0]) + ' – ' + shortDate(dates.at(-1)!)
  return (
    <article className="a-matrix">
      <div className="a-title">
        <h2>
          <Grid2X2 />
          Matriz diaria
        </h2>
        <div className="a-pages">
          <button
            aria-label="Fechas anteriores"
            disabled={start === 0}
            onClick={() => setPage(page + 1)}
          >
            <ChevronLeft />
          </button>
          {label}
          <button aria-label="Fechas siguientes" disabled={!page} onClick={() => setPage(page - 1)}>
            <ChevronRight />
          </button>
        </div>
      </div>
      <div className="matrix-grid" style={{ '--columns': dates.length } as CSSProperties}>
        <div className="matrix-head">
          <span>Hábito</span>
          {dates.map((d) => (
            <button
              key={d}
              title={shortDate(d)}
              onClick={() => drill(shortDate(d), (e) => e.date === d)}
            >
              {days[weekday(d)][0]}
              <b>{Number(d.slice(-2))}</b>
            </button>
          ))}
        </div>
        {report.byHabit.map(({ h, byDate }) => (
          <div key={h.id}>
            <span title={h.name}>{h.name}</span>
            {dates.map((d) => {
              const record = byDate.get(d)
              if (!record) return <i key={d} title="Sin meta" />
              const text =
                h.name +
                ' · ' +
                shortDate(d) +
                ' · ' +
                descriptions[record.outcome] +
                (record.time ? ' · ' + record.time : '')
              return (
                <button
                  key={d}
                  title={text}
                  aria-label={text}
                  data-state={record.outcome}
                  onClick={() =>
                    drill(h.name + ' · ' + shortDate(d), (e) => e.habit.id === h.id && e.date === d)
                  }
                >
                  {record.outcome === 'done' ? (
                    <Check />
                  ) : record.outcome === 'partial' ? (
                    <Minus />
                  ) : record.outcome === 'miss' ? (
                    <X />
                  ) : (
                    '·'
                  )}
                </button>
              )
            })}
          </div>
        ))}
      </div>
      <div className="matrix-foot">
        {Object.entries(descriptions).map(([state, text]) => (
          <span key={state}>
            <i data-state={state} />
            {text}
          </span>
        ))}
        <span>
          <i />
          Sin meta
        </span>
      </div>
    </article>
  )
}
