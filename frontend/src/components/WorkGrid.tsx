import { useEffect, useRef, useState } from 'react'
import type { Work, WorkUpdate } from '../types/work'
import { trackView as sendTrackView } from '../api/client'
import { getSessionVisitorId, shouldTrack } from '../lib/visitor'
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

type NavigationDirection = 'previous' | 'next'

const VIEWED_WORKS_KEY = 'portfolio_viewed_works_session'

function readViewedWorks(): Set<number> {
  try {
    const value: unknown = JSON.parse(sessionStorage.getItem(VIEWED_WORKS_KEY) ?? '[]')
    return new Set(Array.isArray(value) ? value.filter((id): id is number => Number.isInteger(id)) : [])
  } catch {
    return new Set()
  }
}

function mediaToPreload(work: Work): string | null {
  return work.category === 'video' ? work.thumbnail_path : work.file_path
}

function getColumnsCount(): number {
  if (window.matchMedia('(max-width: 560px)').matches) return 2
  if (window.matchMedia('(max-width: 860px)').matches) return 3
  return 4
}

// Masonry estimate (TZ §3): image height from the stored width/height plus a
// caption constant. Every column shares the same width, so relative heights —
// and therefore the assignment — depend only on the ratios. No DOM measuring.
const CAPTION_HEIGHT_PX = 58
const FALLBACK_ASPECT = 1 // square estimate for works without stored dimensions
const GRID_GAP_PX = 18
const GRID_MAX_WIDTH_PX = 1200
const GRID_PAGE_MARGIN_PX = 36

function estimateCardHeight(work: Work, columnWidth: number): number {
  const aspect = work.width && work.height ? work.width / work.height : FALLBACK_ASPECT
  return columnWidth / aspect + CAPTION_HEIGHT_PX
}

function distributeByHeight(works: Work[], columnsCount: number): { work: Work; index: number }[][] {
  const columnWidth =
    Math.max(140, (Math.min(GRID_MAX_WIDTH_PX, window.innerWidth - GRID_PAGE_MARGIN_PX) - (columnsCount - 1) * GRID_GAP_PX) / columnsCount)
  const columns = Array.from({ length: columnsCount }, () => [] as { work: Work; index: number }[])
  const heights = new Array<number>(columnsCount).fill(0)
  works.forEach((work, index) => {
    let target = 0
    for (let column = 1; column < columnsCount; column += 1) {
      if (heights[column] < heights[target]) target = column
    }
    columns[target].push({ work, index })
    heights[target] += estimateCardHeight(work, columnWidth)
  })
  return columns
}

export default function WorkGrid({ works, loading, error, isAdmin, onRemove, onMove, onUpdate, onViewsUpdate }: Props) {
  const [selectedId, setSelectedId] = useState<number | null>(null)
  const [columnsCount, setColumnsCount] = useState(getColumnsCount)
  const [editing, setEditing] = useState<Work | null>(null)
  const [deleting, setDeleting] = useState<Work | null>(null)
  const viewedThisSession = useRef(readViewedWorks())
  const pendingViews = useRef(new Set<number>())
  const preloadedMedia = useRef(new Set<string>())

  const currentIndex = selectedId == null ? -1 : works.findIndex((w) => w.id === selectedId)
  const current = currentIndex >= 0 ? works[currentIndex] : null
  // Never render empty columns when there are fewer works than columns.
  const effectiveColumns = Math.max(1, Math.min(columnsCount, works.length))
  const columns = distributeByHeight(works, effectiveColumns)

  useEffect(() => {
    const mobile = window.matchMedia('(max-width: 560px)')
    const tablet = window.matchMedia('(max-width: 860px)')
    const updateColumns = () => setColumnsCount(getColumnsCount())
    mobile.addEventListener('change', updateColumns)
    tablet.addEventListener('change', updateColumns)
    // Media-query change events can be missed on some resizes; window resize
    // is the reliable fallback. Setting the same value is a no-op for React.
    window.addEventListener('resize', updateColumns)
    return () => {
      mobile.removeEventListener('change', updateColumns)
      tablet.removeEventListener('change', updateColumns)
      window.removeEventListener('resize', updateColumns)
    }
  }, [])

  const recordView = (id: number) => {
    if (shouldTrack(isAdmin) && !viewedThisSession.current.has(id) && !pendingViews.current.has(id)) {
      pendingViews.current.add(id)
      sendTrackView(getSessionVisitorId(), id)
        .then((result) => {
          viewedThisSession.current.add(id)
          try {
            sessionStorage.setItem(VIEWED_WORKS_KEY, JSON.stringify([...viewedThisSession.current]))
          } catch {
            // The API also deduplicates visitor/work pairs if session storage is unavailable.
          }
          onViewsUpdate(result.work_id, result.views)
        })
        .catch(() => {})
        .finally(() => pendingViews.current.delete(id))
    }
  }
  const open = (id: number) => {
    setSelectedId(id)
    recordView(id)
  }
  const close = () => {
    setSelectedId(null)
  }
  const navigate = (direction: NavigationDirection) => {
    if (currentIndex < 0 || works.length < 2) return
    const offset = direction === 'next' ? 1 : -1
    const target = works[(currentIndex + offset + works.length) % works.length]
    setSelectedId(target.id)
    recordView(target.id)
  }

  useEffect(() => {
    if (currentIndex < 0 || works.length < 2) return

    const neighborIndexes = [
      (currentIndex + 1) % works.length,
      (currentIndex - 1 + works.length) % works.length,
    ]
    for (const index of neighborIndexes) {
      const source = mediaToPreload(works[index])
      if (!source || preloadedMedia.current.has(source)) continue
      preloadedMedia.current.add(source)
      const image = new Image()
      image.decoding = 'async'
      image.onerror = () => preloadedMedia.current.delete(source)
      image.src = source
    }
  }, [currentIndex, works])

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
        {columns.map((column, columnIndex) => (
          <div className="grid-column" key={columnIndex}>
            {column.map(({ work, index }) => (
              <WorkCard
                key={work.id}
                work={work}
                isAdmin={isAdmin}
                featured={isAdmin && index === 0 && works[0]?.category === 'banner'}
                onOpen={() => open(work.id)}
                onEdit={() => setEditing(work)}
                onRemove={() => setDeleting(work)}
                onMove={(dir) => onMove(work.id, dir)}
                canUp={index > 0}
                canDown={index < works.length - 1}
              />
            ))}
          </div>
        ))}
      </div>

      {current && (
        <Modal
          onClose={close}
          previous={works.length > 1 ? <WorkView key={`${works[(currentIndex - 1 + works.length) % works.length].id}-previous`} work={works[(currentIndex - 1 + works.length) % works.length]} isActive={false} /> : undefined}
          next={works.length > 1 ? <WorkView key={`${works[(currentIndex + 1) % works.length].id}-next`} work={works[(currentIndex + 1) % works.length]} isActive={false} /> : undefined}
          slideKey={current.id}
          onNavigate={works.length > 1 ? navigate : undefined}
        >
          <WorkView key={`${current.id}-current`} work={current} isActive />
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
