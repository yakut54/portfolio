import { useState } from 'react'
import type { Work } from '../types/work'
import WorkCard from './WorkCard'
import Modal from './Modal'
import WorkView from './WorkView'

interface Props {
  works: Work[]
  loading: boolean
  error: string | null
  isAdmin: boolean
  onRemove: (id: number) => void
  onMove: (id: number, dir: 'up' | 'down') => void
}

export default function WorkGrid({ works, loading, error, isAdmin, onRemove, onMove }: Props) {
  const [selectedId, setSelectedId] = useState<number | null>(null)

  const currentIndex = selectedId == null ? -1 : works.findIndex((w) => w.id === selectedId)
  const current = currentIndex >= 0 ? works[currentIndex] : null

  const open = (id: number) => setSelectedId(id)
  const close = () => setSelectedId(null)
  const prev = () => {
    if (currentIndex > 0) setSelectedId(works[currentIndex - 1].id)
  }
  const next = () => {
    if (currentIndex >= 0 && currentIndex < works.length - 1) setSelectedId(works[currentIndex + 1].id)
  }

  if (loading) return <div className="grid-state">Загрузка…</div>
  if (error) return <div className="grid-state error">{error}</div>
  if (works.length === 0) return <div className="grid-state">Пока пусто</div>

  return (
    <>
      <div className="grid">
        {works.map((w, i) => (
          <WorkCard
            key={w.id}
            work={w}
            isAdmin={isAdmin}
            onOpen={() => open(w.id)}
            onRemove={() => onRemove(w.id)}
            onMove={(dir) => onMove(w.id, dir)}
            canUp={i > 0}
            canDown={i < works.length - 1}
          />
        ))}
      </div>

      {current && (
        <Modal
          onClose={close}
          onPrev={currentIndex > 0 ? prev : undefined}
          onNext={currentIndex < works.length - 1 ? next : undefined}
        >
          <WorkView work={current} />
        </Modal>
      )}
    </>
  )
}
