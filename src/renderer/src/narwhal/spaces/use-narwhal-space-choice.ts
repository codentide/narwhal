import { useAppStoreKey } from '@/store/use-app-store-keys'
import { openNamingSettings } from '@/components/agent-command-failure/naming-settings-link'
import { useNarwhalSpacesStore } from './narwhal-spaces-store'
import { resolveSpaceSelection, type NarwhalSpace } from './narwhal-space-filter'

export const ALL_SPACES_VALUE = '__all__'

/** The spaces to choose from and the one the list shows, for the footer tabs and the rail menu. */
export function useNarwhalSpaceChoice(): {
  spaces: readonly NarwhalSpace[]
  /** A space id, ALL_SPACES_VALUE, or '' for a hand-edited project filter, which matches no space. */
  value: string
  activeSpace: NarwhalSpace | null
  choose: (value: string) => void
} {
  const spaces = useNarwhalSpacesStore((state) => state.spaces)
  const order = useNarwhalSpacesStore((state) => state.order)
  const activeSpaceId = useNarwhalSpacesStore((state) => state.activeSpaceId)
  const activateSpace = useNarwhalSpacesStore((state) => state.activateSpace)
  const filterRepoIds = useAppStoreKey('filterRepoIds')
  const repos = useAppStoreKey('repos')
  const selection = resolveSpaceSelection(activeSpaceId, spaces, filterRepoIds, repos)
  return {
    spaces: order.map((id) => spaces[id]),
    value:
      selection.kind === 'space' ? selection.id : selection.kind === 'all' ? ALL_SPACES_VALUE : '',
    activeSpace: selection.kind === 'space' ? spaces[selection.id] : null,
    choose: (value) => activateSpace(value === ALL_SPACES_VALUE ? null : value)
  }
}

export function openNarwhalSpacesSettings(): void {
  openNamingSettings({ pane: 'narwhal-spaces', repoId: null, focusFirstControl: true })
}
