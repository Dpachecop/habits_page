import { useEffect, useRef, useState } from 'react'
import { Ellipsis, Flame, Plus, Sparkles } from 'lucide-react'
import {
  active,
  add,
  canLog,
  days,
  longDate,
  monday,
  range,
  shortDate,
  streaks,
  summary,
  type Habit,
} from './domain/model'
import { Arrows, Badge, HabitName, CheckButton, type Tracker } from './ui'

function Banner({ habits, today, replay }: { habits: Habit[]; today: string; replay: () => void }) {
  const { done, total, rate } = summary(habits, [today])
  return (
    <section className="banner" aria-label="Progreso de hoy">
      <div className="ring">
        <svg viewBox="0 0 110 110" aria-hidden="true">
          <circle cx="55" cy="55" r="49" stroke="var(--ring-track)" />
          <circle
            cx="55"
            cy="55"
            r="49"
            stroke="var(--green)"
            pathLength={100}
            strokeDasharray="100"
            strokeDashoffset={100 - rate}
            strokeLinecap="round"
          />
        </svg>
        <strong>
          {rate}
          <span>%</span>
        </strong>
      </div>
      <div aria-live="polite">
        <h2>{total && done === total ? '¡Día completo!' : 'Progreso de hoy'}</h2>
        <p>
          {total ? (
            <>
              <b>
                {done} de {total}
              </b>{' '}
              {total === 1 ? 'hábito completado' : 'hábitos completados'}
            </>
          ) : (
            'Sin hábitos para hoy'
          )}
        </p>
        {total > 0 && done === total && (
          <button className="replay" onClick={replay}>
            <Sparkles size={15} /> Ver racha
          </button>
        )}
      </div>
    </section>
  )
}

function HabitStreak({ count }: { count: number }) {
  const ref = useRef<HTMLDivElement>(null)
  const previous = useRef(count)
  useEffect(() => {
    if (count > previous.current && !matchMedia('(prefers-reduced-motion: reduce)').matches) {
      ref.current?.animate(
        { transform: ['none', 'translateY(-5px) scale(1.32) rotate(-8deg)', 'scale(.95)', 'none'] },
        { duration: 470, easing: 'ease-out' },
      )
    }
    previous.current = count
  }, [count])
  return (
    <div
      ref={ref}
      className={'streak ' + (count ? 'lit' : '')}
      title={count + (count === 1 ? ' día de racha' : ' días de racha')}
    >
      <Flame size={18} />
      {count}
    </div>
  )
}

export function Today({
  habits,
  today,
  edit,
  log,
  create,
  replay,
}: Tracker & { create: () => void; replay: () => void }) {
  const [selected, setSelected] = useState(today)
  const start = monday(selected),
    week = range(start, 7)
  const current = start === monday(today)
  const viewed = habits.filter((h) =>
    current ? active(h, today) : week.some((d) => active(h, d) || h.done[d]) || active(h, today),
  )
  const end = current ? today : week[6]
  return (
    <>
      <Banner habits={habits} today={today} replay={replay} />
      <section className="card weekly" aria-label="Registro semanal">
        <div className="week-head grid">
          <div className="week-control">
            <h2>{current ? 'Esta semana' : shortDate(start) + ' – ' + shortDate(end)}</h2>
            <Arrows
              onStep={(dir) =>
                setSelected(add(selected, dir * 7) > today ? today : add(selected, dir * 7))
              }
              next={!current}
              prev={start > '1900-01-07'}
            />
            {!current && (
              <button className="link" onClick={() => setSelected(today)}>
                Hoy
              </button>
            )}
          </div>
          {week.map((d, i) => (
            <div className={'day-title ' + (d === today ? 'today' : '')} key={d}>
              <div>
                <span>{days[i]}</span>
                <b>{Number(d.slice(-2))}</b>
              </div>
            </div>
          ))}
          <span className="streak-title" title="Días programados consecutivos completados">
            Racha
          </span>
        </div>
        <div className="mobile-date">
          {week.map((d, i) => (
            <button
              key={d}
              disabled={d > today}
              aria-label={longDate(d)}
              aria-pressed={selected === d}
              onClick={() => setSelected(d)}
            >
              {days[i]}
              <b>{Number(d.slice(-2))}</b>
            </button>
          ))}
        </div>
        {viewed.map((h) => {
          const count = streaks(h, end).current
          return (
            <div key={h.id} className="grid habit-row">
              <button
                className="habit-label"
                onClick={() => edit(h)}
                aria-label={'Editar ' + h.name}
              >
                <Badge h={h} />
                <HabitName h={h} d={selected} />
              </button>
              {week.map((d) => (
                <div
                  key={d}
                  className={
                    'cell ' + (d === today ? 'today ' : '') + (d === selected ? 'selected' : '')
                  }
                >
                  {canLog(h, d) ? (
                    <CheckButton h={h} d={d} today={today} onLog={() => log(h, d)} />
                  ) : (
                    <span title="Día de descanso" className="rest">
                      –
                    </span>
                  )}
                </div>
              ))}
              <HabitStreak key={end} count={count} />
              <button
                className="icon more"
                aria-label={'Opciones de ' + h.name}
                onClick={() => edit(h)}
              >
                <Ellipsis />
              </button>
            </div>
          )
        })}
        {!viewed.length && (
          <div className="empty">
            Tu rutina empieza con un hábito.
            <button className="link" onClick={create}>
              <Plus size={17} /> Añadir hábito
            </button>
          </div>
        )}
      </section>
    </>
  )
}
