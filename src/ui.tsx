import { useEffect, useRef, useState, type ReactNode } from 'react'
import {
  Apple,
  Archive,
  BedDouble,
  Bike,
  BookOpen,
  Brain,
  Check,
  ChevronLeft,
  ChevronRight,
  CircleHelp,
  CodeXml,
  Coffee,
  Droplet,
  Dumbbell,
  Flower2,
  Footprints,
  Heart,
  Leaf,
  Moon,
  Music,
  Paintbrush,
  PenLine,
  Star,
  Sun,
  Target,
  Trash2,
  X,
  type LucideIcon,
} from 'lucide-react'
import {
  active,
  archive,
  changeRule,
  daily,
  days,
  longDate,
  ruleAt,
  symbols,
  type Habit,
  type SymbolId,
} from './model'

const icons: Record<SymbolId, [LucideIcon, string]> = {
  water: [Droplet, 'Agua'],
  book: [BookOpen, 'Lectura'],
  run: [Dumbbell, 'Ejercicio'],
  lotus: [Flower2, 'Meditación'],
  moon: [Moon, 'Luna'],
  pen: [PenLine, 'Escritura'],
  heart: [Heart, 'Salud'],
  apple: [Apple, 'Alimentación'],
  music: [Music, 'Música'],
  walk: [Footprints, 'Caminar'],
  sun: [Sun, 'Sol'],
  goal: [Target, 'Objetivo'],
  coffee: [Coffee, 'Café'],
  leaf: [Leaf, 'Naturaleza'],
  code: [CodeXml, 'Programación'],
  bike: [Bike, 'Bicicleta'],
  brush: [Paintbrush, 'Pintura'],
  brain: [Brain, 'Estudio'],
  bed: [BedDouble, 'Descanso'],
  star: [Star, 'Estrella'],
}
const colors = ['Azul', 'Naranja', 'Verde', 'Violeta', 'Índigo', 'Rosa', 'Amarillo', 'Turquesa']
export function Badge({ h }: { h: Pick<Habit, 'icon' | 'color'> }) {
  const Icon = icons[h.icon][0]
  return (
    <span className={'badge color' + h.color}>
      <Icon size={21} />
    </span>
  )
}
export function CheckButton({
  h,
  d,
  today,
  onLog,
}: {
  h: Habit
  d: string
  today: string
  onLog: () => void
}) {
  const done = !!h.done[d]
  return (
    <button
      className="check"
      aria-label={h.name + ', ' + longDate(d)}
      aria-pressed={done}
      disabled={d > today}
      onClick={onLog}
    >
      <span>{done && <Check size={17} strokeWidth={3} />}</span>
    </button>
  )
}
export function Arrows({
  onStep,
  next = true,
  prev = true,
}: {
  onStep: (dir: number) => void
  next?: boolean
  prev?: boolean
}) {
  return (
    <div className="arrows">
      <button className="icon" disabled={!prev} aria-label="Anterior" onClick={() => onStep(-1)}>
        <ChevronLeft />
      </button>
      <button className="icon" disabled={!next} aria-label="Siguiente" onClick={() => onStep(1)}>
        <ChevronRight />
      </button>
    </div>
  )
}
export function Modal({
  title,
  children,
  close,
}: {
  title: string
  children: ReactNode
  close: () => void
}) {
  const ref = useRef<HTMLDialogElement>(null)
  useEffect(() => {
    const el = ref.current!
    el.showModal()
    return () => el.close()
  }, [])
  return (
    <dialog
      ref={ref}
      onCancel={close}
      aria-labelledby="dialog-title"
      onClick={(e) => {
        if (e.target === e.currentTarget) close()
      }}
    >
      <div className="modal">
        <div className="split">
          <h2 id="dialog-title">{title}</h2>
          <button type="button" className="icon" onClick={close} aria-label="Cerrar">
            <X />
          </button>
        </div>
        {children}
      </div>
    </dialog>
  )
}
export function Editor({
  h,
  today,
  close,
  save,
}: {
  h?: Habit
  today: string
  close: () => void
  save: (habit: Habit | null) => void
}) {
  const [name, setName] = useState(h?.name ?? '')
  const [icon, setIcon] = useState<SymbolId>(h?.icon ?? 'goal')
  const [color, setColor] = useState(h?.color ?? 2)
  const current = h && ruleAt(h, today)
  const [week, setWeek] = useState(current?.days.length ? current.days : daily)
  const [confirm, setConfirm] = useState<'archive' | 'delete' | null>(null)
  if (h && confirm)
    return (
      <Modal close={close} title={confirm === 'archive' ? 'Archivar hábito' : 'Eliminar hábito'}>
        <p>
          {confirm === 'archive'
            ? '«' +
              h.name +
              '» dejará de aparecer en tu rutina. Podés restaurarlo desde Ajustes y conservar sus registros.'
            : 'Se borrará «' + h.name + '» con todo su historial. Esta acción es irreversible.'}
        </p>
        <div className="split">
          <button className="secondary" onClick={() => setConfirm(null)}>
            Cancelar
          </button>
          <button
            className={'primary ' + (confirm === 'delete' ? 'danger' : '')}
            onClick={() => save(confirm === 'archive' ? archive(h, today) : null)}
          >
            {confirm === 'archive' ? 'Archivar' : 'Eliminar'}
          </button>
        </div>
      </Modal>
    )
  return (
    <Modal close={close} title={h ? 'Editar hábito' : 'Nuevo hábito'}>
      <form
        onSubmit={(e) => {
          e.preventDefault()
          if (!name.trim() || !week.length) return
          const base = h || { id: crypto.randomUUID(), rules: [], done: {}, name, icon, color }
          save({
            ...(current?.days.join() === week.join() ? base : changeRule(base, today, week)),
            name: name.trim(),
            icon,
            color,
          })
        }}
      >
        <label className="field">
          Nombre del hábito
          <div className="fieldLine">
            <Badge h={{ color, icon }} />
            <input
              autoFocus
              required
              maxLength={60}
              value={name}
              placeholder="Ej. Caminar 30 minutos"
              onChange={(e) => setName(e.target.value)}
            />
          </div>
        </label>
        <fieldset>
          <legend>Ícono</legend>
          <div className="iconGrid">
            {symbols.map((id) => {
              const [Icon, label] = icons[id]
              return (
                <button
                  key={id}
                  type="button"
                  aria-label={label}
                  aria-pressed={id === icon}
                  onClick={() => setIcon(id)}
                >
                  <Icon size={19} />
                </button>
              )
            })}
          </div>
        </fieldset>
        <fieldset>
          <legend>Color</legend>
          <div className="swatches">
            {colors.map((c, i) => (
              <button
                key={c}
                type="button"
                aria-label={c}
                className={'color' + i}
                aria-pressed={i === color}
                onClick={() => setColor(i)}
              >
                {i === color && <Check size={17} strokeWidth={3} />}
              </button>
            ))}
          </div>
        </fieldset>
        <fieldset>
          <legend>Frecuencia</legend>
          <div className="days">
            {days.map((day, i) => (
              <button
                type="button"
                key={day}
                aria-pressed={week.includes(i)}
                onClick={() =>
                  setWeek(week.includes(i) ? week.filter((d) => d !== i) : [...week, i].sort())
                }
              >
                {day}
              </button>
            ))}
          </div>
          <div className="split hint">
            <span>
              {week.length === 7
                ? 'Todos los días'
                : week.length === 0
                  ? 'Elegí al menos un día'
                  : week.length + ' ' + (week.length === 1 ? 'día' : 'días') + ' por semana'}
            </span>
            {week.length !== 7 && (
              <button type="button" className="link" onClick={() => setWeek(daily)}>
                Todos los días
              </button>
            )}
          </div>
          {h && <small>Los cambios de frecuencia se aplican desde hoy.</small>}
        </fieldset>
        <button className="primary" disabled={!name.trim() || !week.length}>
          {h ? 'Guardar cambios' : 'Crear hábito'}
        </button>
        {h && (
          <div className="split">
            {active(h, today) ? (
              <button type="button" className="link" onClick={() => setConfirm('archive')}>
                <Archive size={16} /> Archivar
              </button>
            ) : (
              <span />
            )}
            <button type="button" className="link red" onClick={() => setConfirm('delete')}>
              <Trash2 size={16} /> Eliminar
            </button>
          </div>
        )}
      </form>
    </Modal>
  )
}
export type Tracker = {
  habits: Habit[]
  today: string
  log: (h: Habit, day: string) => void
  edit: (h: Habit) => void
}
export function Empty({ children }: { children: ReactNode }) {
  return (
    <div className="empty">
      <CircleHelp size={20} />
      {children}
    </div>
  )
}
