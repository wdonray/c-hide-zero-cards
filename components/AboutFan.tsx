'use client'

import { useLayoutEffect, useRef, useState } from 'react'
import { CARD_PAINT, CARD_PAINT_STYLE } from '@/lib/constants'
import { estimatePeekWidthPx, formatCardValue, getRightAlignedFanPositions, peekCharCount } from '@/lib/cardLayout'

export interface AboutFanCard {
  firstDigit: number
  placeValue: number
}

interface AboutFanProps {
  cards: AboutFanCard[]
  /** CSS font-size for the cards (clamp() welcome; measurement reads computed style). */
  fontSize: string
  /** Hide zero cards in place (visibility:hidden, positions preserved). */
  hideZeros?: boolean
  /** Index of a card pulled out below the fan to reveal its full value. */
  pulledIndex?: number
  /** Play the tool's hide/show micro-celebration when hideZeros flips. */
  animateToggle?: boolean
  className?: string
}

/**
 * Landing-page fan illustration. Ports the real fan exactly like
 * StaticFan does: the card visual from DraggableCard (paint, typography,
 * letter-spacing) and the measured right-aligned layout math from
 * HomePageClient (natural widths via scrollWidth, positions via
 * getRightAlignedFanPositions). Every card renders its FULL text at
 * natural width; the next card overlaps and covers everything past the
 * peek, so the fan reads as the number itself. Decorative (aria-hidden);
 * callers provide any text alternative.
 */
export function AboutFan({
  cards,
  fontSize,
  hideZeros = false,
  pulledIndex,
  animateToggle = false,
  className,
}: AboutFanProps) {
  const fanRef = useRef<HTMLDivElement>(null)
  const [positions, setPositions] = useState<number[] | null>(null)
  const [extent, setExtent] = useState<number>(0)
  const [height, setHeight] = useState<number>(0)

  // Same hide/show celebration derivation as DraggableCard: the class
  // lands in the same commit as the visibility change, so no frame
  // paints fully visible before the animation starts (issue #148).
  const [celebrate, setCelebrate] = useState<'hide' | 'show' | null>(null)
  const [prevHideZeros, setPrevHideZeros] = useState(hideZeros)
  if (prevHideZeros !== hideZeros) {
    setPrevHideZeros(hideZeros)
    if (
      animateToggle &&
      typeof window !== 'undefined' &&
      !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      setCelebrate(hideZeros ? 'hide' : 'show')
    }
  }

  useLayoutEffect(() => {
    const fanEl = fanRef.current
    if (!fanEl) return

    const measure = () => {
      const children = Array.from(fanEl.children) as HTMLElement[]
      if (children.length !== cards.length) return
      const naturals = children.map((child) => child.scrollWidth)
      const computed = getComputedStyle(children[0])
      const fontSizePx = parseFloat(computed.fontSize) || 60
      const letterSpacing = parseFloat(computed.letterSpacing) || 20
      const padLeft = parseFloat(computed.paddingLeft) || 8
      const desiredPeeks = cards
        .slice(0, -1)
        .map((card) => estimatePeekWidthPx(peekCharCount(card.placeValue), fontSizePx, padLeft, letterSpacing))
      setPositions(getRightAlignedFanPositions(naturals, desiredPeeks))
      setExtent(Math.max(...naturals))
      setHeight(Math.max(...children.map((child) => child.offsetHeight)))
    }

    measure()
    let rafId = 0
    let cancelled = false
    if (document.fonts) {
      document.fonts.ready
        .then(() => {
          if (!cancelled) rafId = requestAnimationFrame(() => !cancelled && measure())
        })
        .catch(() => {})
    }
    window.addEventListener('resize', measure)
    return () => {
      cancelled = true
      if (rafId) cancelAnimationFrame(rafId)
      window.removeEventListener('resize', measure)
    }
  }, [cards])

  const pullY = pulledIndex !== undefined ? Math.round(height * 0.62) : 0
  const pullX = pulledIndex !== undefined ? Math.round(extent * 0.1) : 0

  return (
    <div className={`flex items-start justify-center overflow-visible ${className ?? ''}`} aria-hidden="true">
      <div
        ref={fanRef}
        className="relative shrink-0"
        style={
          positions
            ? { width: extent, height: height + pullY, overflowX: 'visible' }
            : { visibility: 'hidden', height: 0 }
        }
      >
        {cards.map((card, i) => {
          const paint = CARD_PAINT[card.placeValue]
          const isZero = card.firstDigit === 0
          const isHidden = isZero && hideZeros
          const isPulled = i === pulledIndex
          return (
            <div
              key={`${card.firstDigit}-${card.placeValue}-${i}`}
              className={`flex items-center justify-start gap-0 font-bold select-none tabular-nums text-white${
                isZero && celebrate === 'hide' ? ' hzc-zero-hide' : ''
              }${isZero && celebrate === 'show' ? ' hzc-zero-show' : ''}`}
              onAnimationEnd={() => setCelebrate(null)}
              style={{
                position: 'absolute',
                background: `linear-gradient(180deg, ${paint.from} 0%, ${paint.to} 100%)`,
                borderRadius: CARD_PAINT_STYLE.borderRadius,
                boxShadow: CARD_PAINT_STYLE.boxShadow,
                textShadow: CARD_PAINT_STYLE.textShadow,
                fontSize,
                letterSpacing: '0.33em',
                padding: '0.62em 0.14em',
                left: 0,
                transform: `translate(${(positions ? positions[i] : 0) - (isPulled ? pullX : 0)}px, ${isPulled ? pullY : 0}px)`,
                userSelect: 'none',
                zIndex: isPulled ? cards.length + 10 : cards.length + i,
                ...(isHidden ? { visibility: 'hidden' as const } : {}),
                ...(celebrate && isZero ? { animationDelay: `${i * 30}ms` } : {}),
              }}
            >
              {formatCardValue(card.firstDigit, card.placeValue)}
            </div>
          )
        })}
      </div>
    </div>
  )
}
