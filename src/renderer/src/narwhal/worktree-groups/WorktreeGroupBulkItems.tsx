import { useState } from 'react'
import { BellOff, Kanban, Moon, Trash2 } from 'lucide-react'
import { useAppStore } from '@/store'
import { appStoreActions } from '@/store/actions'
import { useTranslate } from '@/i18n/use-translate'
import { cn } from '@/lib/class-names'
import { isThreadHomeWorktree } from '#shared/folder-workspaces/thread-home-worktree'
import type { Worktree } from '#shared/worktree/types'
import { useWorktreeMenuData } from '../../components/sidebar/workspace-actions/context-menu/use-worktree-menu-data'
import { hasSleepableWorkspaceActivity } from '../../components/sidebar/workspace-actions/context-menu/workspace-lineage-menu-actions'
import { getWorktreeContextMenuBatchLabels } from '../../components/sidebar/workspace-actions/context-menu/workspace-batch-action-labels'
import { deferWorktreeContextMenuDeleteIntent } from '../../components/sidebar/workspace-actions/context-menu/worktree-context-menu-delete-intent'
import {
  getSharedWorkspaceStatus,
  isContextWorktreeDeletable
} from '../../components/sidebar/workspace-actions/context-menu/worktree-context-menu-policy'
import { toWorktreeDeleteIdentities } from '../../components/sidebar/workspace-actions/deletion/worktree-delete-request'
import { getCachedRowsByIdentity } from '../../components/sidebar/workspace-actions/parenting/worktree-parent-candidates'
import { collectTwinHostsAlsoSlept } from '../../components/sidebar/workspace-actions/sleep/sleep-twin-confirmation'
import { runSleepWorktrees } from '../../components/sidebar/workspace-actions/sleep/sleep-worktree-flow'
import { selectWorkspaceShowsUnread } from '../../components/sidebar/workspace-card/slots/worktree-card-slot-rollup'
import { useContextWorkspaceStatuses } from '../../components/sidebar/workspace-status/presentation/use-workspace-board-statuses'
import { getWorkspaceStatusVisualMeta } from '../../components/sidebar/workspace-status/presentation/workspace-status'
import { translateWorkspaceBoardStatusLabel } from '../../components/sidebar/workspace-status/presentation/workspace-board-status-label'
import { AFTER_MENU_CLOSE_MS, worktreeGroupLabel } from './worktree-group-labels'
import { useCatalogWorktrees } from './use-catalog-worktrees'
import type { WorktreeGroupMenuParts } from './worktree-group-menu-parts'

/** Status, read, sleep and delete for every worktree inside a group folder. */
export function WorktreeGroupBulkItems({
  memberHostKeys,
  parts
}: {
  memberHostKeys: readonly string[]
  parts: WorktreeGroupMenuParts
}): React.JSX.Element | null {
  const rowsByIdentity = getCachedRowsByIdentity(useCatalogWorktrees())
  const members = memberHostKeys.flatMap((key) => rowsByIdentity.get(key) ?? [])
  return members[0] ? <BulkItems members={members} first={members[0]} parts={parts} /> : null
}

function BulkItems({
  members,
  first,
  parts: { Item, Sub, SubTrigger, SubContent, Separator, RadioGroup, RadioItem }
}: {
  members: readonly Worktree[]
  first: Worktree
  parts: WorktreeGroupMenuParts
}): React.JSX.Element {
  const t = useTranslate()
  const menuData = useWorktreeMenuData(true, first)
  const assignable = members.filter((worktree) => !isThreadHomeWorktree(worktree))
  const { workspaceStatuses, statusesForWorktree } = useContextWorkspaceStatuses(assignable)
  // Read once: the menu is short-lived, and a live read would subscribe to the whole store.
  const [anyUnread] = useState(() =>
    members.some((worktree) => selectWorkspaceShowsUnread(useAppStore.getState(), worktree))
  )
  const sleepable = members.filter((worktree) =>
    hasSleepableWorkspaceActivity(worktree.id, menuData)
  )
  const deletable = members.filter((worktree) =>
    isContextWorktreeDeletable(worktree, menuData.repoMap.get(worktree.repoId))
  )
  const { sleepLabel, deleteLabel } = getWorktreeContextMenuBatchLabels(
    { isMultiContext: true, sleepableCount: sleepable.length, deletableCount: deletable.length },
    t
  )

  const changing = (status: string): Worktree[] =>
    assignable.filter(
      (worktree) => getSharedWorkspaceStatus([worktree], statusesForWorktree) !== status
    )
  const moveToStatus = (status: string): void =>
    void appStoreActions.updateWorktreesMeta(
      changing(status).map((worktree) => ({
        worktreeId: worktree.id,
        updates: { workspaceStatus: status },
        executionHostId: worktree.hostId ?? 'local'
      }))
    )
  const markRead = (): void =>
    members.forEach((worktree) =>
      appStoreActions.setWorkspaceUnreadByUser(worktree.id, false, worktree.hostId ?? 'local')
    )
  const sleep = (): void => {
    const worktreeIds = sleepable.map((worktree) => worktree.id)
    // Copies on other hosts share an id and sleep too, so upstream asks first.
    const hostIds = collectTwinHostsAlsoSlept(useAppStore.getState(), sleepable)
    if (hostIds.length > 0) {
      appStoreActions.openModal('confirm-sleep-twin', { worktreeIds, hostIds })
      return
    }
    window.setTimeout(() => void runSleepWorktrees(worktreeIds), AFTER_MENU_CLOSE_MS)
  }

  return (
    <>
      {assignable.length > 0 ? (
        <Sub>
          <SubTrigger>
            <Kanban className="size-3.5" />
            {worktreeGroupLabel('moveToStatus')}
          </SubTrigger>
          <SubContent>
            <RadioGroup value={getSharedWorkspaceStatus(assignable, statusesForWorktree)}>
              {workspaceStatuses.map((status) => {
                const meta = getWorkspaceStatusVisualMeta(status, t)
                return (
                  <RadioItem
                    key={status.id}
                    value={status.id}
                    onSelect={() => moveToStatus(status.id)}
                  >
                    <meta.icon className={cn('size-3.5', meta.tone)} />
                    {translateWorkspaceBoardStatusLabel(status)}
                  </RadioItem>
                )
              })}
            </RadioGroup>
          </SubContent>
        </Sub>
      ) : null}
      <Item disabled={!anyUnread} onSelect={markRead}>
        <BellOff className="size-3.5" />
        {worktreeGroupLabel('markRead')}
      </Item>
      <Item disabled={sleepable.length === 0} onSelect={sleep}>
        <Moon className="size-3.5" />
        {sleepLabel}
      </Item>
      <Item
        variant="destructive"
        disabled={deletable.length === 0}
        onSelect={() =>
          deferWorktreeContextMenuDeleteIntent({
            kind: 'batch',
            worktrees: toWorktreeDeleteIdentities(deletable)
          })
        }
      >
        <Trash2 className="size-3.5" />
        {deleteLabel}
      </Item>
      <Separator />
    </>
  )
}
