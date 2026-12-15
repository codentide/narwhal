import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { syncPersistedStoreAcrossWindows } from '../window-sync/persisted-store-window-sync'
import type { GlobalSettings } from '../../../../shared/settings/global-settings-types'
import type { WorktreeCardStyleChangeSource } from '@/components/sidebar/workspace-card/template/worktree-card-style-telemetry'
import { saveWorktreeCardStyle } from '@/components/sidebar/workspace-card/template/save-worktree-card-style'
import {
  WORKTREE_CARD_STYLES,
  type WorktreeCardStyle
} from '@/store/appearance/worktree-card-style'

type CardStyleState = {
  /** Draws Narwhal's cards over upstream's v1 (PR focused) card layout; off falls back to upstream's. */
  narwhalCards: boolean
  setNarwhalCards: (enabled: boolean) => void
}

export const useNarwhalCardStyleStore = create<CardStyleState>()(
  persist(
    (set) => ({
      narwhalCards: false,
      setNarwhalCards: (enabled) => set({ narwhalCards: enabled })
    }),
    {
      name: 'narwhal:card-style',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({ narwhalCards: state.narwhalCards })
    }
  )
)

syncPersistedStoreAcrossWindows(useNarwhalCardStyleStore)

export type CardStyleChoice = WorktreeCardStyle | 'narwhal'

export const CARD_STYLE_CHOICES: readonly CardStyleChoice[] = [...WORKTREE_CARD_STYLES, 'narwhal']

export function isCardStyleChoice(value: string): value is CardStyleChoice {
  return CARD_STYLE_CHOICES.some((choice) => choice === value)
}

/** The Card style control's value: Narwhal rides on upstream's v1 (PR focused) layout. */
export function resolveCardStyleChoice(
  saved: WorktreeCardStyle,
  narwhalCards: boolean
): CardStyleChoice {
  return saved === 'v1' && narwhalCards ? 'narwhal' : saved
}

/** Applies a Card style choice: Narwhal saves upstream's v1 and draws its own content on it. */
export function applyCardStyleChoice(
  choice: CardStyleChoice,
  source: WorktreeCardStyleChangeSource,
  updateSettings: (updates: Partial<GlobalSettings>) => void | Promise<void>
): void {
  useNarwhalCardStyleStore.getState().setNarwhalCards(choice === 'narwhal')
  saveWorktreeCardStyle(choice === 'narwhal' ? 'v1' : choice, source, updateSettings)
}
