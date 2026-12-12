import type { Work } from '../types/work'
import IconButton from '../ui/IconButton'
import Icon from '../ui/Icon'

interface Props {
  work: Work
  isAdmin: boolean
  onOpen: () => void
  onEdit: () => void
  onRemove: () => void
  onMove: (dir: 'up' | 'down') => void
  canUp: boolean
  canDown: boolean
}

export default function WorkCard({ work, isAdmin, onOpen, onEdit, onRemove, onMove, canUp, canDown }: Props) {
  const thumb = work.category === 'video' ? work.thumbnail_path : work.file_path

  return (
    <div className="card">
      <button className="card-media" onClick={onOpen} aria-label={work.title}>
        {thumb ? (
          <img src={thumb} alt={work.title} loading="lazy" />
        ) : (
          <div className="card-placeholder">
            <Icon name={work.category === 'video' ? 'play' : work.category === 'bot' ? 'bot' : 'image'} />
          </div>
        )}
        {work.category === 'video' && (
          <span className="card-play">
            <Icon name="play" />
          </span>
        )}
      </button>

      <div className="card-body">
        <div className="card-title" title={work.title}>
          {work.title}
        </div>
        {work.price && <div className="card-price">{work.price}</div>}
      </div>

      {isAdmin && (
        <div className="card-admin">
          <IconButton label="Вверх" disabled={!canUp} onClick={() => onMove('up')}>
            <Icon name="chevron-up" />
          </IconButton>
          <IconButton label="Вниз" disabled={!canDown} onClick={() => onMove('down')}>
            <Icon name="chevron-down" />
          </IconButton>
          <IconButton label="Изменить" onClick={onEdit}>
            <Icon name="pencil" />
          </IconButton>
          <IconButton label="Удалить" danger onClick={onRemove}>
            <Icon name="trash" />
          </IconButton>
        </div>
      )}
    </div>
  )
}
