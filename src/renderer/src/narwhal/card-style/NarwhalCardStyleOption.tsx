import { useAppStore } from '@/store'
import { useAppStoreKey } from '@/store/use-app-store-keys'
import {
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger
} from '@/components/ui/dropdown-menu'
import {
  OptionRowValue,
  optionRowClass
} from '@/components/sidebar/worktree-list/controls/OptionRowValue'
import { useTranslate } from '@/i18n/use-translate'
import { selectSavedWorktreeCardStyle } from '@/store/appearance/worktree-card-style'
import {
  CARD_STYLE_CHOICES,
  applyCardStyleChoice,
  isCardStyleChoice,
  resolveCardStyleChoice,
  useNarwhalCardStyleStore
} from './card-style-store'
import { useCardStyleChoiceLabels } from './use-card-style-choice-labels'

/** Workspace options' "Card style" submenu, with Narwhal next to upstream's Classic, PR focused and Minimal. */
export function NarwhalCardStyleOption({
  icon,
  preserveWorkspaceBoardOpen
}: {
  icon?: React.ReactNode
  preserveWorkspaceBoardOpen: boolean
  // Upstream's option slot passes it to every item.
  hostOptions?: unknown
}): React.JSX.Element {
  const t = useTranslate()
  const saved = useAppStoreKey('settings', selectSavedWorktreeCardStyle)
  const narwhalCards = useNarwhalCardStyleStore((s) => s.narwhalCards)
  const value = resolveCardStyleChoice(saved, narwhalCards)
  const labels = useCardStyleChoiceLabels()
  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>
        {icon}
        <span className={optionRowClass(icon, true)}>
          <span>
            {t('auto.components.settings.ExperimentalPane.worktreeCardStyle.title', 'Card style')}
          </span>
          {icon ? (
            <OptionRowValue>{labels[value]}</OptionRowValue>
          ) : (
            <span className="text-2xs font-medium text-muted-foreground">{labels[value]}</span>
          )}
        </span>
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent
        className="w-44"
        data-workspace-board-preserve-open={preserveWorkspaceBoardOpen ? '' : undefined}
      >
        <DropdownMenuRadioGroup
          value={value}
          onValueChange={(next) => {
            if (isCardStyleChoice(next)) {
              applyCardStyleChoice(next, 'options_menu', useAppStore.getState().updateSettings)
            }
          }}
        >
          {CARD_STYLE_CHOICES.map((style) => (
            // Keep the menu open for comparing styles, as upstream's does.
            <DropdownMenuRadioItem key={style} value={style} onSelect={(e) => e.preventDefault()}>
              {labels[style]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  )
}
