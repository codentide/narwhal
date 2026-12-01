import { Settings2 } from 'lucide-react'
import { useAppStore } from '@/store/index'
import { Button } from '@/components/ui/button'
import { ToggleGroup, ToggleGroupItem } from '@/components/ui/toggle-group'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import { openNamingSettings } from '@/components/agent-command-failure/naming-settings-link'
import { useNarwhalSpacesStore } from './narwhal-spaces-store'
import { resolveSpaceSelection } from './narwhal-space-filter'
import { useNarwhalSpaceLabel } from './narwhal-space-labels'
import { useNarwhalSpaceShortcut } from './use-narwhal-space-shortcut'

const ALL_VALUE = '__all__'
// Past this many spaces the tabs get too narrow to read, so the same slot becomes a select.
const MAX_TAB_SPACES = 4

/** Space tabs above the sidebar footer; renders nothing until a space exists. */
export function NarwhalSpaceSwitcher(): React.JSX.Element | null {
  const label = useNarwhalSpaceLabel()
  const spaces = useNarwhalSpacesStore((state) => state.spaces)
  const order = useNarwhalSpacesStore((state) => state.order)
  const activeSpaceId = useNarwhalSpacesStore((state) => state.activeSpaceId)
  const activateSpace = useNarwhalSpacesStore((state) => state.activateSpace)
  const filterRepoIds = useAppStore((state) => state.filterRepoIds)
  const repos = useAppStore((state) => state.repos)
  useNarwhalSpaceShortcut()

  if (order.length === 0) {
    return null
  }

  const selection = resolveSpaceSelection(activeSpaceId, spaces, filterRepoIds, repos)
  // A hand-edited project filter selects no tab, so the switcher never claims a space it is not showing.
  const value =
    selection.kind === 'space' ? selection.id : selection.kind === 'all' ? ALL_VALUE : ''

  return (
    <div className="flex items-center gap-1 border-t border-worktree-sidebar-border px-2 py-1.5">
      {order.length > MAX_TAB_SPACES ? (
        <Select
          value={value}
          onValueChange={(next) => activateSpace(next === ALL_VALUE ? null : next)}
        >
          <SelectTrigger size="sm" className="min-w-0 flex-1" aria-label={label('switchSpace')}>
            <SelectValue placeholder={label('custom')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_VALUE}>{label('allProjects')}</SelectItem>
            {order.map((id) => (
              <SelectItem key={id} value={id}>
                {spaces[id].name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <div className="min-w-0 flex-1">
          <ToggleGroup
            type="single"
            value={value}
            onValueChange={(next) => {
              if (next) {
                activateSpace(next === ALL_VALUE ? null : next)
              }
            }}
            variant="segmented-pill"
            className="w-full"
            aria-label={label('switchSpace')}
          >
            <ToggleGroupItem
              value={ALL_VALUE}
              className="flex-1 basis-0"
              title={label('allProjects')}
            >
              <span className="min-w-0 truncate">{label('all')}</span>
            </ToggleGroupItem>
            {order.map((id) => (
              <ToggleGroupItem
                key={id}
                value={id}
                className="flex-1 basis-0"
                title={spaces[id].name}
              >
                <span className="min-w-0 truncate">{spaces[id].name}</span>
              </ToggleGroupItem>
            ))}
          </ToggleGroup>
        </div>
      )}
      <Button
        type="button"
        variant="ghost-muted"
        size="icon-xs"
        aria-label={label('manageSpaces')}
        title={label('manageSpaces')}
        onClick={() =>
          openNamingSettings({ pane: 'narwhal-spaces', repoId: null, focusFirstControl: true })
        }
      >
        <Settings2 />
      </Button>
    </div>
  )
}
