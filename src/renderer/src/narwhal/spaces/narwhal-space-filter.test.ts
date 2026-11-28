import { beforeEach, describe, expect, it } from 'vitest'
import { useAppStore } from '@/store/index'
import type { Repo } from '../../../../shared/repository/repo-types'
import { presetFilterFor, resolveSpaceSelection } from './narwhal-space-filter'
import { useNarwhalSpacesStore } from './narwhal-spaces-store'

function setCatalog(ids: string[]): void {
  const repos: Repo[] = ids.map((id) => ({
    id,
    path: `/repos/${id}`,
    displayName: id,
    badgeColor: 'blue',
    addedAt: 0
  }))
  useAppStore.setState({ repos })
}

beforeEach(() => {
  useNarwhalSpacesStore.setState({ spaces: {}, order: [], activeSpaceId: null })
  useAppStore.setState({ filterRepoIds: [] })
  setCatalog(['a', 'b', 'c'])
})

describe('narwhal spaces', () => {
  it('(a) activating a space replaces the filter with its preset, and All clears it', () => {
    const store = useNarwhalSpacesStore.getState()
    const id = store.createSpace('Work', ['c', 'a', 'gone'])
    useAppStore.getState().setFilterRepoIds(['b'])
    useNarwhalSpacesStore.getState().activateSpace(id)
    expect(useAppStore.getState().filterRepoIds).toEqual(['c', 'a'])
    useNarwhalSpacesStore.getState().activateSpace(null)
    expect(useAppStore.getState().filterRepoIds).toEqual([])
  })

  it('(b) a manual filter change resolves to custom and nothing writes the filter back', () => {
    const store = useNarwhalSpacesStore.getState()
    const id = store.createSpace('Work', ['a', 'b'])
    useNarwhalSpacesStore.getState().activateSpace(id)
    const valid = new Set(['a', 'b', 'c'])
    const select = () =>
      resolveSpaceSelection(
        useNarwhalSpacesStore.getState().activeSpaceId,
        useNarwhalSpacesStore.getState().spaces,
        useAppStore.getState().filterRepoIds,
        valid
      )
    expect(select()).toEqual({ kind: 'space', id })
    useAppStore.getState().setFilterRepoIds(['a'])
    expect(select()).toEqual({ kind: 'custom' })
    expect(useAppStore.getState().filterRepoIds).toEqual(['a'])
    expect(useNarwhalSpacesStore.getState().activeSpaceId).toBe(id)
  })

  it('(c) a missing repo stays in the space, is skipped in the preset, and returns when valid again', () => {
    const id = useNarwhalSpacesStore.getState().createSpace('Work', ['a', 'remote'])
    const space = () => useNarwhalSpacesStore.getState().spaces[id]
    expect(presetFilterFor(space(), new Set(['a']))).toEqual(['a'])
    expect(space().repoIds).toEqual(['a', 'remote'])
    expect(presetFilterFor(space(), new Set(['a', 'remote']))).toEqual(['a', 'remote'])
  })

  it('editing the active space updates an untouched filter and leaves a custom one alone', () => {
    const id = useNarwhalSpacesStore.getState().createSpace('Work', ['a'])
    useNarwhalSpacesStore.getState().activateSpace(id)
    useNarwhalSpacesStore.getState().assignRepoToSpace('b', id)
    expect(useAppStore.getState().filterRepoIds).toEqual(['a', 'b'])
    useAppStore.getState().setFilterRepoIds(['c'])
    useNarwhalSpacesStore.getState().assignRepoToSpace('a', null)
    expect(useAppStore.getState().filterRepoIds).toEqual(['c'])
  })
})
