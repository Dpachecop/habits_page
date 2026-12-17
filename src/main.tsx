import { useEffect, useLayoutEffect, useState } from 'react'
import { createRoot } from 'react-dom/client'
import {
  CalendarDays,
  Activity,
  ChartColumn,
  CircleCheckBig,
  Plus,
  Settings2,
  Settings as Gear,
} from 'lucide-react'
import {
  goalAt,
  setTime,
  measure,
  localDay,
  longDate,
  summary,
  toggle,
  type Habit,
  type Journal,
} from './domain/model'
import type { User } from 'firebase/auth'
import { Account, AccountButton, Login, Welcome } from './Account'
import { useSession, useJournal } from './application/useJournal'
import { Quantity } from './Quantity'
import { Editor } from './ui'
import { Today } from './Today'
import { Stats } from './Stats'
import { Calendar } from './Calendar'
import { Settings } from './Settings'
import './style.css'
import { Analysis } from './analysis/Analysis'
import { finishesToday } from './domain/celebration'
import { Celebration } from './celebration/Celebration'

const nav = [
  { label: 'Hoy', title: 'Mis hábitos', icon: CircleCheckBig },
  { label: 'Calendario', title: 'Calendario', icon: CalendarDays },
  { label: 'Estadísticas', title: 'Estadísticas', icon: ChartColumn },
  { label: 'Análisis', title: 'Análisis', icon: Activity },
]
function App() {
  const user = useSession()
  if (user === undefined)
    return (
      <div className="welcome">
        <p>Iniciando Ritmo…</p>
      </div>
    )
  return <Dashboard key={user?.uid ?? 'guest'} user={user} />
}
function Dashboard({ user }: { user: User | null }) {
  const { data, status, error, commit, newAccount, start } = useJournal(user)
  const [account, setAccount] = useState(false)
  const [today, setToday] = useState(localDay)
  const [page, setPage] = useState(location.hash === '#analisis' ? 3 : 0)
  const analysis = page === 3
  useLayoutEffect(() => {
    document.documentElement.classList.toggle('analytics-mode', analysis)
    return () => document.documentElement.classList.remove('analytics-mode')
  }, [analysis])
  useEffect(() => {
    function navigate() {
      setPage(location.hash === '#analisis' ? 3 : 0)
      window.scrollTo(0, 0)
    }
    window.addEventListener('hashchange', navigate)
    return () => window.removeEventListener('hashchange', navigate)
  }, [])

  const [modal, setModal] = useState<'settings' | 'new' | Habit | null>(null)
  const [quantity, setQuantity] = useState<{ habit: Habit; day: string } | null>(null)

  const [celebrating, setCelebrating] = useState<string | null>(null)
  const [reset, setReset] = useState(0)
  const close = () => {
    setModal(null)
    setQuantity(null)
  }
  useEffect(() => {
    function refresh() {
      setToday(localDay())
    }
    const id = setInterval(refresh, 30000)
    window.addEventListener('focus', refresh)

    return () => {
      clearInterval(id)
      window.removeEventListener('focus', refresh)
    }
  }, [])
  if (!data && user)
    return (
      <Welcome
        key={String(newAccount)}
        user={user}
        newAccount={newAccount}
        start={start}
        error={error}
      />
    )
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
  function save(next: Journal, loggedDay?: string) {
    const complete = loggedDay && finishesToday(habits, next.habits, loggedDay, today)
    setCelebrating(complete ? today : null)
    void commit(next)
    close()
  }
  function log(h: Habit, day: string) {
    if (navigator.storage?.persist) void navigator.storage.persist().catch(() => false)
    if (goalAt(h, day)) {
      setQuantity({ habit: h, day })
      return
    }
    save(
      { version: 1, habits: habits.map((a) => (a.id === h.id ? toggle(a, day, today) : a)) },
      day,
    )
  }
  function go(n: number) {
    history.replaceState(
      null,
      '',
      location.pathname + location.search + (n === 3 ? '#analisis' : ''),
    )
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
          <div className="user-tools">
            <AccountButton status={status} user={user} open={() => setAccount(true)} />
            <button
              className="settings icon"
              aria-label="Ajustes"
              title="Ajustes"
              onClick={() => setModal('settings')}
            >
              <Gear />
            </button>
          </div>
        </div>
      </header>
      <main className="container">
        {!analysis && (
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
        )}
        {error && (
          <p className="red" role="alert">
            {error}
          </p>
        )}
        <div key={today + '-' + reset}>
          {analysis ? (
            <Analysis
              habits={habits}
              today={today}
              change={(target, d, time) =>
                save({
                  version: 1,
                  habits: habits.map((h) => (h.id === target.id ? setTime(h, d, time) : h)),
                })
              }
            />
          ) : page === 0 ? (
            <Today {...props} create={() => setModal('new')} replay={() => setCelebrating(today)} />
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
      {celebrating === today && !error && summary(habits, [today]).perfect > 0 && (
        <Celebration habits={habits} today={today} close={() => setCelebrating(null)} />
      )}
      {account &&
        (user ? (
          <Account status={status} user={user} close={() => setAccount(false)} />
        ) : (
          <Login close={() => setAccount(false)} />
        ))}
      {quantity && (
        <Quantity
          {...quantity}
          close={close}
          save={(n) =>
            save(
              {
                version: 1,
                habits: habits.map((h) =>
                  h.id === quantity.habit.id ? measure(h, quantity.day, today, n) : h,
                ),
              },
              quantity.day,
            )
          }
        />
      )}
      {modal === 'settings' ? (
        <Settings
          synced={!!user}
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
                  habits: habits.flatMap((a) =>
                    a.id === modal.id ? (h ? [{ ...h, done: a.done, times: a.times }] : []) : [a],
                  ),
                })
            }}
          />
        )
      )}
    </>
  )
}
createRoot(document.getElementById('root')!).render(<App />)
