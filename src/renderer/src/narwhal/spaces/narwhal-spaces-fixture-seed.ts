import { useAppStore } from '@/store/index'
import type { Repo } from '../../../../shared/repository/repo-types'
import { useNarwhalSpacesStore } from './narwhal-spaces-store'

const PROJECTS = ['narwhal', 'ax-backend', 'ax-app', 'zitta', 'kamae']

function repo(name: string, index: number): Repo {
  return {
    id: `r${index}`,
    path: `/repos/${name}`,
    displayName: name,
    badgeColor: ['#22c55e', '#3b82f6', '#eab308', '#f97316', '#a855f7'][index],
    addedAt: 0,
    gitRemoteIdentity: {
      canonicalKey: `example.com/team/${name}`,
      remoteName: 'origin',
      remoteUrl: `git@example.com:team/${name}.git`
    }
  }
}

/** Seeds the repo catalog and spaces for the Spaces fixtures; returns the created space ids. */
export function seedSpacesFixture(spaceNames: string[]): string[] {
  useAppStore.setState({ repos: PROJECTS.map(repo), filterRepoIds: [] })
  useNarwhalSpacesStore.setState({ spaces: {}, order: [], activeSpaceId: null })
  const store = useNarwhalSpacesStore.getState()
  const ids = spaceNames.map((name, index) =>
    store.createSpace(
      name,
      index === 0
        ? ['narwhal', 'zitta'].map(key)
        : index === 1
          ? [key('ax-backend'), key('ax-app')]
          : []
    )
  )
  store.activateSpace(ids[0])
  return ids
}

function key(project: string): string {
  return `git:example.com/team/${project}`
}
