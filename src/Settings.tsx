import { useRef, useState, useSyncExternalStore } from 'react'
import {
  ArchiveRestore,
  Download,
  FileSpreadsheet,
  HardDrive,
  Monitor,
  Moon,
  Sun,
  Upload,
} from 'lucide-react'
import {
  goalAt,
  ruleAt,
  reached,
  active,
  initial,
  restore,
  parseJournal,
  type Journal,
} from './domain/model'
import { Badge, Modal } from './ui'

const themes = [
  { id: 'light', label: 'Claro', Icon: Sun },
  { id: 'dark', label: 'Oscuro', Icon: Moon },
  { id: 'system', label: 'Sistema', Icon: Monitor },
] as const

function Appearance() {
  const { current, subscribe, select } = window.ritmoTheme
  const theme = useSyncExternalStore(subscribe, current)
  return (
    <fieldset>
      <legend>Apariencia</legend>
      <div className="appearance">
        {themes.map(({ id, label, Icon }) => (
          <label key={id}>
            <input
              type="radio"
              name="theme"
              value={id}
              checked={theme === id}
              onChange={() => select(id)}
            />
            <span>
              <Icon size={18} aria-hidden="true" />
              {label}
            </span>
          </label>
        ))}
      </div>
    </fieldset>
  )
}

function download(name: string, text: string, type: string) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(new Blob([text], { type }))
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 1500)
}
function csv(data: Journal) {
  const lines = ['Hábito,Fecha,Valor,Meta,Unidad,Cumplido,Hora registrada,Hora prevista']
  for (const h of data.habits) {
    const escaped = h.name.replace(/"/g, '""').replace(/^([=+@-])/, "'$1")
    for (const d of Object.keys(h.done).sort()) {
      const goal = goalAt(h, d)
      const unit = goal?.unit.replace(/"/g, '""').replace(/^([=+@-])/, "'$1") || ''
      lines.push(
        [
          '"' + escaped + '"',
          d,
          Number(h.done[d]),
          goal?.target ?? 1,
          '"' + unit + '"',
          reached(h, d) ? 'Sí' : 'No',
          h.times?.[d] ?? '',
          ruleAt(h, d)?.at ?? '',
        ].join(','),
      )
    }
  }
  return '\uFEFF' + lines.join('\r\n')
}
export function Settings({
  synced,
  data,
  today,
  close,
  save,
}: {
  synced: boolean
  data: Journal
  today: string
  close: () => void
  save: (data: Journal) => void
}) {
  const [pending, setPending] = useState<Journal | null>(null)
  const [error, setError] = useState('')
  const input = useRef<HTMLInputElement>(null)
  const archived = data.habits.filter((h) => !active(h, today))
  const starters = data.habits.filter(
    (h) =>
      h.rules.length === 1 &&
      !h.rules[0].goal &&
      !h.rules[0].at &&
      initial(h.rules[0].from).habits.some(
        (s) => s.id === h.id && s.name === h.name && s.color === h.color && s.icon === h.icon,
      ) &&
      h.rules[0].days.length === 7 &&
      !Object.keys(h.done).length,
  )
  if (pending)
    return (
      <Modal title="Restaurar copia" close={close}>
        <p>
          Se reemplazará tu registro{' '}
          {synced ? 'de la cuenta en todos tus dispositivos' : 'de este navegador'} por la copia con{' '}
          {pending.habits.length} hábitos. Guardá una copia de tus datos actuales antes de
          continuar.
        </p>
        <div className="split">
          <button className="secondary" onClick={() => setPending(null)}>
            Cancelar
          </button>
          <button className="primary" onClick={() => save(pending)}>
            Restaurar
          </button>
        </div>
      </Modal>
    )
  return (
    <Modal title="Ajustes" close={close}>
      {window.ritmoTheme && <Appearance />}
      <div className="notice">
        <HardDrive size={22} />
        <div>
          {synced ? (
            <>
              <b>Guardado en tu cuenta</b>
              <p>Usá el mismo correo para abrir tu registro desde otro dispositivo.</p>
            </>
          ) : (
            <>
              <b>Guardado en este navegador</b>
              <p>
                Los datos se guardan en este dispositivo. Descargá una copia antes de limpiar el
                navegador o para continuar en otro equipo.
              </p>
            </>
          )}
        </div>
      </div>
      <div className="buttons">
        <button
          className="secondary"
          onClick={() =>
            download('ritmo-' + today + '.json', JSON.stringify(data), 'application/json')
          }
        >
          <Download /> Guardar copia de seguridad
        </button>
        <button className="secondary" onClick={() => input.current?.click()}>
          <Upload /> Restaurar desde archivo
        </button>
        <button
          className="secondary"
          onClick={() =>
            download('registros-' + today + '.csv', csv(data), 'text/csv;charset=utf-8')
          }
        >
          <FileSpreadsheet /> Exportar registros en CSV
        </button>
        <input
          hidden
          type="file"
          accept=".json,application/json"
          ref={input}
          onChange={async (e) => {
            const file = e.target.files?.[0]
            if (!file) return
            e.target.value = ''
            setError('')
            try {
              if (file.size > 5_000_000) throw Error()
              setPending(parseJournal(await file.text()))
            } catch {
              setError('No se pudo leer la copia. Elegí un archivo JSON válido de Ritmo.')
            }
          }}
        />
        {error && (
          <span role="alert" className="red">
            {error}
          </span>
        )}
      </div>
      {!!starters.length && (
        <button
          className="link"
          onClick={() =>
            save({ ...data, habits: data.habits.filter((h) => !starters.includes(h)) })
          }
        >
          Quitar sugerencias sin registros ({starters.length})
        </button>
      )}
      <details>
        <summary>Instalar Ritmo en el celular</summary>
        <p>
          En Safari, tocá Compartir y elegí «Agregar a inicio». En Chrome para Android, abrí el menú
          ⋮ y elegí «Instalar aplicación» o «Agregar a la pantalla principal».
        </p>
        <p>
          Guardá una copia primero. Si la aplicación se abre sin tus datos, usá «Restaurar desde
          archivo».
        </p>
      </details>
      <h3>Hábitos archivados</h3>
      {archived.length === 0 ? (
        <small>No tenés hábitos archivados.</small>
      ) : (
        archived.map((h) => (
          <div key={h.id} className="split entry">
            <div className="habit-label">
              <Badge h={h} />
              {h.name}
            </div>
            <button
              className="link"
              onClick={() => {
                save({
                  ...data,
                  habits: data.habits.map((v) => (v.id === h.id ? restore(h, today) : v)),
                })
              }}
            >
              <ArchiveRestore size={17} /> Restaurar
            </button>
          </div>
        ))
      )}
    </Modal>
  )
}
