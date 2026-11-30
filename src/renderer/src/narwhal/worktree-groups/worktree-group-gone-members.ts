import { selectWorktreesByRepo } from '@/store/workspaces/catalog/workspace-record-fields'
import { useWorktreeGroupsStore } from './worktree-groups-store'

type WorktreeCatalog = {
  worktreesByRepo?: Readonly<Record<string, readonly { id: string }[] | undefined>>
}

/**
 * Drops group memberships of worktrees the catalog no longer lists; a group left without members
 * goes with them. Callers pass only ids upstream just purged as removed, or no ids from the one
 * point where every repo's catalog is authoritative, so an unloaded host never reads as deleted.
 */
export function forgetGoneWorktreeGroupMembers(
  catalog: WorktreeCatalog,
  candidateIds?: Iterable<string>
): void {
  const worktreesByRepo = selectWorktreesByRepo(catalog)
  // No catalog proves nothing removed; reading it as empty would drop every membership.
  if (!worktreesByRepo) {
    return
  }
  const { membership, removeFromGroup } = useWorktreeGroupsStore.getState()
  const live = new Set<string>()
  for (const worktrees of Object.values(worktreesByRepo)) {
    worktrees?.forEach((worktree) => live.add(worktree.id))
  }
  const gone = [...(candidateIds ?? Object.keys(membership))].filter(
    (id) => membership[id] !== undefined && !live.has(id)
  )
  if (gone.length > 0) {
    removeFromGroup(gone)
  }
}
