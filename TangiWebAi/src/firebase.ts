import { getApps, initializeApp } from 'firebase/app'
import { connectFirestoreEmulator, getFirestore, type Firestore } from 'firebase/firestore'

export const isEmulator = import.meta.env.DEV && import.meta.env.VITE_USE_FIREBASE_EMULATOR === 'true'
let database: Firestore | undefined

export function getDatabase(): Firestore {
  if (database) return database
  const projectId = import.meta.env.VITE_FIREBASE_PROJECT_ID
  const apiKey = import.meta.env.VITE_FIREBASE_API_KEY
  const appId = import.meta.env.VITE_FIREBASE_APP_ID
  if (!projectId || (!isEmulator && (!apiKey || !appId))) {
    throw new Error('Firebase is not configured. Check your environment settings.')
  }
  const app = getApps()[0] ?? initializeApp({
    apiKey: apiKey || 'demo-api-key',
    appId: appId || 'demo-app',
    projectId,
    authDomain: import.meta.env.VITE_FIREBASE_AUTH_DOMAIN,
  })
  database = getFirestore(app)
  if (isEmulator) connectFirestoreEmulator(database, '127.0.0.1', 8080)
  return database
}

export function requireEmulator(): void {
  if (!isEmulator) throw new Error('Management is available only in the local Firebase emulator.')
}