import { getProjectIdentityKey } from '../../../../shared/project/host-setup/project-host-setup-projection'
import type { Repo } from '../../../../shared/repository/repo-types'

/** What a space needs from a repo: its id and the fields its project identity derives from. */
export type SpaceRepo = Pick<Repo, 'id' | 'upstream' | 'repoIcon' | 'gitRemoteIdentity'>

/** Spaces hold projects, so every host's location of a project (one repo id each) joins together. */
export function spaceMemberKey(repo: SpaceRepo): string {
  return getProjectIdentityKey(repo)
}

/** Spaces saved before project keys hold raw repo ids; those still match their own repo. */
export function spaceHasRepo(memberIds: readonly string[], repo: SpaceRepo): boolean {
  return memberIds.includes(spaceMemberKey(repo)) || memberIds.includes(repo.id)
}

/** The member a repo matches in a space, as stored (a project key or a legacy repo id). */
export function matchedMemberId(memberIds: readonly string[], repo: SpaceRepo): string | undefined {
  const key = spaceMemberKey(repo)
  return memberIds.includes(key) ? key : memberIds.includes(repo.id) ? repo.id : undefined
}

/** One repo per project, first seen wins, so a project on several hosts lists once. */
export function oneRepoPerProject<R extends SpaceRepo>(repos: readonly R[]): R[] {
  const seen = new Set<string>()
  return repos.filter((repo) => {
    const key = spaceMemberKey(repo)
    if (seen.has(key)) {
      return false
    }
    seen.add(key)
    return true
  })
}

/** Legacy repo ids rewritten to their project key once that repo is known; unknown ids stay for a reconnecting host. */
export function normalizeMemberIds(
  memberIds: readonly string[],
  repos: readonly SpaceRepo[]
): string[] {
  const keyByRepoId = new Map(repos.map((repo) => [repo.id, spaceMemberKey(repo)]))
  return [...new Set(memberIds.map((id) => keyByRepoId.get(id) ?? id))]
}
