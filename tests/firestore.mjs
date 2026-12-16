import { readFile } from 'node:fs/promises'
import { after, before, test } from 'node:test'
import {
  initializeTestEnvironment,
  assertFails,
  assertSucceeds,
} from '@firebase/rules-unit-testing'
import { collection, deleteDoc, doc, getDoc, getDocs, setDoc, updateDoc } from 'firebase/firestore'

let env
const path = 'users/daniel/habits'
const entry = { uid: 'daniel', profile: '{"name":"Leer"}', done: {}, position: 0 }
before(async () => {
  if (process.env.FIRESTORE_EMULATOR_HOST !== '127.0.0.1:8181')
    throw Error('Usá el emulador de firebase.json')
  env = await initializeTestEnvironment({
    projectId: 'demo-ritmo',
    firestore: { host: '127.0.0.1', port: 8181, rules: await readFile('firestore.rules', 'utf8') },
  })
  await env.clearFirestore()
  await env.withSecurityRulesDisabled(async (ctx) => {
    await setDoc(doc(ctx.firestore(), path, 'reading'), entry)
  })
})
after(async () => {
  await env?.cleanup()
})

test('el propietario puede consultar, marcar, crear y eliminar', async () => {
  const db = env.authenticatedContext('daniel').firestore()
  await assertSucceeds(getDocs(collection(db, path)))
  const ref = doc(db, path, 'steps')
  await assertSucceeds(setDoc(ref, entry))
  await assertSucceeds(updateDoc(ref, { 'done.2026-01-01': 2200 }))
  await assertSucceeds(deleteDoc(ref))
})
test('un visitante y otra cuenta no pueden ver ni alterar los registros', async () => {
  for (const person of [env.unauthenticatedContext(), env.authenticatedContext('juanito')]) {
    const db = person.firestore()
    const ref = doc(db, path, 'reading')
    await assertFails(getDocs(collection(db, path)))
    await assertFails(getDoc(ref))
    await assertFails(setDoc(doc(db, path, 'unknown'), entry))
    await assertFails(updateDoc(ref, { position: 1 }))
    await assertFails(deleteDoc(ref))
  }
})
test('no se puede cambiar de propietario ni escribir documentos de estructura inválida', async () => {
  const db = env.authenticatedContext('daniel').firestore()
  const ref = doc(db, path, 'reading')
  await assertFails(updateDoc(ref, { uid: 'otra' }))
  await assertFails(updateDoc(ref, { extra: 42 }))
  await assertFails(updateDoc(ref, { done: 'bad' }))
  await assertFails(setDoc(doc(db, path, 'invalid'), { uid: 'daniel' }))
  const marker = doc(db, path, 'journal')
  await assertSucceeds(setDoc(marker, { uid: 'daniel', version: 1 }))
  await assertFails(deleteDoc(marker))
})
