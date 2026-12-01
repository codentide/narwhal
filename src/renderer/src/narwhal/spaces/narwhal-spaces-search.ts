import { createLocalizedCatalog } from '@/i18n/localized-catalog'
import type { SettingsSearchEntry } from '@/components/settings/search/settings-search'
import { narwhalSpaceLabel, narwhalSpaceLabelAllLanguages } from './narwhal-space-labels'

export const NARWHAL_SPACES_LIST_TARGET_ID = 'narwhal-spaces-list'

export const getNarwhalSpacesSearchEntries = createLocalizedCatalog((): SettingsSearchEntry[] => [
  {
    targetSectionId: NARWHAL_SPACES_LIST_TARGET_ID,
    title: narwhalSpaceLabel('spaces'),
    description: narwhalSpaceLabel('settingsDescription'),
    keywords: [
      ...narwhalSpaceLabelAllLanguages('keywordSpace'),
      ...narwhalSpaceLabelAllLanguages('keywordSpaces'),
      ...narwhalSpaceLabelAllLanguages('keywordProjects'),
      ...narwhalSpaceLabelAllLanguages('keywordFilter'),
      ...narwhalSpaceLabelAllLanguages('keywordSidebar')
    ]
  }
])
