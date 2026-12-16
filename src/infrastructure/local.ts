import { initial, localDay, parseJournal, storageKey, type Journal } from '../domain/model'

export function readLocal(): Journal | null {
  try {
    const raw = localStorage.getItem(storageKey)
    if (raw) return parseJournal(raw)
    const data = initial(localDay())
    writeLocal(data)
    return data
  } catch {
    return null
  }
}
export function writeLocal(data: Journal) {
  localStorage.setItem(storageKey, JSON.stringify(data))
}
export function forgetImported(data: Journal) {
  if (localStorage.getItem(storageKey) === JSON.stringify(data)) localStorage.removeItem(storageKey)
}
