import { useNarwhalSpacesStore } from './narwhal-spaces-store'
import { spaceHasRepo, type SpaceRepo } from './narwhal-space-members'

/** Keeps the upstream seed when it is inside the active space; otherwise the first eligible repo of that space. */
export function preferSeedInActiveSpace(
  seedRepoId: string | null,
  eligibleRepos: readonly SpaceRepo[]
): string | null {
  const { spaces, activeSpaceId } = useNarwhalSpacesStore.getState()
  const space = activeSpaceId ? spaces[activeSpaceId] : undefined
  if (!space) {
    return seedRepoId
  }
  const inSpace = eligibleRepos.filter((repo) => spaceHasRepo(space.projectIds, repo))
  if (seedRepoId && inSpace.some((repo) => repo.id === seedRepoId)) {
    return seedRepoId
  }
  for (const memberId of space.projectIds) {
    const match = inSpace.find((repo) => spaceHasRepo([memberId], repo))
    if (match) {
      return match.id
    }
  }
  return seedRepoId
}
