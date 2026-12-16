import { useEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  CalendarDays,
  ChartColumn,
  CircleCheckBig,
  Plus,
  Settings2,
  Settings as Gear,
} from 'lucide-react'
import {
  initial,
  goalAt,
  measure,
  localDay,
  longDate,
  parseJournal,
  storageKey,
  toggle,
  type Habit,
  type Journal,
} from './domain/model'
import { Quantity } from './Quantity'
import { Editor } from './ui'
import { Today } from './Today'
import { Stats } from './Stats'
import { Calendar } from './Calendar'
import { Settings } from './Settings'
import './style.css'

const nav = [
  { label: 'Hoy', title: 'Mis hábitos', icon: CircleCheckBig },
  { label: 'Calendario', title: 'Calendario', icon: CalendarDays },
  { label: 'Estadísticas', title: 'Estadísticas', icon: ChartColumn },
]
function load() {
  try {
    const raw = localStorage.getItem(storageKey)
    if (raw) return parseJournal(raw)
    const data = initial(localDay())
    localStorage.setItem(storageKey, JSON.stringify(data))
    return data
  } catch {
    return null
  }
}
function App() {
  const [today, setToday] = useState(localDay)
  const [page, setPage] = useState(0)
  const [data, setData] = useState(load)
  const [modal, setModal] = useState<'settings' | 'new' | Habit | null>(null)
  const [quantity, setQuantity] = useState<{ habit: Habit; day: string } | null>(null)
  const [error, setError] = useState('')
  const [reset, setReset] = useState(0)
  const close = () => {
    setModal(null)
    setQuantity(null)
  }
  useEffect(() => {
    function refresh() {
      setToday(localDay())
    }
    function sync(e: StorageEvent) {
      if (e.key === storageKey || !e.key) {
        setData(load())
        close()
      }
    }
    const id = setInterval(refresh, 30000)
    window.addEventListener('focus', refresh)
    window.addEventListener('storage', sync)
    return () => {
      clearInterval(id)
      window.removeEventListener('focus', refresh)
      window.removeEventListener('storage', sync)
    }
  }, [])
  if (!data)
    return (
      <main className="panel card">
        <h2>No pudimos acceder a tus datos</h2>
        <p>
          Comprobá que el navegador permita guardar datos y volvé a cargar la página. No borres tu
          almacenamiento sin hacer una copia.
        </p>
      </main>
    )
  const { habits } = data
  function save(next: Journal) {
    try {
      localStorage.setItem(storageKey, JSON.stringify(next))
      setData(next)
      setError('')
    } catch {
      setError('No se pudo guardar. Revisá el espacio disponible o los permisos del navegador.')
    }
    close()
  }
  function log(h: Habit, day: string) {
    if (navigator.storage?.persist) void navigator.storage.persist().catch(() => false)
    if (goalAt(h, day)) {
      setQuantity({ habit: h, day })
      return
    }
    save({ version: 1, habits: habits.map((a) => (a.id === h.id ? toggle(a, day, today) : a)) })
  }
  function go(n: number) {
    setPage(n)
    setReset((r) => r + 1)
    window.scrollTo(0, 0)
  }
  const props = { habits, today, log, edit: (h: Habit) => setModal(h) }
  return (
    <>
      <header>
        <div className="container top">
          <button className="brand" onClick={() => go(0)}>
            <img src="./marca.svg" width="36" height="36" alt="" />
            Ritmo
          </button>
          <nav aria-label="Principal">
            {nav.map(({ label, icon: Icon }, i) => (
              <button
                key={label}
                aria-current={page === i ? 'page' : undefined}
                onClick={() => go(i)}
              >
                <Icon />
                {label}
              </button>
            ))}
          </nav>
          <button
            className="settings icon"
            aria-label="Ajustes"
            title="Ajustes"
            onClick={() => setModal('settings')}
          >
            <Gear />
          </button>
        </div>
      </header>
      <main className="container">
        <div className="heading split">
          <div>
            <h1>{nav[page].title}</h1>
            <p>
              {longDate(today)} de {today.slice(0, 4)}
            </p>
          </div>
          <button className="primary new" onClick={() => setModal('new')}>
            <Plus size={20} strokeWidth={2.3} />
            Nuevo hábito
          </button>
        </div>
        {error && (
          <p className="red" role="alert">
            {error}
          </p>
        )}
        <div key={today + '-' + reset}>
          {page === 0 ? (
            <Today {...props} create={() => setModal('new')} />
          ) : page === 1 ? (
            <Calendar {...props} />
          ) : (
            <Stats {...props} />
          )}
        </div>
        <footer>
          <button className="link" onClick={() => setModal('settings')}>
            <Settings2 size={15} /> Datos y copias de seguridad
          </button>
        </footer>
      </main>
      {quantity && (
        <Quantity
          {...quantity}
          close={close}
          save={(n) =>
            save({
              version: 1,
              habits: habits.map((h) =>
                h.id === quantity.habit.id ? measure(h, quantity.day, today, n) : h,
              ),
            })
          }
        />
      )}
      {modal === 'settings' ? (
        <Settings
          data={data}
          today={today}
          close={close}
          save={(next) => {
            save(next)
            setReset((r) => r + 1)
          }}
        />
      ) : (
        modal && (
          <Editor
            today={today}
            h={modal === 'new' ? undefined : modal}
            close={close}
            save={(h) => {
              if (modal === 'new' && h) {
                save({ version: 1, habits: [h, ...habits] })
                go(0)
              } else if (modal !== 'new')
                save({
                  version: 1,
                  habits: habits.flatMap((a) => (a.id === modal.id ? (h ? [h] : []) : [a])),
                })
            }}
          />
        )
      )}
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
