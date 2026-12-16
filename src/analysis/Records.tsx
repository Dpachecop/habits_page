import { useState } from 'react'
import {
  ArrowUpRight,
  ChevronLeft,
  ChevronRight,
  ListFilter,
  ListOrdered,
  Pencil,
  X,
} from 'lucide-react'
import { days, longDate, shortDate, type Habit } from '../domain/model'
import { missed, success, type Entry, type Report } from '../domain/analysis'
import { Badge, Modal } from '../ui'
import { rateText } from './Overview'
export type Scope = { label: string; test: (e: Entry) => boolean }
export function Ranking({ report: r, focus }: { report: Report; focus: (id: string) => void }) {
  const [sort, setSort] = useState('rate')
  const rows = [...r.byHabit].sort((a, b) =>
    sort === 'rate'
      ? (b.rate ?? 0) - (a.rate ?? 0)
      : sort === 'miss'
        ? b.failed - a.failed
        : b.best - a.best,
  )
  const last = r.dates.slice(-14)
  return (
    <article className="a-ranking">
      <div className="a-title">
        <h2>
          <ListOrdered />
          Por hábito
        </h2>
        <select value={sort} aria-label="Ordenar por" onChange={(e) => setSort(e.target.value)}>
          <option value="rate">Mayor cumplimiento</option>
          <option value="miss">Más fallos</option>
          <option value="best">Mejor racha</option>
        </select>
      </div>
      <div className="a-rank-row rank-head">
        <span>Hábito</span>
        <span>Últimos {last.length} días</span>
        <span>Metas</span>
        <span>Fallos</span>
        <span>Mejor racha</span>
        <span>Cumplimiento</span>
      </div>
      {rows.map((row) => (
        <button className="a-rank-row" key={row.h.id} onClick={() => focus(row.h.id)}>
          <span className="a-name">
            <Badge h={row.h} />
            <span>
              {row.h.name}
              <small>{row.amounts}</small>
              <small className="mobile-rank">
                {row.failed} {row.failed === 1 ? 'fallo' : 'fallos'} · Racha máx. {row.best}
              </small>
            </span>
          </span>
          <span className="a-track">
            {last.map((d) => {
              const entry = row.byDate.get(d)
              return (
                <i
                  key={d}
                  title={shortDate(d) + ' · ' + (entry ? label(entry) : 'Sin meta')}
                  data-state={
                    entry ? (success(entry) ? 'done' : missed(entry) ? 'miss' : 'open') : 'none'
                  }
                />
              )
            })}
          </span>
          <span>
            {row.done}/{row.total}
          </span>
          <span>{row.failed}</span>
          <span>{row.best}</span>
          <span className="a-rank-value">
            <i>
              <b style={{ width: row.rate + '%' }} />
            </i>
            {rateText(row.rate)} <ArrowUpRight size={15} />
          </span>
        </button>
      ))}
      {!rows.length && <p className="a-placeholder">No hay hábitos programados en este período.</p>}
    </article>
  )
}

function label(e: Entry) {
  return success(e)
    ? 'Cumplida'
    : e.outcome === 'partial'
      ? 'Parcial'
      : e.outcome === 'open'
        ? 'Pendiente'
        : 'Sin marca'
}
const outcomes = [
  ['Todos', () => true],
  ['Cumplidas', success],
  ['Sin completar', missed],
  ['Parciales', (e: Entry) => e.outcome === 'partial'],
  ['Pendientes', (e: Entry) => !e.closed && !success(e)],
] as const

export function Log({
  report: r,
  scope,
  clear,
  change,
  demo,
}: {
  report: Report
  scope: Scope | null
  clear: () => void
  change: (habit: Habit, day: string, time: string) => void
  demo: boolean
}) {
  const [filter, setFilter] = useState(0)
  const [page, setPage] = useState(0)
  const [selected, setSelected] = useState<Entry | null>(null)
  const [time, setTime] = useState('')
  const matched = r.list
    .filter((e) => (!scope || scope.test(e)) && outcomes[filter][1](e))
    .reverse()
  const pages = Math.max(1, Math.ceil(matched.length / 10))
  const index = Math.min(page, pages - 1)
  const slice = matched.slice(index * 10, index * 10 + 10)
  return (
    <article className="a-log" id="a-log">
      <div className="a-title">
        <h2>
          <ListFilter />
          Historial <em>{matched.length}</em>
        </h2>
        <select
          aria-label="Filtrar estado"
          value={filter}
          onChange={(e) => {
            setFilter(Number(e.target.value))
            setPage(0)
          }}
        >
          {outcomes.map(([name], i) => (
            <option value={i} key={name}>
              {name}
            </option>
          ))}
        </select>
      </div>
      {scope && (
        <button className="a-chip" onClick={clear}>
          {scope.label}
          <X size={15} />
        </button>
      )}
      <div className="a-log-row rank-head">
        <span>Fecha</span>
        <span>Hábito</span>
        <span>Avance</span>
        <span>Prevista</span>
        <span>Registrada</span>
        <span>Estado</span>
      </div>
      {slice.map((e) => (
        <div className="a-log-row" key={e.habit.id + '-' + e.date}>
          <span>
            {days[e.dow]} {shortDate(e.date)} {e.date.slice(0, 4)}
          </span>
          <b>{e.habit.name}</b>
          <span>
            {e.goal
              ? e.amount.toLocaleString('es-CO') +
                ' / ' +
                e.goal.target.toLocaleString('es-CO') +
                ' ' +
                e.goal.unit
              : '—'}
          </span>
          <span>{e.planned ?? '—'}</span>
          {e.amount ? (
            <button
              disabled={demo}
              aria-label={'Editar hora de ' + e.habit.name + ' · ' + e.date}
              onClick={() => {
                setSelected(e)
                setTime(e.time ?? '')
              }}
            >
              {e.time ?? 'Sin hora'} {!demo && <Pencil size={12} />}
            </button>
          ) : (
            <span>—</span>
          )}
          <span>
            <em data-state={e.outcome}>{label(e)}</em>
          </span>
        </div>
      ))}
      {!slice.length && <p className="a-placeholder">Sin registros para este filtro.</p>}
      <div className="a-pages">
        <small>
          {demo ? 'Ejemplo de solo lectura.' : 'Tocá la hora para agregarla o corregirla.'}
        </small>
        <button disabled={!index} aria-label="Página anterior" onClick={() => setPage(index - 1)}>
          <ChevronLeft />
        </button>
        <span>
          {index + 1} / {pages}
        </span>
        <button
          disabled={index >= pages - 1}
          aria-label="Página siguiente"
          onClick={() => setPage(index + 1)}
        >
          <ChevronRight />
        </button>
      </div>
      {selected && (
        <Modal close={() => setSelected(null)} title="Hora registrada">
          <div>
            <b>{selected.habit.name}</b>
            <p>{longDate(selected.date)}</p>
          </div>
          <form
            onSubmit={(e) => {
              e.preventDefault()
              change(selected.habit, selected.date, time)
              setSelected(null)
            }}
          >
            <label className="field">
              Hora local
              <input type="time" required value={time} onChange={(e) => setTime(e.target.value)} />
            </label>
            <button className="primary">Guardar hora</button>
            {selected.time && (
              <button
                className="link red"
                type="button"
                onClick={() => {
                  change(selected.habit, selected.date, '')
                  setSelected(null)
                }}
              >
                Quitar hora
              </button>
            )}
          </form>
        </Modal>
      )}
    </article>
  )
}
