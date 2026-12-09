import type React from 'react'

import type { GlobalSettings } from '../../../../shared/settings/global-settings-types'
import { SearchableSetting } from '@/components/settings/section-layout/SearchableSetting'
import {
  SettingsRow,
  SettingsSegmentedControl
} from '@/components/settings/form-controls/SettingsFormControls'
import type { SettingsSearchEntry } from '@/components/settings/search/settings-search'
import { WORKTREE_CARD_STYLE_SETTING_ID } from '@/components/settings/appearance/appearance-worktree-card-style-search'
import { selectSavedWorktreeCardStyle } from '@/store/appearance/worktree-card-style'
import {
  CARD_STYLE_CHOICES,
  applyCardStyleChoice,
  resolveCardStyleChoice,
  useNarwhalCardStyleStore,
  type CardStyleChoice
} from './card-style-store'
import { useCardStyleChoiceLabels } from './use-card-style-choice-labels'

/** Settings > Appearance "Card style", with Narwhal next to upstream's three styles. */
export function NarwhalWorktreeCardStyleSetting({
  entry,
  settings,
  updateSettings,
  forceVisible
}: {
  entry: SettingsSearchEntry
  settings: GlobalSettings
  updateSettings: (updates: Partial<GlobalSettings>) => void | Promise<void>
  forceVisible?: boolean
}): React.JSX.Element {
  const labels = useCardStyleChoiceLabels()
  const narwhalCards = useNarwhalCardStyleStore((s) => s.narwhalCards)
  const value = resolveCardStyleChoice(selectSavedWorktreeCardStyle(settings), narwhalCards)
  return (
    <SearchableSetting
      title={entry.title}
      description={entry.description}
      keywords={entry.keywords}
      id={WORKTREE_CARD_STYLE_SETTING_ID}
      forceVisible={forceVisible}
    >
      <SettingsRow
        label={entry.title}
        description={entry.description}
        control={
          <SettingsSegmentedControl<CardStyleChoice>
            size="sm"
            value={value}
            onChange={(choice) => applyCardStyleChoice(choice, 'settings', updateSettings)}
            ariaLabel={entry.title}
            options={CARD_STYLE_CHOICES.map((choice) => ({ value: choice, label: labels[choice] }))}
          />
        }
      />
    </SearchableSetting>
  )
}
