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
import { useIntlLocale } from '@/i18n/use-translate'
import { useNarwhalSpaceLabel } from './narwhal-space-labels'
import {
  ALL_SPACES_VALUE,
  openNarwhalSpacesSettings,
  useNarwhalSpaceChoice
} from './use-narwhal-space-choice'
import { useNarwhalSpaceShortcut } from './use-narwhal-space-shortcut'

/** First visible character, so an emoji or accented name stays whole. */
function spaceInitial(name: string, locale: string): string {
  const [first] = new Intl.Segmenter(locale).segment(name.trim())
  return first?.segment.toLocaleUpperCase(locale) ?? ''
}

/** The space switcher as a rail button; takes the footer tabs' place while the rail is on. */
export function NarwhalSpaceRailButton({ tabStop }: { tabStop: boolean }): React.JSX.Element {
  const locale = useIntlLocale()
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
                  <span
                    aria-hidden
                    className="grid size-[18px] place-items-center rounded-[5px] bg-worktree-sidebar-foreground/12 text-2xs font-semibold text-foreground"
                  >
                    {spaceInitial(activeSpace.name, locale)}
                  </span>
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
            {label('allProjects')}
          </DropdownMenuRadioItem>
          {spaces.map((space) => (
            <DropdownMenuRadioItem key={space.id} value={space.id}>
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
