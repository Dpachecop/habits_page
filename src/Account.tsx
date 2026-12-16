import { useState } from 'react'
import {
  createUserWithEmailAndPassword,
  signInWithEmailAndPassword,
  sendPasswordResetEmail,
  type User,
} from 'firebase/auth'
import { Cloud, CloudOff, LoaderCircle, LogOut, UserRound } from 'lucide-react'
import { initial, localDay, type Journal } from './domain/model'
import { readLocal } from './infrastructure/local'
import { cloud } from './infrastructure/firebase'
import { leaveAccount, type useJournal } from './application/useJournal'
import { Modal } from './ui'

type Status = ReturnType<typeof useJournal>['status']
export function Login({ close }: { close: () => void }) {
  const [mode, setMode] = useState<'login' | 'create' | 'reset'>('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const [sent, setSent] = useState(false)
  const title =
    mode === 'login'
      ? 'Iniciar sesión'
      : mode === 'create'
        ? 'Crear cuenta'
        : 'Recuperar contraseña'
  return (
    <Modal title={title} close={close}>
      <p>
        {mode === 'reset'
          ? 'Te enviaremos un enlace si tu correo está registrado.'
          : 'Usá el mismo correo en tus dispositivos para mantener tus hábitos sincronizados.'}
      </p>
      <form
        onSubmit={async (e) => {
          e.preventDefault()
          if (!cloud || busy) return
          setError('')
          setBusy(true)
          try {
            if (mode === 'reset') {
              await sendPasswordResetEmail(cloud.auth, email.trim())
              setSent(true)
              return
            }
            const submit =
              mode === 'login' ? signInWithEmailAndPassword : createUserWithEmailAndPassword
            await submit(cloud.auth, email.trim(), password)
          } catch (e) {
            const code = (e as { code: string }).code
            setError(
              code === 'auth/network-request-failed'
                ? 'Sin conexión. Intentá de nuevo cuando tengas internet.'
                : code === 'auth/too-many-requests'
                  ? 'Demasiados intentos. Esperá unos minutos.'
                  : mode === 'login'
                    ? 'Revisá tu correo y contraseña. Si olvidaste la contraseña, podés recuperarla.'
                    : mode === 'create'
                      ? 'No se pudo crear la cuenta. Si ya tenés una, iniciá sesión.'
                      : 'No se pudo enviar el enlace. Verificá tu correo.',
            )
          } finally {
            setBusy(false)
          }
        }}
      >
        <label className="field">
          Correo electrónico
          <input
            type="email"
            required
            autoComplete="email"
            autoFocus
            placeholder="tu@correo.com"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
          />
        </label>
        {mode !== 'reset' && (
          <label className="field">
            Contraseña
            <input
              type="password"
              required
              minLength={mode === 'create' ? 8 : undefined}
              autoComplete={mode === 'create' ? 'new-password' : 'current-password'}
              placeholder={mode === 'create' ? 'Mínimo 8 caracteres' : 'Tu contraseña'}
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
        )}
        {error && (
          <p className="red" role="alert">
            {error}
          </p>
        )}
        {sent ? (
          <div className="notice">Revisá tu bandeja de entrada y la carpeta de spam.</div>
        ) : (
          <button className="primary" disabled={busy}>
            {busy ? 'Un momento…' : mode === 'reset' ? 'Enviar enlace' : title}
          </button>
        )}
        {mode !== 'reset' && (
          <small>La sesión queda abierta en este navegador. Cerrala si compartís el equipo.</small>
        )}
      </form>
      <div className="split wrap">
        <button
          className="link"
          disabled={busy}
          onClick={() => {
            setMode(mode === 'login' ? 'create' : 'login')
            setError('')
            setPassword('')
            setSent(false)
          }}
        >
          {mode === 'login' ? 'Crear cuenta' : 'Volver al inicio de sesión'}
        </button>
        {mode === 'login' && (
          <button
            className="link"
            disabled={busy}
            onClick={() => {
              setMode('reset')
              setError('')
            }}
          >
            Olvidé mi contraseña
          </button>
        )}
      </div>
    </Modal>
  )
}
const statusLabel = {
  online: 'Sincronizado',
  cached: 'Copia local',
  saving: 'Cambios pendientes',
  local: 'En este navegador',
}
export function AccountButton({
  user,
  status,
  open,
}: {
  user: User | null
  status: Status
  open: () => void
}) {
  if (!cloud) return null
  if (!user)
    return (
      <button className="link login" onClick={open}>
        <UserRound size={17} />
        Iniciar sesión
      </button>
    )
  return (
    <button
      className="session"
      aria-label="Mi cuenta"
      title={user.email + ' · ' + statusLabel[status]}
      onClick={open}
    >
      <span>{user.email?.slice(0, 1).toUpperCase()}</span>
      {status === 'cached' ? (
        <CloudOff size={16} />
      ) : status === 'saving' ? (
        <LoaderCircle size={16} />
      ) : (
        <Cloud size={16} />
      )}
    </button>
  )
}
export function Account({
  user,
  close,
  status,
}: {
  user: User
  close: () => void
  status: Status
}) {
  return (
    <Modal title="Mi cuenta" close={close}>
      <div className="notice">
        <Cloud />
        <div>
          <b>{user.email}</b>
          <p>{statusLabel[status]}</p>
        </div>
      </div>
      <p>
        Iniciá sesión con esta cuenta en otro dispositivo para ver tus registros. La sesión se
        conserva hasta que la cierres o el navegador borre sus datos.
      </p>
      {status === 'saving' && <small>Esperá a que se guarden tus cambios antes de salir.</small>}
      <button
        className="secondary"
        disabled={status === 'saving'}
        onClick={() => void leaveAccount()}
      >
        <LogOut /> Cerrar sesión
      </button>
    </Modal>
  )
}
export function Welcome({
  user,
  start,
  error,
  newAccount,
}: {
  user: User
  start: (data: Journal, move: boolean) => Promise<void>
  error: string
  newAccount: boolean
}) {
  const [local] = useState(() => (newAccount ? readLocal() : null))
  const [busy, setBusy] = useState(false)
  async function begin(data: Journal, move: boolean) {
    setBusy(true)
    await start(data, move)
    setBusy(false)
  }
  return (
    <main className="panel card welcome">
      <img src="./marca.svg" width="42" alt="Ritmo" />
      <h2>{newAccount ? 'Tus hábitos, en todos tus dispositivos' : 'Abriendo tu registro…'}</h2>
      <p>{user.email}</p>
      {error && (
        <p className="red" role="alert">
          {error}
        </p>
      )}
      {newAccount ? (
        <>
          {local && (
            <>
              <p>
                ¿Son tuyos los {local.habits.length} hábitos de este navegador? Si los pasás a tu
                cuenta dejarán de estar disponibles como invitado.
              </p>
              <button className="primary" disabled={busy} onClick={() => begin(local, true)}>
                Pasar mis hábitos a la cuenta
              </button>
            </>
          )}
          <button
            className="secondary"
            disabled={busy}
            onClick={() => begin(initial(localDay()), false)}
          >
            Empezar con sugerencias
          </button>
          <button
            className="link"
            disabled={busy}
            onClick={() => begin({ version: 1, habits: [] }, false)}
          >
            Empezar de cero
          </button>
        </>
      ) : (
        <p>La primera vez que entrás en este dispositivo necesitás conexión a internet.</p>
      )}
      <button className="link" disabled={busy} onClick={() => void leaveAccount()}>
        Cerrar sesión
      </button>
    </main>
  )
}
