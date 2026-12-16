import { useState } from 'react'
import { CalendarRange, Clock3 } from 'lucide-react'
import { days, percent } from '../domain/model'
import { success, type Report, type Entry } from '../domain/analysis'
import { rateText, hourLabel } from './Overview'
export type Drill = (label: string, test: (event: Entry) => boolean) => void

export function Weekdays({ report, drill }: { report: Report; drill: Drill }) {
  return (
    <article className="a-weekdays">
      <h2>
        <CalendarRange />
        Por día de la semana
      </h2>
      <div className="a-legend">
        <span>Cumplidas</span>
        <span>Sin completar</span>
        <small>Solo días cerrados</small>
      </div>
      {report.weekdays.map((d) => (
        <button
          key={d.dow}
          disabled={!d.total}
          onClick={() =>
            drill(days[d.dow] + ' · días cerrados', (e) => e.closed && e.dow === d.dow)
          }
        >
          {days[d.dow]}
          <div className={d.total ? 'has-data' : ''}>
            <i style={{ width: (d.rate ?? 0) + '%' }} />
          </div>
          <small>
            {d.done}/{d.total}
          </small>
          <b>{rateText(d.rate)}</b>
        </button>
      ))}
    </article>
  )
}

export function Hours({ report: r, drill }: { report: Report; drill: Drill }) {
  const [planned, setPlanned] = useState(false)
  const [hint, setHint] = useState('')
  const max = Math.max(...r.hours.flatMap((h) => h.days))
  const expected = r.hours.filter((h) => h.expected.total > 0)
  return (
    <article className="a-hours">
      <div className="a-title">
        <h2>
          <Clock3 />
          Por hora
        </h2>
        <div className="a-picker">
          {['Registro', 'Prevista'].map((label, i) => (
            <button
              key={label}
              aria-pressed={Boolean(i) === planned}
              onClick={() => {
                setHint('')
                setPlanned(Boolean(i))
              }}
            >
              {label}
            </button>
          ))}
        </div>
      </div>
      {planned ? (
        <>
          {expected.length ? (
            <div className="a-expected">
              <div className="a-legend">
                <span>Cumplidas</span>
                <span>Sin completar</span>
                <small>Por hora prevista</small>
              </div>
              {expected.map(({ hour, expected: e }) => (
                <button
                  key={hour}
                  onClick={() =>
                    drill(
                      'Plan · ' + hourLabel(hour),
                      (event) =>
                        event.closed && event.planned?.slice(0, 2) === hourLabel(hour).slice(0, 2),
                    )
                  }
                >
                  <b>{hourLabel(hour)}</b>
                  <div>
                    <i style={{ width: e.rate + '%' }} />
                  </div>
                  <small>
                    {e.done}/{e.total}
                  </small>
                  <span>{percent(e.failed, e.total)}% sin completar</span>
                </button>
              ))}
            </div>
          ) : (
            <div className="a-placeholder">
              En la ficha de cada hábito podés definir una hora prevista. Cuando termine el día
              verás qué horarios te funcionan mejor.
            </div>
          )}
          <p>
            La hora prevista agrupa las metas de días cerrados. Cumplir más tarde el mismo día
            también cuenta.
          </p>
        </>
      ) : (
        <>
          <p className="a-sub">
            Marcas con hora · {r.timed} de {r.current.done} cumplidas
          </p>
          <div className="heat-scroll">
            <div className="heat">
              <div className="heat-labels">
                <span />
                {r.hours.map(({ hour }) => (
                  <span key={hour}>{hour % 3 === 0 ? hourLabel(hour).slice(0, 2) : ''}</span>
                ))}
              </div>
              {days.map((day, dow) => (
                <div key={day}>
                  <span>{day}</span>
                  {r.hours.map(({ hour, days: counts }) => {
                    const count = counts[dow],
                      label =
                        day + ' · ' + hourLabel(hour) + ' – ' + hourLabel(hour).slice(0, 2) + ':59'
                    const text = label + ' · ' + count + ' cumplimientos'

                    return (
                      <button
                        key={hour}
                        aria-label={text}
                        title={text}
                        disabled={!count}
                        data-heat={count ? Math.ceil((5 * count) / max) : 0}
                        onMouseEnter={() => setHint(text)}
                        onFocus={() => setHint(text)}
                        onClick={() =>
                          drill(
                            label,
                            (e) =>
                              success(e) &&
                              e.dow === dow &&
                              e.time?.slice(0, 2) === hourLabel(hour).slice(0, 2),
                          )
                        }
                      />
                    )
                  })}
                </div>
              ))}
            </div>
          </div>
          <div className="a-heat-note">
            <small>
              {hint ||
                (r.timed
                  ? 'Tocá un bloque para ver sus fechas.'
                  : 'Solo se cuentan las marcas con hora conocida.')}
            </small>
            <div>
              Menos{' '}
              {[0, 1, 2, 3, 4, 5].map((i) => (
                <b key={i} data-heat={i} />
              ))}{' '}
              Más
            </div>
          </div>
        </>
      )}
    </article>
  )
}
