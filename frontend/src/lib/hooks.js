import { useCallback, useEffect, useState } from 'react'
import { api } from './api'

// useApi('/path', { poll: 3000 }) -> { data, error, reload }. Pass null as path to skip.
export function useApi(path, { poll = 0 } = {}) {
  const [data, setData] = useState(null)
  const [error, setError] = useState(null)
  const load = useCallback(
    () => (path ? api.get(path).then((d) => { setData(d); setError(null) }).catch((e) => setError(e.message)) : Promise.resolve()),
    [path]
  )
  useEffect(() => {
    if (!path) return
    load()
    if (!poll) return
    const id = setInterval(load, poll)
    return () => clearInterval(id)
  }, [load, poll, path])
  return { data, error, reload: load }
}
