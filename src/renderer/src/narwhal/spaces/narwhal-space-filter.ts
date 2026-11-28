export type NarwhalSpace = { id: string; name: string; repoIds: string[] }

export type NarwhalSpaceSelection =
  | { kind: 'all' }
  | { kind: 'space'; id: string }
  | { kind: 'custom' }

/** Filter ids a space maps to: its repos that still exist, in space order. `[]` (all projects) for no space. */
export function presetFilterFor(
  space: NarwhalSpace | null,
  validRepoIds: ReadonlySet<string>
): string[] {
  if (!space) {
    return []
  }
  // Unknown ids are skipped here, never deleted from the space, so a reconnecting host restores them.
  return space.repoIds.filter((id) => validRepoIds.has(id))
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
  validRepoIds: ReadonlySet<string>
): NarwhalSpaceSelection {
  const active = activeSpaceId ? (spaces[activeSpaceId] ?? null) : null
  if (!sameIdSet(filterRepoIds, presetFilterFor(active, validRepoIds))) {
    return { kind: 'custom' }
  }
  return active ? { kind: 'space', id: active.id } : { kind: 'all' }
}
