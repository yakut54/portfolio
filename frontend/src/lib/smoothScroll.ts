// Smooth anchor scrolling with a fixed ease-in-out curve.
// CSS scroll-behavior cannot set a curve, so navigation anchors are animated here.
// Any hand scrolling (wheel, touch, keyboard) cancels the animation immediately.

const DURATION_MS = 600

function easeInOutCubic(t: number): number {
  return t < 0.5 ? 4 * t * t * t : 1 - (-2 * t + 2) ** 3 / 2
}

export function attachSmoothAnchors(root: HTMLElement): () => void {
  let frame = 0

  const stop = () => {
    if (frame) {
      cancelAnimationFrame(frame)
      frame = 0
    }
  }

  const cancelOn = () => stop()
  const cancelTypes = ['wheel', 'touchstart', 'keydown'] as const
  for (const type of cancelTypes) window.addEventListener(type, cancelOn, { passive: true })

  // Anchor jumps normally move focus to the target; keep that for keyboard users.
  const focusWithoutScroll = (target: HTMLElement) => {
    if (!target.hasAttribute('tabindex')) target.setAttribute('tabindex', '-1')
    target.focus({ preventScroll: true })
  }

  const onClick = (event: MouseEvent) => {
    if (event.defaultPrevented || event.button !== 0) return
    if (event.altKey || event.ctrlKey || event.metaKey || event.shiftKey) return
    const link = event.target instanceof Element ? event.target.closest<HTMLAnchorElement>('a[href^="#"]') : null
    if (!link || !root.contains(link)) return
    const anchor = document.getElementById(link.hash.slice(1))
    if (!anchor) return

    event.preventDefault()
    stop()
    history.pushState(null, '', link.hash)

    const to =
      link.hash === '#top'
        ? 0
        : anchor.getBoundingClientRect().top + window.scrollY - (parseFloat(getComputedStyle(anchor).scrollMarginTop) || 0)
    const from = window.scrollY

    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches || Math.abs(to - from) < 2) {
      window.scrollTo({ top: to, behavior: 'auto' })
      focusWithoutScroll(anchor)
      return
    }

    const start = performance.now()
    const step = (now: number) => {
      const t = Math.min(1, (now - start) / DURATION_MS)
      window.scrollTo({ top: from + (to - from) * easeInOutCubic(t), behavior: 'auto' })
      if (t < 1) {
        frame = requestAnimationFrame(step)
      } else {
        frame = 0
        focusWithoutScroll(anchor)
      }
    }
    frame = requestAnimationFrame(step)
  }

  root.addEventListener('click', onClick)

  return () => {
    root.removeEventListener('click', onClick)
    for (const type of cancelTypes) window.removeEventListener(type, cancelOn)
    stop()
  }
}
