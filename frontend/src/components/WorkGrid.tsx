import { useRef, useState } from 'react'
import type { Work, WorkUpdate } from '../types/work'
import { trackView } from '../api/client'
import { getVisitorId, shouldTrack } from '../lib/visitor'
import WorkCard from './WorkCard'
import Modal from './Modal'
import WorkView from './WorkView'
import EditForm from './EditForm'
import ConfirmDialog from './ConfirmDialog'

interface Props {
  works: Work[]
  loading: boolean
  error: string | null
  isAdmin: boolean
  onRemove: (id: number) => void
  onMove: (id: number, dir: 'up' | 'down') => void
  onUpdate: (id: number, patch: WorkUpdate) => Promise<void>
  onViewsUpdate: (id: number, views: number) => void
}

export default function WorkGrid({ works, loading, error, isAdmin, onRemove, onMove, onUpdate, onViewsUpdate }: Props) {
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [editing, setEditing] = useState<Work | null>(null)
  const [deleting, setDeleting] = useState<Work | null>(null)
  const viewedThisPage = useRef(new Set<number>())
  const pendingViews = useRef(new Set<number>())

  const currentIndex = selectedId == null ? -1 : works.findIndex((w) => w.id === selectedId)
  const current = currentIndex >= 0 ? works[currentIndex] : null

  const show = (id: number) => {
    setSelectedId(id)
    if (shouldTrack(isAdmin) && !viewedThisPage.current.has(id) && !pendingViews.current.has(id)) {
      pendingViews.current.add(id)
      trackView(getVisitorId(), id)
        .then((result) => {
          viewedThisPage.current.add(id)
          onViewsUpdate(result.work_id, result.views)
        })
        .catch(() => {})
        .finally(() => pendingViews.current.delete(id))
    }
  }
  const open = (id: number) => show(id)
  const close = () => setSelectedId(null)
  const prev = () => {
    if (currentIndex > 0) show(works[currentIndex - 1].id)
  }
  const next = () => {
    if (currentIndex >= 0 && currentIndex < works.length - 1) show(works[currentIndex + 1].id)
  }

  const confirmDelete = () => {
    if (deleting) onRemove(deleting.id)
    setDeleting(null)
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
            onEdit={() => setEditing(w)}
            onRemove={() => setDeleting(w)}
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

      {editing && (
        <EditForm
          work={editing}
          onClose={() => setEditing(null)}
          onSave={async (id, patch) => {
            await onUpdate(id, patch)
            setEditing(null)
          }}
        />
      )}

      {deleting && (
        <ConfirmDialog
          title="Удалить работу?"
          message={`«${deleting.title}» будет удалена без возможности восстановления.`}
          onCancel={() => setDeleting(null)}
          onConfirm={confirmDelete}
        />
      )}
    </>
  )
}
