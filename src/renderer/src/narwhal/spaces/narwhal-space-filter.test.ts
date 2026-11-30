import { beforeEach, describe, expect, it } from 'vitest'
import { useAppStore } from '@/store/index'
import type { Repo } from '../../../../shared/repository/repo-types'
import { presetFilterFor, resolveSpaceSelection } from './narwhal-space-filter'
import { migratePersistedSpaces, useNarwhalSpacesStore } from './narwhal-spaces-store'

// `project` gives the repo a git remote, so repos sharing it are one project on several hosts.
function repo(id: string, project = id): Repo {
  return {
    id,
    path: `/repos/${id}`,
    displayName: id,
    badgeColor: 'blue',
    addedAt: 0,
    gitRemoteIdentity: {
      canonicalKey: `example.com/team/${project}`,
      remoteName: 'origin',
      remoteUrl: `git@example.com:team/${project}.git`
    }
  }
}

const key = (project: string): string => `git:example.com/team/${project}`

function setCatalog(repos: Repo[]): void {
  useAppStore.setState({ repos })
}

beforeEach(() => {
  useNarwhalSpacesStore.setState({ spaces: {}, order: [], activeSpaceId: null })
  useAppStore.setState({ filterRepoIds: [] })
  setCatalog([repo('a'), repo('b'), repo('c')])
})

describe('narwhal spaces', () => {
  it('(a) activating a space replaces the filter with its preset, and All clears it', () => {
    const id = useNarwhalSpacesStore.getState().createSpace('Work', [key('c'), key('a'), 'gone'])
    useAppStore.getState().setFilterRepoIds(['b'])
    useNarwhalSpacesStore.getState().activateSpace(id)
    expect(useAppStore.getState().filterRepoIds).toEqual(['c', 'a'])
    useNarwhalSpacesStore.getState().activateSpace(null)
    expect(useAppStore.getState().filterRepoIds).toEqual([])
  })

  it('(b) a manual filter change resolves to custom and nothing writes the filter back', () => {
    const id = useNarwhalSpacesStore.getState().createSpace('Work', [key('a'), key('b')])
    useNarwhalSpacesStore.getState().activateSpace(id)
    const select = () =>
      resolveSpaceSelection(
        useNarwhalSpacesStore.getState().activeSpaceId,
        useNarwhalSpacesStore.getState().spaces,
        useAppStore.getState().filterRepoIds,
        useAppStore.getState().repos
      )
    expect(select()).toEqual({ kind: 'space', id })
    useAppStore.getState().setFilterRepoIds(['a'])
    expect(select()).toEqual({ kind: 'custom' })
    expect(useAppStore.getState().filterRepoIds).toEqual(['a'])
    expect(useNarwhalSpacesStore.getState().activeSpaceId).toBe(id)
  })

  it('(c) a project with no loaded repo stays in the space and returns when its host does', () => {
    const id = useNarwhalSpacesStore.getState().createSpace('Work', [key('a'), key('remote')])
    const space = () => useNarwhalSpacesStore.getState().spaces[id]
    expect(presetFilterFor(space(), [repo('a')])).toEqual(['a'])
    expect(space().projectIds).toEqual([key('a'), key('remote')])
    expect(presetFilterFor(space(), [repo('a'), repo('remote')])).toEqual(['a', 'remote'])
  })

  it('a project on several hosts brings every location, also when a host connects late', () => {
    const id = useNarwhalSpacesStore.getState().createSpace('Work', [key('admin')])
    setCatalog([repo('a'), repo('admin-mac', 'admin')])
    useNarwhalSpacesStore.getState().activateSpace(id)
    expect(useAppStore.getState().filterRepoIds).toEqual(['admin-mac'])
    setCatalog([repo('a'), repo('admin-mac', 'admin'), repo('admin-server', 'admin')])
    expect(useAppStore.getState().filterRepoIds).toEqual(['admin-mac', 'admin-server'])
  })

  it('legacy repo ids still match, then become project keys once the repo loads', () => {
    useNarwhalSpacesStore.setState({
      spaces: { s: { id: 's', name: 'Old', projectIds: ['admin-mac', 'offline'] } },
      order: ['s']
    })
    const space = () => useNarwhalSpacesStore.getState().spaces.s
    const catalog = [repo('admin-mac', 'admin'), repo('admin-server', 'admin')]
    expect(presetFilterFor(space(), catalog)).toEqual(['admin-mac'])
    setCatalog(catalog)
    expect(space().projectIds).toEqual([key('admin'), 'offline'])
    expect(presetFilterFor(space(), catalog)).toEqual(['admin-mac', 'admin-server'])
  })

  it('v1 persisted spaces keep their members, order and active space', () => {
    const v1 = {
      spaces: { s: { id: 's', name: 'Work', repoIds: ['a', 'b'] } },
      order: ['s', 'deleted'],
      activeSpaceId: 's'
    }
    expect(migratePersistedSpaces(v1, 1)).toEqual({
      spaces: { s: { id: 's', name: 'Work', projectIds: ['a', 'b'] } },
      order: ['s'],
      activeSpaceId: 's'
    })
  })

  it('editing the active space updates an untouched filter and leaves a custom one alone', () => {
    const id = useNarwhalSpacesStore.getState().createSpace('Work', [key('a')])
    useNarwhalSpacesStore.getState().activateSpace(id)
    useNarwhalSpacesStore.getState().assignProjectToSpace(key('b'), id)
    expect(useAppStore.getState().filterRepoIds).toEqual(['a', 'b'])
    useAppStore.getState().setFilterRepoIds(['c'])
    useNarwhalSpacesStore.getState().assignProjectToSpace(key('a'), null)
    expect(useAppStore.getState().filterRepoIds).toEqual(['c'])
  })
})
