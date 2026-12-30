import { createElement } from 'react'
import { useIntlLocale } from '@/i18n/use-translate'
import type { NarwhalSpace } from './narwhal-space-filter'
import { narwhalSpaceIcon } from './narwhal-space-icons'

/** First visible character, so an emoji or accented name stays whole. */
function spaceInitial(name: string, locale: string): string {
  const [first] = new Intl.Segmenter(locale).segment(name.trim())
  return first?.segment.toLocaleUpperCase(locale) ?? ''
}

/** The space's icon, or its outlined initial; both are svgs, so the parent's icon styles apply. */
export function NarwhalSpaceIcon({
  space,
  size,
  strokeWidth,
  className
}: {
  space: Pick<NarwhalSpace, 'name' | 'icon'>
  size?: number
  strokeWidth?: number
  className?: string
}): React.JSX.Element {
  const locale = useIntlLocale()
  const icon = narwhalSpaceIcon(space.icon)
  if (icon) {
    return createElement(icon, { size, strokeWidth, className, 'aria-hidden': true })
  }
  // The outline has no inner margin like lucide's, and its letter needs the room.
  const initialSize = size === undefined ? undefined : size + 2
  return (
    <svg
      width={initialSize}
      height={initialSize}
      viewBox="0 0 17 17"
      fill="none"
      className={className}
      aria-hidden
    >
      <rect
        x="1.25"
        y="1.25"
        width="14.5"
        height="14.5"
        rx="3.5"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      <text
        x="8.5"
        y="8.75"
        fill="currentColor"
        fontSize="9.5"
        fontWeight="500"
        textAnchor="middle"
        dominantBaseline="central"
      >
        {spaceInitial(space.name, locale)}
      </text>
    </svg>
  )
}
