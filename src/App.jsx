import { useState, useMemo } from 'react'
import { useProperties } from './hooks/useProperties'
import KakaoMap from './components/KakaoMap'
import PropertyList from './components/PropertyList'
import PropertyForm from './components/PropertyForm'
import './App.css'

export default function App() {
  const { properties, add, update, remove } = useProperties()
  const [selectedId, setSelectedId] = useState(null)
  const [formState, setFormState] = useState(null)
  const [filter, setFilter] = useState('all')

  const filtered = useMemo(() =>
    filter === 'all' ? properties : properties.filter(p => p.status === filter),
    [properties, filter]
  )

  const handleSave = async (payload) => {
    if (payload.id) {
      await update(payload.id, payload)
    } else {
      const saved = await add(payload)
      setSelectedId(saved.id)
    }
  }

  const handleDelete = async (id) => {
    await remove(id)
    if (selectedId === id) setSelectedId(null)
  }

  return (
    <div className="app">
      <PropertyList
        properties={filtered}
        selectedId={selectedId}
        onSelect={(p) => setSelectedId(p.id)}
        onAdd={() => setFormState({})}
        onEdit={(p) => setFormState(p)}
        onDelete={handleDelete}
        filter={filter}
        onFilterChange={setFilter}
      />

      <KakaoMap
        properties={filtered}
        selectedId={selectedId}
        onSelect={(p) => setSelectedId(p.id)}
      />

      {formState !== null && (
        <PropertyForm
          initial={formState}
          onSave={handleSave}
          onClose={() => setFormState(null)}
        />
      )}
    </div>
  )
}
