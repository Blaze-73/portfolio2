import { useCallback, useEffect, useRef, useState } from 'react'
import { useReducedMotion } from '../../hooks/useReducedMotion'
import { useMediaQuery } from '../../hooks/useMediaQuery'

type Direction = 'up' | 'down'

// Base geometry (desktop). Mobile values are scaled down below.
const LINE_W = 92
const LINE_H = 38
const TOP_OFFSET = 78
const MARGIN = 24

/**
 * A decorative line that reacts to scroll direction: it sweeps toward the
 * top-right corner while scrolling down and toward the top-left corner while
 * scrolling up, then fades out when scrolling stops.
 *
 * Deliberately CSS-only (no Framer Motion) so it stays out of the initial
 * animation bundle.
 */
export function ScrollDirectionLine() {
  const reducedMotion = useReducedMotion()
  const isMobile = useMediaQuery('(max-width: 767px)')

  const [direction, setDirection] = useState<Direction>('down')
  const [visible, setVisible] = useState(false)
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window === 'undefined' ? 1280 : window.innerWidth,
  )

  const lastY = useRef(0)
  const idleTimer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined)
  const rafId = useRef(0)

  // Keep the target x-position in sync with the viewport width.
  useEffect(() => {
    let frame = 0
    const onResize = () => {
      cancelAnimationFrame(frame)
      frame = requestAnimationFrame(() => setViewportWidth(window.innerWidth))
    }
    window.addEventListener('resize', onResize, { passive: true })
    return () => {
      cancelAnimationFrame(frame)
      window.removeEventListener('resize', onResize)
    }
  }, [])

  const hideSoon = useCallback(() => {
    if (idleTimer.current) clearTimeout(idleTimer.current)
    idleTimer.current = setTimeout(() => setVisible(false), 650)
  }, [])

  // Watch scroll direction. State only updates when the direction flips or
  // the line becomes visible, so this stays cheap during fast scrolling.
  useEffect(() => {
    if (reducedMotion) return

    lastY.current = window.scrollY
    let ticking = false

    const onScroll = () => {
      if (ticking) return
      ticking = true
      rafId.current = requestAnimationFrame(() => {
        ticking = false
        const y = window.scrollY
        const delta = y - lastY.current
        lastY.current = y

        if (Math.abs(delta) < 1) return

        const next: Direction = delta > 0 ? 'down' : 'up'
        setDirection((prev) => (prev === next ? prev : next))
        setVisible(true)
        hideSoon()
      })
    }

    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      window.removeEventListener('scroll', onScroll)
      cancelAnimationFrame(rafId.current)
      if (idleTimer.current) clearTimeout(idleTimer.current)
    }
  }, [reducedMotion, hideSoon])

  if (reducedMotion) return null

  const lineW = isMobile ? 64 : LINE_W
  const lineH = isMobile ? 28 : LINE_H
  const top = isMobile ? 68 : TOP_OFFSET
  const margin = isMobile ? 16 : MARGIN

  const isDown = direction === 'down'
  // Point into the corner: right edge near the right corner when going down,
  // mirrored so the glowing tip sits near the left corner when going up.
  const targetX = isDown ? viewportWidth - margin - lineW : margin

  return (
    <div className="pointer-events-none fixed inset-0 z-40 overflow-hidden" aria-hidden="true">
      <div
        style={{
          position: 'absolute',
          top: 0,
          left: 0,
          width: lineW,
          height: lineH,
          transformOrigin: 'center',
          transform: `translate3d(${targetX}px, ${top}px, 0) scaleX(${isDown ? 1 : -1})`,
          opacity: visible ? 1 : 0,
          transition:
            'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1), opacity 0.35s ease-out',
          willChange: 'transform, opacity',
        }}
      >
        <svg width="100%" height="100%" viewBox={`0 0 ${lineW} ${lineH}`} fill="none">
          <defs>
            <linearGradient
              id="sdl-grad"
              x1="0"
              y1={lineH}
              x2={lineW}
              y2="0"
              gradientUnits="userSpaceOnUse"
            >
              <stop offset="0%" stopColor="var(--accent)" stopOpacity="0" />
              <stop offset="55%" stopColor="var(--accent)" stopOpacity="0.5" />
              <stop offset="100%" stopColor="var(--accent)" stopOpacity="1" />
            </linearGradient>
            <filter id="sdl-glow" x="-80%" y="-80%" width="260%" height="260%">
              <feGaussianBlur stdDeviation="3.5" result="blur" />
              <feMerge>
                <feMergeNode in="blur" />
                <feMergeNode in="blur" />
                <feMergeNode in="SourceGraphic" />
              </feMerge>
            </filter>
          </defs>

          <line
            x1="5"
            y1={lineH - 5}
            x2={lineW - 11}
            y2="6"
            stroke="url(#sdl-grad)"
            strokeWidth="2"
            strokeLinecap="round"
          />
          <circle cx={lineW - 9} cy="6" r="4.5" fill="var(--accent)" filter="url(#sdl-glow)" />
          <circle cx={lineW - 9} cy="6" r="1.8" fill="#fff" />
        </svg>
      </div>
    </div>
  )
}
