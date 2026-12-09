import { useWorktreeCardStyleLabels } from '@/components/sidebar/workspace-card/template/use-worktree-card-style-labels'
import type { CardStyleChoice } from './card-style-store'
import { cardStyleLabel } from './card-style-labels'

export function useCardStyleChoiceLabels(): Record<CardStyleChoice, string> {
  return { ...useWorktreeCardStyleLabels(), narwhal: cardStyleLabel('option') }
}
