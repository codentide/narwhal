import { Layers } from 'lucide-react'
import type { SettingsNavSection } from '@/components/settings/navigation/settings-navigation-types'
import { narwhalSpaceLabel } from './narwhal-space-labels'
import { getNarwhalSpacesSearchEntries } from './narwhal-spaces-search'

export function narwhalSpacesNavSection(): SettingsNavSection {
  return {
    id: 'narwhal-spaces',
    title: narwhalSpaceLabel('spaces'),
    description: narwhalSpaceLabel('settingsDescription'),
    icon: Layers,
    searchEntries: getNarwhalSpacesSearchEntries(),
    group: 'interface'
  }
}
