import type { Work } from '../types/work'
import Button from '../ui/Button'
import IconButton from '../ui/IconButton'
import Icon from '../ui/Icon'

interface Props {
  work: Work
  isAdmin: boolean
  /** Admin hint: the first banner is shown in the hero card; moving it changes the hero. */
  featured?: boolean
  onOpen: () => void
  onEdit: () => void
  onRemove: () => void
  onMove: (dir: 'up' | 'down') => void
  canUp: boolean
  canDown: boolean
}

export default function WorkCard({ work, isAdmin, featured = false, onOpen, onEdit, onRemove, onMove, canUp, canDown }: Props) {
  const thumb = work.preview_path ?? (work.category === 'video' ? work.thumbnail_path : work.file_path)

  return (
    <div className="card">
      <Button
        type="button"
        variant="bare"
        className="card-media"
        onClick={onOpen}
        aria-label={work.title}
        style={work.width && work.height ? { aspectRatio: `${work.width} / ${work.height}` } : undefined}
      >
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
      </Button>

      <div className="card-body">
        <div className="card-title" title={work.title}>
          {work.title}
        </div>
        <div className="card-meta">
          {work.price && <span className="card-price">{work.price}</span>}
          {isAdmin && (
            <span className="card-views" title="Просмотры">
              <Icon name="eye" />
              {work.views}
            </span>
          )}
        </div>
      </div>

      {isAdmin && (
        <div className="card-admin">
          {featured && <span className="card-featured">На главной</span>}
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
