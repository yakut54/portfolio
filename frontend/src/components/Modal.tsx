import { useEffect, useRef, type ReactNode, type TouchEvent } from 'react'
import Button from '../ui/Button'
import Icon from '../ui/Icon'

interface Props {
  children: ReactNode
  onClose: () => void
  onPrev?: () => void
  onNext?: () => void
}

export default function Modal({ children, onClose, onPrev, onNext }: Props) {
  const touchStart = useRef<{ x: number; y: number } | null>(null)

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      const target = e.target
      if (target instanceof HTMLElement && target.closest('input, textarea, select, video, audio, [contenteditable="true"]')) return
      if (e.key === 'ArrowLeft' && onPrev) {
        e.preventDefault()
        onPrev()
      }
      if (e.key === 'ArrowRight' && onNext) {
        e.preventDefault()
        onNext()
      }
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [onClose, onPrev, onNext])

  const onTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (!onPrev || !onNext || e.touches.length !== 1) {
      touchStart.current = null
      return
    }
    const target = e.target
    if (target instanceof Element && target.closest('button, a, input, textarea, select, video, audio, [data-swipe-ignore]')) {
      touchStart.current = null
      return
    }
    touchStart.current = { x: e.touches[0].clientX, y: e.touches[0].clientY }
  }

  const onTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const start = touchStart.current
    touchStart.current = null
    if (!start || e.changedTouches.length !== 1 || !onPrev || !onNext) return

    const deltaX = e.changedTouches[0].clientX - start.x
    const deltaY = e.changedTouches[0].clientY - start.y
    if (Math.abs(deltaX) < 48 || Math.abs(deltaX) < Math.abs(deltaY) * 1.2) return
    if (deltaX < 0) onNext()
    else onPrev()
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className="modal"
        onClick={(e) => e.stopPropagation()}
        onTouchStart={onTouchStart}
        onTouchEnd={onTouchEnd}
        onTouchCancel={() => { touchStart.current = null }}
      >
        <Button type="button" variant="bare" className="modal-close" onClick={onClose} aria-label="Закрыть">
          <Icon name="x" />
        </Button>
        {onPrev && (
          <Button type="button" variant="bare" className="modal-nav prev" onClick={onPrev} aria-label="Назад">
            <Icon name="chevron-left" />
          </Button>
        )}
        {onNext && (
          <Button type="button" variant="bare" className="modal-nav next" onClick={onNext} aria-label="Вперёд">
            <Icon name="chevron-right" />
          </Button>
        )}
        {children}
      </div>
    </div>
  )
}
