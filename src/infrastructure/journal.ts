import {
  collection,
  deleteField,
  doc,
  onSnapshot,
  runTransaction,
  writeBatch,
  type Firestore,
} from 'firebase/firestore'
import { encodeDay, encodeLog, decodeLog } from './logCodec'
import { parseJournal, type Habit, type Journal } from '../domain/model'

const profile = ({ done, times, id, ...meta }: Habit) => JSON.stringify(meta)
const records = (db: Firestore, uid: string) => collection(db, 'users', uid, 'habits')

export function subscribe(
  db: Firestore,
  uid: string,
  receive: (data: Journal | null, pending: boolean, cached: boolean) => void,
  fail: () => void,
) {
  return onSnapshot(
    records(db, uid),
    { includeMetadataChanges: true },
    (snapshot) => {
      const { hasPendingWrites, fromCache } = snapshot.metadata
      if (snapshot.empty && fromCache) return
      if (snapshot.empty) return receive(null, false, false)
      try {
        const habits = snapshot.docs
          .filter((d) => d.id !== 'journal')
          .sort((a, b) => a.get('position') - b.get('position'))
          .map((d) => ({ ...JSON.parse(d.get('profile')), id: d.id, ...decodeLog(d.get('done')) }))
        receive(parseJournal(JSON.stringify({ version: 1, habits })), hasPendingWrites, fromCache)
      } catch {
        fail()
      }
    },
    fail,
  )
}

// Only one device can seed a new account. Never seed an existing empty journal.
export async function startJournal(db: Firestore, uid: string, first: Journal) {
  const ref = records(db, uid)
  return runTransaction(db, async (tx) => {
    const meta = doc(ref, 'journal')
    if ((await tx.get(meta)).exists()) return false
    tx.set(meta, { uid, version: 1 })
    first.habits.forEach((h, position) =>
      tx.set(doc(ref, h.id), { profile: profile(h), done: encodeLog(h), uid, position }),
    )
    return true
  })
}

// Patch individual dates. Two devices editing distinct days must not replace each other's records.
export async function updateJournal(db: Firestore, uid: string, before: Journal, next: Journal) {
  parseJournal(JSON.stringify(next))
  const ref = records(db, uid)
  const batch = writeBatch(db)
  const old = new Map(before.habits.map((h) => [h.id, h]))
  const positions = new Map(before.habits.map((h, i) => [h.id, i]))
  next.habits.forEach((h, position) => {
    const current = old.get(h.id)
    old.delete(h.id)
    const target = doc(ref, h.id)
    if (!current) {
      batch.set(target, { uid, profile: profile(h), done: encodeLog(h), position })
      return
    }
    const patch: Record<string, unknown> = {}
    if (positions.get(h.id) !== position) patch.position = position
    if (profile(current) !== profile(h)) patch.profile = profile(h)
    for (const date of new Set([...Object.keys(current.done), ...Object.keys(h.done)])) {
      if (current.done[date] !== h.done[date] || current.times?.[date] !== h.times?.[date])
        patch['done.' + date] = encodeDay(h, date) ?? deleteField()
    }
    if (Object.keys(patch).length) batch.update(target, patch)
  })
  for (const id of old.keys()) batch.delete(doc(ref, id))
  await batch.commit()
}
