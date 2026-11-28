import { useMemo } from 'react'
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

// Same segmented look as the Session History scope toggle (AiVaultPanelControls), including its selected-edge fix.
const SELECTED_EDGE_CLASS =
  'data-[spacing=0]:data-[variant=outline]:aria-[checked=true]:border-l data-[spacing=0]:data-[variant=outline]:data-[state=on]:border-l'
const ITEM_CLASS = `h-7 min-h-7 min-w-0 flex-1 basis-0 shrink border border-transparent bg-transparent px-2.5 text-[11px] font-medium leading-none text-foreground shadow-none hover:bg-sidebar-accent hover:text-sidebar-accent-foreground aria-[checked=true]:border-foreground/20 aria-[checked=true]:bg-foreground/10 aria-[checked=true]:text-foreground aria-[checked=true]:shadow-xs aria-[checked=true]:hover:bg-foreground/15 aria-[checked=true]:hover:text-foreground data-[state=on]:border-foreground/20 data-[state=on]:bg-foreground/10 data-[state=on]:text-foreground data-[state=on]:shadow-xs data-[state=on]:hover:bg-foreground/15 data-[state=on]:hover:text-foreground ${SELECTED_EDGE_CLASS}`

/** Space tabs above the sidebar footer; renders nothing until a space exists. */
export function NarwhalSpaceSwitcher(): React.JSX.Element | null {
  const label = useNarwhalSpaceLabel()
  const spaces = useNarwhalSpacesStore((state) => state.spaces)
  const order = useNarwhalSpacesStore((state) => state.order)
  const activeSpaceId = useNarwhalSpacesStore((state) => state.activeSpaceId)
  const activateSpace = useNarwhalSpacesStore((state) => state.activateSpace)
  const filterRepoIds = useAppStore((state) => state.filterRepoIds)
  const repos = useAppStore((state) => state.repos)
  const validRepoIds = useMemo(() => new Set(repos.map((repo) => repo.id)), [repos])
  useNarwhalSpaceShortcut()

  if (order.length === 0) {
    return null
  }

  const selection = resolveSpaceSelection(activeSpaceId, spaces, filterRepoIds, validRepoIds)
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
        <ToggleGroup
          type="single"
          value={value}
          onValueChange={(next) => {
            if (next) {
              activateSpace(next === ALL_VALUE ? null : next)
            }
          }}
          variant="outline"
          className="h-7 min-w-0 flex-1 rounded-md border border-sidebar-border bg-sidebar-accent/35 shadow-xs"
          aria-label={label('switchSpace')}
        >
          <ToggleGroupItem value={ALL_VALUE} className={ITEM_CLASS} title={label('allProjects')}>
            <span className="min-w-0 truncate">{label('all')}</span>
          </ToggleGroupItem>
          {order.map((id) => (
            <ToggleGroupItem key={id} value={id} className={ITEM_CLASS} title={spaces[id].name}>
              <span className="min-w-0 truncate">{spaces[id].name}</span>
            </ToggleGroupItem>
          ))}
        </ToggleGroup>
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
