import { getWorktreeIdFromHostIdentity } from '#shared/worktree/host-qualified-identity'
import { getWorkspaceStatusFromGroupKey } from '#shared/workspace/status/workspace-statuses'
import type { WorktreeDropCommitContext } from '../../components/sidebar/worktree-list/drag/drop-commit-context'
import type { DraggedWorktreeCopies } from '../../components/sidebar/worktree-list/drag/dragged-worktree-copies'
import { getDragGroupSectionKey } from '../../components/sidebar/worktree-list/drag/groups'
import type {
  WorktreePointerDrag,
  WorktreeSidebarLineageDropTarget
} from '../../components/sidebar/worktree-list/drag/row-state'
import { useWorktreeGroupFolderMembers } from './worktree-group-folder-members'
import { useWorktreeGroupsStore } from './worktree-groups-store'

export const WORKTREE_GROUP_DROP_ATTR = 'data-narwhal-group-drop'

// The folder row's key, `<section>:narwhal-group:<group>`; it travels as the drag's nesting target.
const KEY_SEPARATOR = ':narwhal-group:'

function parseFolderKey(key: string | null): { sectionKey: string; groupId: string } | null {
  const at = key?.lastIndexOf(KEY_SEPARATOR) ?? -1
  return key && at >= 0
    ? { sectionKey: key.slice(0, at), groupId: key.slice(at + KEY_SEPARATOR.length) }
    : null
}

function folderKeyAt(container: HTMLElement, x: number, y: number): string | null {
  const element = document.elementFromPoint(x, y)
  if (!element || !container.contains(element)) {
    return null
  }
  const header = element.closest(`[${WORKTREE_GROUP_DROP_ATTR}]`)
  if (header) {
    return header.getAttribute(WORKTREE_GROUP_DROP_ATTR)
  }
  // A pinned copy shares its id with the member inside the folder, but sits outside it.
  if (element.closest('[data-workspace-pin-drop-target]')) {
    return null
  }
  const identity = element
    .closest('[data-worktree-host-identity]')
    ?.getAttribute('data-worktree-host-identity')
  return identity ? positionKey(getWorktreeIdFromHostIdentity(identity)) : null
}

function positionKey(worktreeId: string): string | null {
  return useWorktreeGroupFolderMembers.getState().positions.get(worktreeId)?.key ?? null
}

/** The group folder under the pointer, unless every dragged card is already inside it. */
export function worktreeGroupDropTarget(
  container: HTMLElement,
  x: number,
  y: number,
  pickedCopies: DraggedWorktreeCopies
): WorktreeSidebarLineageDropTarget | null {
  const key = folderKeyAt(container, x, y)
  return key && !pickedCopies.every(({ id }) => positionKey(id) === key)
    ? { status: null, isPinDrop: false, lineageParentIdentity: key }
    : null
}

/** Files the dragged cards under the folder's group, and under its status so they show inside it. */
export function commitWorktreeGroupDrop(
  ctx: Pick<WorktreeDropCommitContext, 'workspaceStatuses' | 'onMoveWorktreesToStatus'>,
  drag: Pick<
    WorktreePointerDrag,
    'draggedIds' | 'reorderDraggedIds' | 'draggedCopies' | 'sourceGroupKey'
  >,
  target: WorktreeSidebarLineageDropTarget
): boolean {
  const folder = parseFolderKey(target.lineageParentIdentity)
  if (!folder) {
    return false
  }
  useWorktreeGroupsStore.getState().addToGroup(folder.groupId, drag.draggedIds)
  const status = getWorkspaceStatusFromGroupKey(folder.sectionKey, ctx.workspaceStatuses)
  if (status && getDragGroupSectionKey(drag.sourceGroupKey) !== folder.sectionKey) {
    ctx.onMoveWorktreesToStatus(drag.reorderDraggedIds, status, drag.draggedCopies)
  }
  return true
}
