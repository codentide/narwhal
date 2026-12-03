import { createElement } from 'react'
import type { LucideProps } from 'lucide-react'
// Narwhal: narwhal mark instead of Orca's logo
import logo from '@/narwhal/brand/narwhal-mark.png'
import { cn } from '@/lib/class-names'

export function OrcaLogoSettingsIcon({ className }: LucideProps): React.JSX.Element {
  return createElement('img', {
    src: logo,
    alt: '',
    'aria-hidden': true,
    className: cn('object-contain invert dark:invert-0', className)
  })
}
