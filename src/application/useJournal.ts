import { useEffect, useState } from 'react'
import { onAuthStateChanged, signOut, type User } from 'firebase/auth'
import { clearIndexedDbPersistence, terminate } from 'firebase/firestore'
import { storageKey, type Journal } from '../domain/model'
import { cloud } from '../infrastructure/firebase'
import { readLocal, writeLocal, forgetImported } from '../infrastructure/local'
import { startJournal, subscribe, updateJournal } from '../infrastructure/journal'

export function useSession() {
  const [user, setUser] = useState<User | null | undefined>(cloud ? undefined : null)
  useEffect(() => {
    if (cloud) return onAuthStateChanged(cloud.auth, setUser)
  }, [])
  return user
}
export async function leaveAccount() {
  if (!cloud) return
  await signOut(cloud.auth)
  await terminate(cloud.db)
  try {
    await clearIndexedDbPersistence(cloud.db)
  } finally {
    location.reload()
  }
}
export function useJournal(user: User | null) {
  const [data, setData] = useState<Journal | null>(() => (user ? null : readLocal()))
  const [newAccount, setNewAccount] = useState(false)
  const [error, setError] = useState('')
  const [status, setStatus] = useState<'saving' | 'cached' | 'online' | 'local'>(
    user ? 'cached' : 'local',
  )
  useEffect(() => {
    if (!user || !cloud) {
      function sync(e: StorageEvent) {
        if (e.key === storageKey || !e.key) setData(readLocal())
      }
      window.addEventListener('storage', sync)
      return () => window.removeEventListener('storage', sync)
    }
    return subscribe(
      cloud.db,
      user.uid,
      (journal, pending, cached) => {
        setNewAccount(!journal)
        setStatus(pending ? 'saving' : cached ? 'cached' : 'online')
        setData(journal)
      },
      () =>
        setError('No pudimos abrir tu registro. Verificá la conexión y volvé a cargar la página.'),
    )
  }, [user])

  async function start(first: Journal, move: boolean) {
    if (!user || !cloud) return
    setError('')
    try {
      const created = await startJournal(cloud.db, user.uid, first)
      if (move && created) forgetImported(first)
    } catch {
      setError('No pudimos crear tu registro. Revisá tu conexión y volvé a intentarlo.')
    }
  }
  async function commit(next: Journal) {
    setError('')
    try {
      if (user && cloud && data) {
        if (cloud.auth.currentUser?.uid !== user.uid) throw Error()
        await updateJournal(cloud.db, user.uid, data, next)
      } else if (!user) {
        writeLocal(next)
        setData(next)
      }
    } catch {
      setError(
        'El cambio no se guardó. Revisá tu conexión y el espacio disponible y volvé a intentarlo.',
      )
    }
  }
  return { data, commit, newAccount, start, status, error }
}
