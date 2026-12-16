import { useMemo, useState } from 'react'
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  FlaskConical,
  Download,
  SlidersHorizontal,
  Info,
} from 'lucide-react'
import { add, shortDate, type Habit } from '../domain/model'
import { analyze, type Entry } from '../domain/analysis'
import { example } from './example'
import { Metrics, Trend, Insights } from './Overview'
import { Hours, Weekdays, type Drill } from './Patterns'
import { Matrix } from './Matrix'
import { Log, Ranking, type Scope } from './Records'
import './analysis.css'

function download(list: Entry[], start: string, end: string) {
  const quote = (value: string | number | undefined) =>
    '"' +
    String(value ?? '')
      .replace(/^[\s]*[=+@-]/, "'$&")
      .replaceAll('"', '""') +
    '"'
  const rows = list.map((e) =>
    [
      e.date,
      e.habit.name,
      e.planned,
      e.time,
      e.amount,
      e.goal?.target ?? 1,
      e.goal?.unit,
      e.outcome === 'done'
        ? 'Cumplida'
        : e.outcome === 'partial'
          ? 'Parcial'
          : e.closed
            ? 'Sin marca'
            : 'Pendiente',
    ]
      .map(quote)
      .join(','),
  )
  const content = [
    'Fecha,Hábito,Hora prevista,Hora registrada,Valor,Meta,Unidad,Estado',
    ...rows,
  ].join('\r\n')
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob(['\ufeff' + content], { type: 'text/csv;charset=utf-8' }))
  a.download = 'analisis-' + start + '-' + end + '.csv'
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 3000)
}
export function Analysis({
  habits,
  today,
  change,
}: {
  habits: Habit[]
  today: string
  change: (habit: Habit, day: string, time: string) => void
}) {
  const [demo, setDemo] = useState(false)
  const [size, setSize] = useState(30)
  const [end, setEnd] = useState(today)
  const [filter, setFilter] = useState('')
  const [scope, setScope] = useState<Scope | null>(null)
  const source = useMemo(() => (demo ? example(today) : habits), [habits, demo, today])
  const focus = source.find((h) => h.id === filter)
  const r = useMemo(
    () => analyze(focus ? [focus] : source, today, end, size),
    [source, focus, today, end, size],
  )
  const start = r.dates[0]
  const key = [demo, size, end, filter].join(':')
  const drill: Drill = (label, test) => {
    setScope({ label, test })
    requestAnimationFrame(() =>
      document.getElementById('a-log')?.scrollIntoView({ block: 'start' }),
    )
  }
  function select(id: string) {
    setFilter(id)
    setScope(null)
    window.scrollTo(0, 0)
  }
  function switchDemo() {
    setDemo(!demo)
    select('')
    setEnd(today)
    setSize(30)
  }
  return (
    <div className="analysis">
      <div className="a-head">
        <div>
          <h1>Análisis</h1>
          <div className="a-dates">
            <button
              aria-label="Período anterior"
              disabled={start < '1901-01-01'}
              onClick={() => {
                setEnd(add(start, -1))
                setScope(null)
              }}
            >
              <ChevronLeft />
            </button>
            <span>
              <CalendarDays size={15} />
              {shortDate(start)} {start.slice(0, 4) !== end.slice(0, 4) && start.slice(0, 4)} –{' '}
              {shortDate(end)} {end.slice(0, 4)}
            </span>
            <button
              aria-label="Período siguiente"
              disabled={today === end}
              onClick={() => {
                setEnd(add(end, size) > today ? today : add(end, size))
                setScope(null)
              }}
            >
              <ChevronRight />
            </button>
            {end !== today && (
              <button
                className="a-back"
                onClick={() => {
                  setEnd(today)
                  setScope(null)
                }}
              >
                Actual
              </button>
            )}
          </div>
        </div>
        <div className="a-tools">
          <label>
            <SlidersHorizontal size={16} />
            <select
              aria-label="Analizar hábito"
              value={focus?.id ?? ''}
              onChange={(e) => select(e.target.value)}
            >
              <option value="">Todos los hábitos</option>
              {source.map((h) => (
                <option key={h.id} value={h.id}>
                  {h.name}
                </option>
              ))}
            </select>
          </label>
          <div className="a-picker">
            {[7, 30, 90, 365].map((n) => (
              <button
                key={n}
                aria-pressed={size === n}
                onClick={() => {
                  setSize(n)
                  setScope(null)
                }}
              >
                {n === 365 ? '1 año' : n + ' D'}
              </button>
            ))}
          </div>
          <button
            title="Exportar período en CSV"
            aria-label="Exportar período en CSV"
            disabled={!r.list.length || demo}
            onClick={() => download(r.list, start, end)}
          >
            <Download size={17} />
          </button>
        </div>
      </div>
      {(demo || r.current.days < 2 || !r.timed) && (
        <aside className="a-example">
          <span>
            <FlaskConical size={18} />
            {demo
              ? 'Datos ficticios · Solo lectura'
              : 'Con cada día de registro vas a descubrir nuevos patrones.'}
          </span>
          <button onClick={switchDemo}>{demo ? 'Volver a mis datos' : 'Explorar ejemplo'}</button>
        </aside>
      )}
      <Metrics report={r} />
      <div className="a-twins">
        <Trend
          report={r}
          key={key}
          inspect={(a, b) =>
            drill(
              shortDate(a) + (a === b ? '' : ' – ' + shortDate(b)),
              (e) => a <= e.date && e.date <= b,
            )
          }
        />
        <Insights report={r} />
      </div>
      <div className="a-twins patterns">
        <Weekdays report={r} drill={drill} />
        <Hours key={key} report={r} drill={drill} />
      </div>
      {!!r.byHabit.length && <Matrix key={'matrix-' + key} report={r} drill={drill} />}
      <Ranking report={r} focus={select} />
      <Log
        key={key + (scope?.label ?? '')}
        report={r}
        scope={scope}
        clear={() => setScope(null)}
        change={change}
        demo={demo}
      />
      <details className="a-help">
        <summary>
          <Info size={16} />
          Cómo se calculan estos datos
        </summary>
        <p>
          El cumplimiento divide las metas alcanzadas por las programadas, incluido hoy. La
          variación en puntos porcentuales (pp) compara con el bloque anterior de igual duración.
          Los días sin metas no cuentan. Cada punto agrupa 1 día, 3 días en 90 D o hasta 7 días en 1
          año.
        </p>
        <p>
          Las metas parciales y las pendientes cuentan como fallos solo cuando termina el día. Para
          destacar el mejor y el peor día se comparan las tasas de días cerrados con al menos dos
          fechas por día de la semana. La recuperación mide cuántas veces cumpliste la siguiente
          meta programada del mismo hábito después de fallar, dentro del período cerrado.
        </p>
        <p>
          Se toma la hora local al marcar o alcanzar el objetivo. Si lo hiciste antes, podés
          corregir la hora en el historial. Las marcas antiguas o de otros días sin hora se excluyen
          del mapa. Para comparar los fallos por hora, asigná una hora prevista al editar un hábito.
          Son frecuencias observadas, no predicciones.
        </p>
      </details>
      {!demo && r.current.days >= 2 && !!r.timed && (
        <button className="a-demo-link" onClick={switchDemo}>
          <FlaskConical size={15} />
          Explorar ejemplo
        </button>
      )}
    </div>
  )
}
