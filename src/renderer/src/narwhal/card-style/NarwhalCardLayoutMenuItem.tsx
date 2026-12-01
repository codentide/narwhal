import { useAppStore } from '@/store'
import {
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger
} from '@/components/ui/dropdown-menu'
import { CARD_LAYOUT_OPTIONS } from '@/components/sidebar/worktree-list/controls/sidebar-workspace-option-items'
import { useTranslate } from '@/i18n/use-translate'
import {
  applyCardStyleChoice,
  resolveCardStyleChoice,
  useNarwhalCardStyleStore
} from './card-style-store'
import { cardStyleLabel } from './card-style-labels'

type CardMenuItemProps = {
  preserveWorkspaceBoardOpen: boolean
}

type CardLayoutValue = 'narwhal' | (typeof CARD_LAYOUT_OPTIONS)[number]['id']

function boardAttr(preserveWorkspaceBoardOpen: boolean): '' | undefined {
  return preserveWorkspaceBoardOpen ? '' : undefined
}

/** Card layout submenu with Narwhal as a third option over the upstream Detailed/Compact presets. */
export function NarwhalCardLayoutMenuItem({
  preserveWorkspaceBoardOpen
}: CardMenuItemProps): React.JSX.Element {
  const t = useTranslate()
  const compact = useAppStore((s) => s.settings?.compactWorktreeCards === true)
  const experimental = useAppStore((s) => s.settings?.experimentalNewWorktreeCardStyle === true)
  const narwhalCards = useNarwhalCardStyleStore((s) => s.narwhalCards)
  const narwhalActive = resolveCardStyleChoice(experimental, narwhalCards) === 'narwhal'
  const cardLayout: CardLayoutValue = narwhalActive ? 'narwhal' : compact ? 'compact' : 'detailed'
  const cardLayoutLabel =
    cardLayout === 'narwhal'
      ? cardStyleLabel('layoutOption')
      : (CARD_LAYOUT_OPTIONS.find((opt) => opt.id === cardLayout)?.label ?? 'Detailed')
  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>
        <span className="flex flex-1 items-center justify-between">
          <span>
            {t('auto.components.sidebar.SidebarWorkspaceOptionsMenu.320b675c9a', 'Card layout')}
          </span>
          <span className="text-[11px] font-medium text-muted-foreground">{cardLayoutLabel}</span>
        </span>
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent
        className="w-44"
        data-workspace-board-preserve-open={boardAttr(preserveWorkspaceBoardOpen)}
      >
        <DropdownMenuRadioGroup
          value={cardLayout}
          onValueChange={(value) => {
            if (value === 'narwhal') {
              applyCardStyleChoice('narwhal')
              useAppStore.getState().setWorktreeCardMode('Default')
              return
            }
            if (narwhalActive) {
              useNarwhalCardStyleStore.getState().setNarwhalCards(false)
            }
            // Apply layout presets so menu selection stays aligned with card-property defaults.
            useAppStore.getState().setWorktreeCardMode(value === 'compact' ? 'Compact' : 'Default')
          }}
        >
          {CARD_LAYOUT_OPTIONS.map((opt) => (
            <DropdownMenuRadioItem key={opt.id} value={opt.id} onSelect={(e) => e.preventDefault()}>
              {opt.label}
            </DropdownMenuRadioItem>
          ))}
          <DropdownMenuRadioItem value="narwhal" onSelect={(e) => e.preventDefault()}>
            {cardStyleLabel('layoutOption')}
          </DropdownMenuRadioItem>
        </DropdownMenuRadioGroup>
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  )
}
