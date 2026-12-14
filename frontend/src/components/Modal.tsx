import { useCallback, useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type ReactNode, type TouchEvent, type TransitionEvent } from 'react'
import Button from '../ui/Button'
import Icon from '../ui/Icon'

type SwipeDirection = 'previous' | 'next'

interface Props {
  children: ReactNode
  previous?: ReactNode
  next?: ReactNode
  slideKey?: number
  onClose: () => void
  onNavigate?: (direction: SwipeDirection) => void
}

interface Gesture {
  startX: number
  startY: number
  lastX: number
  lastTime: number
  velocityX: number
  width: number
  axis: 'pending' | 'horizontal' | 'vertical'
}

type SettleMode = 'navigate' | 'return'

const FLICK_VELOCITY = 0.5 // CSS pixels per millisecond
const SETTLE_FALLBACK_MS = 450

export default function Modal({ children, previous, next, slideKey, onClose, onNavigate }: Props) {
  const viewportRef = useRef<HTMLDivElement>(null)
  const previousSlideRef = useRef<HTMLDivElement>(null)
  const currentSlideRef = useRef<HTMLDivElement>(null)
  const nextSlideRef = useRef<HTMLDivElement>(null)
  const gesture = useRef<Gesture | null>(null)
  const settleMode = useRef<SettleMode | null>(null)
  const settleDirection = useRef<SwipeDirection | null>(null)
  const settleTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const backdropTimer = useRef<ReturnType<typeof setTimeout> | null>(null)
  const navigationLocked = useRef(false)
  const onNavigateRef = useRef(onNavigate)
  const onCloseRef = useRef(onClose)
  const previousSlideKey = useRef(slideKey)
  const finishSettleRef = useRef<() => void>(() => {})
  const [dragOffset, setDragOffset] = useState(0)
  const [isDragging, setIsDragging] = useState(false)
  const [isSettlingBack, setIsSettlingBack] = useState(false)
  const [disableTransition, setDisableTransition] = useState(false)
  const [viewportHeight, setViewportHeight] = useState<number | null>(null)
  const [transparentBackdrop, setTransparentBackdrop] = useState(false)
  const canNavigate = Boolean(onNavigate && previous && next)

  onNavigateRef.current = onNavigate
  onCloseRef.current = onClose

  const clearSettleTimer = () => {
    if (settleTimer.current) clearTimeout(settleTimer.current)
    settleTimer.current = null
  }

  const showTransparentBackdrop = () => {
    if (backdropTimer.current) clearTimeout(backdropTimer.current)
    backdropTimer.current = null
    setTransparentBackdrop(true)
  }

  const finishSettle = useCallback(() => {
    const mode = settleMode.current
    if (!mode) return
    clearSettleTimer()
    settleMode.current = null
    navigationLocked.current = false
    setIsDragging(false)
    setIsSettlingBack(false)

    if (mode === 'navigate' && settleDirection.current) {
      const direction = settleDirection.current
      settleDirection.current = null
      onNavigateRef.current?.(direction)
      backdropTimer.current = setTimeout(() => {
        setTransparentBackdrop(false)
        backdropTimer.current = null
      }, 300)
      return
    }

    settleDirection.current = null
    setDragOffset(0)
    setTransparentBackdrop(false)
  }, [])

  finishSettleRef.current = finishSettle

  useLayoutEffect(() => {
    const currentHeight = currentSlideRef.current?.getBoundingClientRect().height
    if (currentHeight) setViewportHeight(currentHeight)
    if (previousSlideKey.current === slideKey) return
    previousSlideKey.current = slideKey
    clearSettleTimer()
    gesture.current = null
    settleMode.current = null
    settleDirection.current = null
    navigationLocked.current = false
    setIsDragging(false)
    setIsSettlingBack(false)
    setDisableTransition(true)
    setDragOffset(0)
    const frame = requestAnimationFrame(() => setDisableTransition(false))
    return () => cancelAnimationFrame(frame)
  }, [slideKey])

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCloseRef.current()
      const target = e.target
      if (target instanceof HTMLElement && target.closest('input, textarea, select, video, audio, [contenteditable="true"]')) return
      if (e.key === 'ArrowLeft' && canNavigate) {
        e.preventDefault()
        settleTo('previous')
      }
      if (e.key === 'ArrowRight' && canNavigate) {
        e.preventDefault()
        settleTo('next')
      }
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      clearSettleTimer()
      if (backdropTimer.current) clearTimeout(backdropTimer.current)
    }
  }, [canNavigate])

  function settleTo(direction: SwipeDirection) {
    if (!canNavigate || navigationLocked.current) return
    const width = viewportRef.current?.clientWidth ?? 0
    if (!width) {
      onNavigateRef.current?.(direction)
      return
    }
    navigationLocked.current = true
    settleMode.current = 'navigate'
    settleDirection.current = direction
    showTransparentBackdrop()
    const targetSlide = direction === 'next' ? nextSlideRef.current : previousSlideRef.current
    const targetHeight = targetSlide?.getBoundingClientRect().height
    const currentHeight = currentSlideRef.current?.getBoundingClientRect().height
    if (targetHeight && currentHeight) setViewportHeight(Math.max(currentHeight, targetHeight))
    setIsDragging(false)
    setIsSettlingBack(false)
    setDragOffset(direction === 'next' ? -width : width)
    clearSettleTimer()
    settleTimer.current = setTimeout(() => finishSettleRef.current(), SETTLE_FALLBACK_MS)
  }

  const settleBack = () => {
    if (Math.abs(dragOffset) < 1) {
      setIsDragging(false)
      setIsSettlingBack(false)
      setTransparentBackdrop(false)
      return
    }
    navigationLocked.current = true
    settleMode.current = 'return'
    settleDirection.current = null
    showTransparentBackdrop()
    const currentHeight = currentSlideRef.current?.getBoundingClientRect().height
    if (currentHeight) setViewportHeight(currentHeight)
    setIsDragging(false)
    setIsSettlingBack(true)
    setDragOffset(0)
    clearSettleTimer()
    settleTimer.current = setTimeout(() => finishSettleRef.current(), SETTLE_FALLBACK_MS)
  }

  const onTouchStart = (e: TouchEvent<HTMLDivElement>) => {
    if (!canNavigate || navigationLocked.current || e.touches.length !== 1) {
      gesture.current = null
      return
    }
    const target = e.target
    if (target instanceof Element && target.closest('button, a, input, textarea, select, video, audio, [data-swipe-ignore]')) {
      gesture.current = null
      return
    }
    const { clientX: x, clientY: y } = e.touches[0]
    gesture.current = {
      startX: x,
      startY: y,
      lastX: x,
      lastTime: performance.now(),
      velocityX: 0,
      width: viewportRef.current?.clientWidth ?? e.currentTarget.clientWidth,
      axis: 'pending',
    }
  }

  const onTouchMove = (e: TouchEvent<HTMLDivElement>) => {
    const active = gesture.current
    if (!active || e.touches.length !== 1) return

    const point = e.touches[0]
    const deltaX = point.clientX - active.startX
    const deltaY = point.clientY - active.startY
    if (active.axis === 'pending') {
      if (Math.abs(deltaY) > Math.abs(deltaX)) {
        active.axis = 'vertical'
        return
      }
      if (Math.abs(deltaX) < 1) return
      active.axis = 'horizontal'
      setIsDragging(true)
      showTransparentBackdrop()
    }
    if (active.axis !== 'horizontal') return
    if (Math.abs(deltaY) > Math.abs(deltaX)) {
      active.axis = 'vertical'
      settleBack()
      return
    }

    const now = performance.now()
    const elapsed = Math.max(1, now - active.lastTime)
    active.velocityX = (point.clientX - active.lastX) / elapsed
    active.lastX = point.clientX
    active.lastTime = now
    const targetSlide = deltaX < 0 ? nextSlideRef.current : previousSlideRef.current
    const currentHeight = currentSlideRef.current?.getBoundingClientRect().height
    const targetHeight = targetSlide?.getBoundingClientRect().height
    if (currentHeight && targetHeight) {
      setViewportHeight(Math.max(currentHeight, targetHeight))
    }
    setDragOffset(deltaX)
  }

  const onTouchEnd = (e: TouchEvent<HTMLDivElement>) => {
    const active = gesture.current
    gesture.current = null
    if (!active || active.axis !== 'horizontal' || e.changedTouches.length !== 1) {
      if (isDragging) settleBack()
      return
    }

    const point = e.changedTouches[0]
    const deltaX = point.clientX - active.startX
    const deltaY = point.clientY - active.startY
    if (Math.abs(deltaY) > Math.abs(deltaX)) {
      settleBack()
      return
    }

    const distance = Math.abs(deltaX)
    const width = Math.max(1, active.width)
    const now = performance.now()
    const elapsed = Math.max(1, now - active.lastTime)
    const finalVelocity = (point.clientX - active.lastX) / elapsed
    const recentVelocity = now - active.lastTime <= 100 ? active.velocityX : 0
    const velocity = Math.abs(finalVelocity) >= FLICK_VELOCITY ? finalVelocity : recentVelocity
    const passedDistance = distance > width * 0.5
    const flicked = distance >= width * 0.2 && Math.abs(velocity) >= FLICK_VELOCITY

    if (passedDistance || flicked) {
      settleTo(deltaX < 0 ? 'next' : 'previous')
    } else {
      settleBack()
    }
  }

  const onTouchCancel = () => {
    gesture.current = null
    if (isDragging) settleBack()
  }

  const onTrackTransitionEnd = (e: TransitionEvent<HTMLDivElement>) => {
    if (e.target !== e.currentTarget || e.propertyName !== 'transform') return
    finishSettle()
  }

  return (
    <div className="modal-backdrop" onClick={onClose}>
      <div
        className={`modal${transparentBackdrop ? ' modal-transitioning' : ''}`}
        onClick={(e) => e.stopPropagation()}
        onTouchStart={onTouchStart}
        onTouchMove={onTouchMove}
        onTouchEnd={onTouchEnd}
        onTouchCancel={onTouchCancel}
      >
        <Button type="button" variant="bare" className="modal-close" onClick={onClose} aria-label="Закрыть">
          <Icon name="x" />
        </Button>
        {canNavigate && (
          <>
            <Button type="button" variant="bare" className="modal-nav prev" onClick={() => settleTo('previous')} aria-label="Назад">
              <Icon name="chevron-left" />
            </Button>
            <Button type="button" variant="bare" className="modal-nav next" onClick={() => settleTo('next')} aria-label="Вперёд">
              <Icon name="chevron-right" />
            </Button>
            <div
              className={`modal-slideshow-viewport${isDragging ? ' is-dragging' : ''}${isSettlingBack ? ' is-settling-back' : ''}${disableTransition ? ' no-transition' : ''}`}
              ref={viewportRef}
              style={viewportHeight === null ? undefined : { height: `${viewportHeight}px` }}
            >
              <div className="modal-slideshow-track">
                <div
                  className="modal-slide modal-slide-previous"
                  ref={previousSlideRef}
                  aria-hidden="true"
                  style={{ '--drag-offset': `${dragOffset}px` } as CSSProperties}
                >
                  {previous}
                </div>
                <div
                  className="modal-slide modal-slide-current"
                  ref={currentSlideRef}
                  style={{ '--drag-offset': `${dragOffset}px` } as CSSProperties}
                  onTransitionEnd={onTrackTransitionEnd}
                >
                  {children}
                </div>
                <div
                  className="modal-slide modal-slide-next"
                  ref={nextSlideRef}
                  aria-hidden="true"
                  style={{ '--drag-offset': `${dragOffset}px` } as CSSProperties}
                >
                  {next}
                </div>
              </div>
            </div>
          </>
        )}
        {!canNavigate && children}
      </div>
    </div>
  )
}
