import { useSyncExternalStore } from 'react'

// Minimal auth store: { token, user } persisted in localStorage.
const KEY = 'mw_auth'
let state = { token: null, user: null }
try { state = { ...state, ...JSON.parse(localStorage.getItem(KEY) || '{}') } } catch {}

const listeners = new Set()
const emit = () => listeners.forEach((l) => l())

export const auth = {
  get: () => state,
  set(next) {
    state = { ...state, ...next }
    try { localStorage.setItem(KEY, JSON.stringify(state)) } catch {}
    emit()
  },
  logout() { auth.set({ token: null, user: null }) },
  subscribe(l) { listeners.add(l); return () => listeners.delete(l) },
}

export const useAuth = () => useSyncExternalStore(auth.subscribe, auth.get)
