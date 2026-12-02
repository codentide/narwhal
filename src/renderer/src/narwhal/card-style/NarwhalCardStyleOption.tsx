import { useAppStore } from '@/store'
import {
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger
} from '@/components/ui/dropdown-menu'
import { useTranslate } from '@/i18n/use-translate'
import {
  applyCardStyleChoice,
  resolveCardStyleChoice,
  useNarwhalCardStyleStore,
  type CardStyleChoice
} from './card-style-store'
import { cardStyleLabel } from './card-style-labels'

const CARD_STYLES = ['classic', 'experimental', 'narwhal'] as const

/** Workspace options' "Card style" submenu, with Narwhal next to upstream's Classic/Experimental. */
export function NarwhalCardStyleOption({
  preserveWorkspaceBoardOpen
}: {
  preserveWorkspaceBoardOpen: boolean
  // Upstream's option slot passes it to every item.
  hostOptions?: unknown
}): React.JSX.Element {
  const t = useTranslate()
  const experimental = useAppStore((s) => s.settings?.experimentalNewWorktreeCardStyle === true)
  const narwhalCards = useNarwhalCardStyleStore((s) => s.narwhalCards)
  const value = resolveCardStyleChoice(experimental, narwhalCards)
  const labels: Record<CardStyleChoice, string> = {
    classic: t('auto.components.settings.ExperimentalPane.worktreeCardStyle.classic', 'Classic'),
    experimental: t(
      'auto.components.settings.ExperimentalPane.worktreeCardStyle.experimental',
      'Experimental'
    ),
    narwhal: cardStyleLabel('option')
  }
  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>
        <span className="flex flex-1 items-center justify-between gap-3">
          <span>
            {t('auto.components.settings.ExperimentalPane.worktreeCardStyle.title', 'Card style')}
          </span>
          <span className="text-2xs font-medium text-muted-foreground">{labels[value]}</span>
        </span>
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent
        className="w-44"
        data-workspace-board-preserve-open={preserveWorkspaceBoardOpen ? '' : undefined}
      >
        <DropdownMenuRadioGroup
          value={value}
          onValueChange={(next) => {
            const style = CARD_STYLES.find((candidate) => candidate === next)
            if (style) {
              applyCardStyleChoice(style, 'options_menu')
            }
          }}
        >
          {CARD_STYLES.map((style) => (
            <DropdownMenuRadioItem key={style} value={style}>
              {labels[style]}
            </DropdownMenuRadioItem>
          ))}
        </DropdownMenuRadioGroup>
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  )
}
