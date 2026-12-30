import { isMainWindow } from '@/lib/workspace/ownership/window-ownership-identity'
import { selectWorktreesByRepo } from '@/store/workspaces/catalog/workspace-record-fields'
import { useWorktreeGroupsStore } from './worktree-groups-store'

type WorktreeCatalog = {
  worktreesByRepo?: Readonly<Record<string, readonly { id: string }[] | undefined>>
}

/**
 * Drops group memberships of worktrees the catalog no longer lists; a group left without members
 * stays, and the sidebar asks whether to delete it. Callers pass only ids upstream just purged as removed, or no ids from the one
 * point where every repo's catalog is authoritative. `isOwnerListed` limits that full sweep to
 * members whose owner answered, so an unloaded host or remote runtime never reads as deleted.
 */
export function forgetGoneWorktreeGroupMembers(
  catalog: WorktreeCatalog,
  candidateIds?: Iterable<string>,
  isOwnerListed?: (worktreeId: string) => boolean
): void {
  // A popped-out window lists only its own workspaces; the rest would read as deleted.
  if (!isMainWindow()) {
    return
  }
  const worktreesByRepo = selectWorktreesByRepo(catalog)
  // No catalog proves nothing removed; reading it as empty would drop every membership.
  if (!worktreesByRepo) {
    return
  }
  const { membership, forgetDeletedMembers } = useWorktreeGroupsStore.getState()
  const live = new Set<string>()
  for (const worktrees of Object.values(worktreesByRepo)) {
    worktrees?.forEach((worktree) => live.add(worktree.id))
  }
  const gone = [...(candidateIds ?? Object.keys(membership))].filter(
    (id) => membership[id] !== undefined && !live.has(id) && (isOwnerListed?.(id) ?? true)
  )
  if (gone.length > 0) {
    forgetDeletedMembers(gone)
  }
}
