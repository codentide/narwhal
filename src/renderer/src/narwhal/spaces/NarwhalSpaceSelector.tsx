import { useMemo } from 'react'
import { ChevronDown, Layers } from 'lucide-react'
import { useAppStore } from '@/store/index'
import { Button } from '@/components/ui/button'
import {
  DropdownMenu,
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { openNamingSettings } from '@/components/agent-command-failure/naming-settings-link'
import { useNarwhalSpacesStore } from './narwhal-spaces-store'
import { resolveSpaceSelection } from './narwhal-space-filter'
import { narwhalSpaceLabel } from './narwhal-space-labels'
import { useNarwhalSpaceShortcut } from './use-narwhal-space-shortcut'

export function NarwhalSpaceSelector(): React.JSX.Element | null {
  const spaces = useNarwhalSpacesStore((state) => state.spaces)
  const order = useNarwhalSpacesStore((state) => state.order)
  const activeSpaceId = useNarwhalSpacesStore((state) => state.activeSpaceId)
  const activateSpace = useNarwhalSpacesStore((state) => state.activateSpace)
  const filterRepoIds = useAppStore((state) => state.filterRepoIds)
  const repos = useAppStore((state) => state.repos)
  const validRepoIds = useMemo(() => new Set(repos.map((repo) => repo.id)), [repos])
  useNarwhalSpaceShortcut()

  // Why: a user without spaces keeps upstream's sidebar header unchanged.
  if (order.length === 0) {
    return null
  }

  const selection = resolveSpaceSelection(activeSpaceId, spaces, filterRepoIds, validRepoIds)
  const selectionLabel =
    selection.kind === 'space'
      ? spaces[selection.id].name
      : selection.kind === 'all'
        ? narwhalSpaceLabel('allProjects')
        : narwhalSpaceLabel('custom')
  // The header's actions cannot shrink, so only a chosen space spends width on its name.
  const visibleName = selection.kind === 'space' ? selectionLabel : null

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          type="button"
          variant="ghost-muted-disclosure"
          size="xs"
          className="max-w-24"
          aria-label={`${narwhalSpaceLabel('switchSpace')}: ${selectionLabel}`}
          title={`${narwhalSpaceLabel('switchSpace')}: ${selectionLabel}`}
        >
          <Layers className="shrink-0" />
          {visibleName ? <span className="truncate">{visibleName}</span> : null}
          <ChevronDown className="shrink-0 opacity-60" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="min-w-48">
        <DropdownMenuCheckboxItem
          checked={selection.kind === 'all'}
          onSelect={() => activateSpace(null)}
        >
          {narwhalSpaceLabel('allProjects')}
        </DropdownMenuCheckboxItem>
        {order.map((id) => (
          <DropdownMenuCheckboxItem
            key={id}
            checked={selection.kind === 'space' && selection.id === id}
            onSelect={() => activateSpace(id)}
          >
            {spaces[id].name}
          </DropdownMenuCheckboxItem>
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem
          onSelect={() =>
            openNamingSettings({ pane: 'narwhal-spaces', repoId: null, focusFirstControl: true })
          }
        >
          {narwhalSpaceLabel('manageSpaces')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
