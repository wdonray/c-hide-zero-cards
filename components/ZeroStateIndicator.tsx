'use client'

import { useHeaderContext } from '@/lib/useHeaderContext'
import { cn } from '@/lib/utils'

/**
 * Always-visible readout of the zero-cards state, separate from the toggle
 * button: the button label names the next action ("Hide zeros" while zeros
 * are shown), and this readout names the current state ("Zeros shown").
 * Rendered on the desktop toolbar's shared hint line, centered under the
 * Hide zeros button, and in a pill overlaid above the mobile action bar,
 * so it never adds a row or shifts the fan.
 * role="status" announces changes to screen readers.
 */
export function ZeroStateIndicator({ className }: { className?: string }) {
  const { showZeroCards } = useHeaderContext()

  return (
    <p
      role="status"
      className={cn('text-[13px] leading-5 font-semibold text-[#6B5D4F] dark:text-[#C9BBA8]', className)}
      style={{ fontFamily: 'var(--font-baloo), system-ui, sans-serif' }}
    >
      {showZeroCards ? 'Zeros shown' : 'Zeros hidden'}
    </p>
  )
}
