import { Settings2 } from 'lucide-react'
import { useAppStoreFields } from '@/store/use-app-store-keys'
import { selectAppRailVisible } from '@/components/app-rail/app-rail-layout'
import { Button } from '@/components/ui/button'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import { useNarwhalSpaceLabel } from './narwhal-space-labels'
import {
  ALL_SPACES_VALUE,
  openNarwhalSpacesSettings,
  useNarwhalSpaceChoice
} from './use-narwhal-space-choice'
import { useNarwhalSpaceShortcut } from './use-narwhal-space-shortcut'
import { NarwhalSpaceTabs } from './NarwhalSpaceTabs'

// Past this many spaces the tabs get too narrow to read, so the same slot becomes a select.
const MAX_TAB_SPACES = 4

/** Space tabs above the sidebar footer. With the app rail on, NarwhalSpaceRailButton takes over. */
export function NarwhalSpaceSwitcher(): React.JSX.Element | null {
  const railVisible = useAppStoreFields(['settings', 'appRailIntroStage'], selectAppRailVisible)
  return railVisible ? null : <SpaceFooterRow />
}

/** Renders nothing until a space exists. */
function SpaceFooterRow(): React.JSX.Element | null {
  const label = useNarwhalSpaceLabel()
  // A hand-edited project filter selects no tab, so the switcher never claims a space it is not showing.
  const { spaces, value, choose } = useNarwhalSpaceChoice()
  useNarwhalSpaceShortcut()

  if (spaces.length === 0) {
    return null
  }

  return (
    <div className="flex items-center gap-1 border-t border-worktree-sidebar-border px-2 py-1.5">
      {spaces.length > MAX_TAB_SPACES ? (
        <Select value={value} onValueChange={choose}>
          <SelectTrigger size="sm" className="min-w-0 flex-1" aria-label={label('switchSpace')}>
            <SelectValue placeholder={label('custom')} />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL_SPACES_VALUE}>{label('allProjects')}</SelectItem>
            {spaces.map(({ id, name }) => (
              <SelectItem key={id} value={id}>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      ) : (
        <NarwhalSpaceTabs
          tabs={[
            { value: ALL_SPACES_VALUE, label: label('all'), title: label('allProjects') },
            ...spaces.map(({ id, name }) => ({ value: id, label: name, title: name }))
          ]}
          value={value}
          onValueChange={choose}
          ariaLabel={label('switchSpace')}
        />
      )}
      <Button
        type="button"
        variant="ghost-muted"
        size="icon-xs"
        aria-label={label('manageSpaces')}
        title={label('manageSpaces')}
        onClick={openNarwhalSpacesSettings}
      >
        <Settings2 />
      </Button>
    </div>
  )
}
