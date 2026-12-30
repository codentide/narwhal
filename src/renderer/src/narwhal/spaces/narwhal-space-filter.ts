import { matchedMemberId, type SpaceRepo } from './narwhal-space-members'

/** `icon` is an id from narwhal-space-icons; without one the space shows its initial. */
export type NarwhalSpace = { id: string; name: string; projectIds: string[]; icon?: string }

export type NarwhalSpaceSelection =
  | { kind: 'all' }
  | { kind: 'space'; id: string }
  | { kind: 'custom' }

/** Filter ids a space maps to: every loaded repo of its projects, in space order. `[]` (all projects) for no space. */
export function presetFilterFor(space: NarwhalSpace | null, repos: readonly SpaceRepo[]): string[] {
  if (!space) {
    return []
  }
  const order = new Map(space.projectIds.map((id, index) => [id, index]))
  const ranked: { repoId: string; rank: number }[] = []
  for (const repo of repos) {
    // Projects with no loaded repo are skipped here, never deleted from the space, so a reconnecting host restores them.
    const member = matchedMemberId(space.projectIds, repo)
    if (member !== undefined) {
      ranked.push({ repoId: repo.id, rank: order.get(member)! })
    }
  }
  return ranked.sort((a, b) => a.rank - b.rank).map((entry) => entry.repoId)
}

function sameIdSet(a: readonly string[], b: readonly string[]): boolean {
  const left = new Set(a)
  const right = new Set(b)
  return left.size === right.size && [...left].every((id) => right.has(id))
}

/** `custom` when the live project filter no longer matches what activating the space would set. */
export function resolveSpaceSelection(
  activeSpaceId: string | null,
  spaces: Readonly<Record<string, NarwhalSpace>>,
  filterRepoIds: readonly string[],
  repos: readonly SpaceRepo[]
): NarwhalSpaceSelection {
  const active = activeSpaceId ? (spaces[activeSpaceId] ?? null) : null
  if (!sameIdSet(filterRepoIds, presetFilterFor(active, repos))) {
    return { kind: 'custom' }
  }
  return active ? { kind: 'space', id: active.id } : { kind: 'all' }
}
