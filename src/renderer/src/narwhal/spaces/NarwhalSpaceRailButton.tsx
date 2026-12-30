import { LayoutGrid, Settings2 } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import {
  APP_RAIL_ICON_SIZE,
  APP_RAIL_ICON_STROKE_WIDTH,
  AppRailButton
} from '@/components/app-rail/AppRailButton'
import { NarwhalSpaceIcon } from './NarwhalSpaceIcon'
import { useNarwhalSpaceLabel } from './narwhal-space-labels'
import {
  ALL_SPACES_VALUE,
  openNarwhalSpacesSettings,
  useNarwhalSpaceChoice
} from './use-narwhal-space-choice'
import { useNarwhalSpaceShortcut } from './use-narwhal-space-shortcut'

/** The space switcher as a rail button; takes the footer tabs' place while the rail is on. */
export function NarwhalSpaceRailButton({ tabStop }: { tabStop: boolean }): React.JSX.Element {
  const label = useNarwhalSpaceLabel()
  const { spaces, value, activeSpace, choose } = useNarwhalSpaceChoice()
  useNarwhalSpaceShortcut()
  const current = activeSpace?.name ?? label(value === ALL_SPACES_VALUE ? 'allProjects' : 'custom')

  return (
    <DropdownMenu modal={false}>
      <Tooltip>
        <TooltipTrigger asChild>
          <DropdownMenuTrigger asChild>
            <AppRailButton
              itemId="narwhalSpaces"
              label={`${label('spaces')}, ${current}`}
              tabStop={tabStop}
              icon={
                activeSpace ? (
                  <NarwhalSpaceIcon
                    space={activeSpace}
                    size={APP_RAIL_ICON_SIZE}
                    strokeWidth={APP_RAIL_ICON_STROKE_WIDTH}
                  />
                ) : (
                  <LayoutGrid
                    size={APP_RAIL_ICON_SIZE}
                    strokeWidth={APP_RAIL_ICON_STROKE_WIDTH}
                    aria-hidden
                  />
                )
              }
            />
          </DropdownMenuTrigger>
        </TooltipTrigger>
        <TooltipContent side="right" sideOffset={6}>
          {`${label('spaces')} · ${current}`}
        </TooltipContent>
      </Tooltip>
      <DropdownMenuContent side="right" align="start" sideOffset={6} className="max-w-64 min-w-48">
        <DropdownMenuRadioGroup value={value} onValueChange={choose}>
          <DropdownMenuRadioItem value={ALL_SPACES_VALUE}>
            <LayoutGrid className="size-3.5" aria-hidden />
            {label('allProjects')}
          </DropdownMenuRadioItem>
          {spaces.map((space) => (
            <DropdownMenuRadioItem key={space.id} value={space.id}>
              <NarwhalSpaceIcon space={space} className="size-3.5 shrink-0" />
              <span className="truncate">{space.name}</span>
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={openNarwhalSpacesSettings}>
          <Settings2 className="size-3.5" />
          {label('manageSpaces')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}
