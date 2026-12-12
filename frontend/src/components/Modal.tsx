import { useEffect, type ReactNode } from 'react'
import Icon from '../ui/Icon'

interface Props {
  children: ReactNode
  onClose: () => void
  onPrev?: () => void
  onNext?: () => void
}

export default function Modal({ children, onClose, onPrev, onNext }: Props) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key === 'ArrowLeft' && onPrev) onPrev()
      if (e.key === 'ArrowRight' && onNext) onNext()
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose, onPrev, onNext])

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div className="modal" onClick={(e) => e.stopPropagation()}>
        <button className="modal-close" onClick={onClose} aria-label="Закрыть">
          <Icon name="x" />
        </button>
        {onPrev && (
          <button className="modal-nav prev" onClick={onPrev} aria-label="Назад">
            <Icon name="chevron-left" />
          </button>
        )}
        {onNext && (
          <button className="modal-nav next" onClick={onNext} aria-label="Вперёд">
            <Icon name="chevron-right" />
          </button>
        )}
        {children}
      </div>
    </div>
  )
}
