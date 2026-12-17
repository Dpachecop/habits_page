import { useEffect, useMemo, useRef, type CSSProperties } from 'react'
import { Check, Sparkle, X } from 'lucide-react'
import { dailyStreak } from '../domain/celebration'
import { days, longDate, weekday, type Habit } from '../domain/model'
import { Meadow } from './Meadow'
import './celebration.css'

const stateLabel = { complete: 'completo', rest: 'sin metas', incomplete: 'incompleto' }

export function Celebration({
  habits,
  today,
  close,
}: {
  habits: Habit[]
  today: string
  close: () => void
}) {
  const dialog = useRef<HTMLDialogElement>(null)
  const { count, week, total } = useMemo(() => dailyStreak(habits, today), [habits, today])
  useEffect(() => {
    const el = dialog.current!
    el.showModal()
    return () => el.close()
  }, [])

  return (
    <dialog
      className="celebration"
      ref={dialog}
      aria-labelledby="streak-title"
      aria-describedby="streak-description"
      onCancel={close}
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="celebration-content">
        <Meadow bloom={count % 7 === 0} />
        <div className="celebration-copy">
          <div className="victory-label">
            <Sparkle />
            ¡Día completo!
            <Sparkle />
          </div>
          <h2 id="streak-title" aria-label={count + (count === 1 ? ' día' : ' días') + ' de racha'}>
            <span
              className="streak-counter"
              data-previous={count > 2 ? count - 1 : undefined}
              aria-hidden="true"
            >
              <span>{count}</span>
            </span>{' '}
            {count === 1 ? 'día' : 'días'} de racha
          </h2>
          <p id="streak-description">
            {total === 1
              ? 'Completaste tu hábito de hoy.'
              : 'Completaste tus ' + total + ' hábitos de hoy.'}
          </p>
          <ol aria-label="Últimos siete días">
            {week.map(({ day, state }, i) => {
              const isToday = day === today
              const label = longDate(day) + ', ' + stateLabel[state]
              return (
                <li
                  key={day}
                  data-state={state}
                  aria-current={isToday ? 'date' : undefined}
                  aria-label={label}
                  title={label}
                  style={{ '--delay': 730 + i * 85 + 'ms' } as CSSProperties}
                >
                  {isToday ? 'Hoy' : days[weekday(day)]}
                  <span aria-hidden="true">
                    {state === 'complete' ? <Check /> : state === 'rest' ? '–' : ''}
                  </span>
                </li>
              )
            })}
          </ol>
          <button className="primary" onClick={close} autoFocus>
            Continuar
          </button>
        </div>
        <button className="icon victory-close" onClick={close} aria-label="Cerrar">
          <X size={18} />
        </button>
      </div>
    </dialog>
  )
}
