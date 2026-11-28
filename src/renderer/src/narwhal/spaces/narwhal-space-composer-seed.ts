import type { Repo } from '../../../../shared/repository/repo-types'
import { useNarwhalSpacesStore } from './narwhal-spaces-store'

/** Keeps the upstream seed when it is inside the active space; otherwise the first eligible repo of that space. */
export function preferSeedInActiveSpace(
  seedRepoId: string | null,
  eligibleRepos: readonly Pick<Repo, 'id'>[]
): string | null {
  const { spaces, activeSpaceId } = useNarwhalSpacesStore.getState()
  const space = activeSpaceId ? spaces[activeSpaceId] : undefined
  if (!space || (seedRepoId && space.repoIds.includes(seedRepoId))) {
    return seedRepoId
  }
  const eligible = new Set(eligibleRepos.map((repo) => repo.id))
  return space.repoIds.find((id) => eligible.has(id)) ?? seedRepoId
}
