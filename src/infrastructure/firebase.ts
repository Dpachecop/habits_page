import { initializeApp } from 'firebase/app'
import {
  initializeAuth,
  connectAuthEmulator,
  indexedDBLocalPersistence,
  browserLocalPersistence,
} from 'firebase/auth'
import {
  initializeFirestore,
  connectFirestoreEmulator,
  persistentLocalCache,
  persistentMultipleTabManager,
} from 'firebase/firestore'

const emulate = import.meta.env.DEV && import.meta.env.VITE_EMULATORS === 'true'
const config = emulate
  ? { projectId: 'demo-ritmo', apiKey: 'demo-key', appId: 'demo-ritmo' }
  : {
      projectId: import.meta.env.VITE_FIREBASE_PROJECT_ID,
      apiKey: import.meta.env.VITE_FIREBASE_API_KEY,
      appId: import.meta.env.VITE_FIREBASE_APP_ID,
    }
function connect() {
  const app = initializeApp(config)
  const auth = initializeAuth(app, {
    persistence: [indexedDBLocalPersistence, browserLocalPersistence],
  })
  const db = initializeFirestore(app, {
    localCache: persistentLocalCache({ tabManager: persistentMultipleTabManager() }),
  })
  if (emulate) {
    connectAuthEmulator(auth, 'http://127.0.0.1:9099', { disableWarnings: true })
    connectFirestoreEmulator(db, '127.0.0.1', 8181)
  }
  return { auth, db }
}
export const cloud = config.projectId && config.apiKey && config.appId ? connect() : null
