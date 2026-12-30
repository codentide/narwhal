import { Check, LayoutGrid, Settings2 } from 'lucide-react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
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
        <SpaceItem
          icon={<LayoutGrid className="size-3.5" aria-hidden />}
          name={label('allProjects')}
          selected={value === ALL_SPACES_VALUE}
          onSelect={() => choose(ALL_SPACES_VALUE)}
        />
        {spaces.map((space) => (
          <SpaceItem
            key={space.id}
            icon={<NarwhalSpaceIcon space={space} className="size-3.5 shrink-0" />}
            name={space.name}
            selected={value === space.id}
            onSelect={() => choose(space.id)}
          />
        ))}
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={openNarwhalSpacesSettings}>
          <Settings2 className="size-3.5" />
          {label('manageSpaces')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

/** A radio row with its check at the end: the shared radio item reserves a left column that pushes the icons in. */
function SpaceItem({
  icon,
  name,
  selected,
  onSelect
}: {
  icon: React.ReactNode
  name: string
  selected: boolean
  onSelect: () => void
}): React.JSX.Element {
  return (
    <DropdownMenuItem role="menuitemradio" aria-checked={selected} onSelect={onSelect}>
      {icon}
      <span className="min-w-0 flex-1 truncate">{name}</span>
      {selected ? <Check className="size-3.5" aria-hidden /> : null}
    </DropdownMenuItem>
  )
}
