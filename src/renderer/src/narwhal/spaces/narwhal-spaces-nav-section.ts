import { Layers } from 'lucide-react'
import type { SettingsNavSection } from '@/components/settings/navigation/settings-navigation-types'
import { narwhalSpaceLabel } from './narwhal-space-labels'

export function narwhalSpacesNavSection(): SettingsNavSection {
  return {
    id: 'narwhal-spaces',
    title: narwhalSpaceLabel('spaces'),
    description: narwhalSpaceLabel('settingsDescription'),
    icon: Layers,
    searchEntries: [],
    group: 'interface'
  }
}
