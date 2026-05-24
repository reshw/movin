import { useState, useCallback } from 'react'

const KEY = 'movin-properties'

function load() {
  try { return JSON.parse(localStorage.getItem(KEY)) || [] } catch { return [] }
}
function save(list) {
  localStorage.setItem(KEY, JSON.stringify(list))
}

export function useLocalProperties() {
  const [properties, setProperties] = useState(load)

  const add = useCallback((prop) => {
    const item = { ...prop, id: crypto.randomUUID(), created_at: new Date().toISOString() }
    setProperties(prev => {
      const next = [item, ...prev]
      save(next)
      return next
    })
    return item
  }, [])

  const update = useCallback((id, changes) => {
    setProperties(prev => {
      const next = prev.map(p => p.id === id ? { ...p, ...changes } : p)
      save(next)
      return next
    })
  }, [])

  const remove = useCallback((id) => {
    setProperties(prev => {
      const next = prev.filter(p => p.id !== id)
      save(next)
      return next
    })
  }, [])

  return { properties, add, update, remove }
}
