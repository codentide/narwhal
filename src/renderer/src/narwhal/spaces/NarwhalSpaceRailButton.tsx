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

/** An svg, so the rail's muted, hover and open states style it like the icons around it. */
function SpaceInitialIcon({ initial }: { initial: string }): React.JSX.Element {
  return (
    <svg width={17} height={17} viewBox="0 0 17 17" fill="none" aria-hidden>
      <rect
        x="1.25"
        y="1.25"
        width="14.5"
        height="14.5"
        rx="3.5"
        stroke="currentColor"
        strokeWidth="1.1"
      />
      <text
        x="8.5"
        y="8.75"
        fill="currentColor"
        fontSize="9.5"
        fontWeight="500"
        textAnchor="middle"
        dominantBaseline="central"
      >
        {initial}
      </text>
    </svg>
  )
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
                  <SpaceInitialIcon initial={spaceInitial(activeSpace.name, locale)} />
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
