import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'

export function useProperties() {
  const [properties, setProperties] = useState([])
  const [loading, setLoading] = useState(true)

  const fetch = useCallback(async () => {
    setLoading(true)
    const { data, error } = await supabase
      .from('properties')
      .select('*')
      .order('created_at', { ascending: false })
    if (!error) setProperties(data)
    setLoading(false)
  }, [])

  useEffect(() => { fetch() }, [fetch])

  // Realtime subscription
  useEffect(() => {
    const channel = supabase
      .channel('properties-changes')
      .on('postgres_changes', { event: '*', schema: 'public', table: 'properties' }, fetch)
      .subscribe()
    return () => supabase.removeChannel(channel)
  }, [fetch])

  const add = async (property) => {
    const { data, error } = await supabase.from('properties').insert([property]).select().single()
    if (error) throw error
    return data
  }

  const update = async (id, changes) => {
    const { data, error } = await supabase.from('properties').update(changes).eq('id', id).select().single()
    if (error) throw error
    return data
  }

  const remove = async (id) => {
    const { error } = await supabase.from('properties').delete().eq('id', id)
    if (error) throw error
  }

  return { properties, loading, add, update, remove, refetch: fetch }
}
