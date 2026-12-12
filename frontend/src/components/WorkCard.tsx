import type { Work } from '../types/work'

interface Props {
  work: Work
  isAdmin: boolean
  onOpen: () => void
  onRemove: () => void
  onMove: (dir: 'up' | 'down') => void
  canUp: boolean
  canDown: boolean
}

export default function WorkCard({ work, isAdmin, onOpen, onRemove, onMove, canUp, canDown }: Props) {
  const thumb = work.category === 'video' ? work.thumbnail_path : work.file_path

  return (
    <div className="card">
      <button className="card-media" onClick={onOpen} aria-label={work.title}>
        {thumb ? (
          <img src={thumb} alt={work.title} loading="lazy" />
        ) : (
          <div className="card-placeholder">
            {work.category === 'video' ? '▶' : work.category === 'bot' ? '🤖' : '🖼'}
          </div>
        )}
        {work.category === 'video' && <span className="card-play">▶</span>}
      </button>

      <div className="card-body">
        <div className="card-title" title={work.title}>
          {work.title}
        </div>
        {work.price && <div className="card-price">{work.price}</div>}
      </div>

      {isAdmin && (
        <div className="card-admin">
          <button className="icon-btn" disabled={!canUp} onClick={() => onMove('up')} aria-label="Вверх">
            ↑
          </button>
          <button className="icon-btn" disabled={!canDown} onClick={() => onMove('down')} aria-label="Вниз">
            ↓
          </button>
          <button className="icon-btn danger" onClick={onRemove} aria-label="Удалить">
            ✕
          </button>
        </div>
      )}
    </div>
  )
}
