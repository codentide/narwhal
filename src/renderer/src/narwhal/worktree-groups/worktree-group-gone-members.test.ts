import { beforeEach, describe, expect, it } from 'vitest'
import { useWorktreeGroupsStore } from './worktree-groups-store'
import { forgetGoneWorktreeGroupMembers } from './worktree-group-gone-members'

const catalog = (...ids: string[]) => ({ worktreesByRepo: { repo: ids.map((id) => ({ id })) } })

describe('worktree group members of removed worktrees', () => {
  beforeEach(() => {
    useWorktreeGroupsStore.setState({ groups: {}, membership: {}, collapsed: {} })
  })

  it('drops only unlisted candidates, and the group they leave empty', () => {
    const store = useWorktreeGroupsStore.getState()
    const solo = store.createGroup('Solo', ['gone'])
    const shared = store.createGroup('Shared', ['live', 'gone-too'])

    // A listed id passed as a candidate (a host twin purge) keeps its group.
    forgetGoneWorktreeGroupMembers(catalog('live'), ['gone', 'live'])
    let state = useWorktreeGroupsStore.getState()
    expect(state.membership).toEqual({ live: shared, 'gone-too': shared })
    expect(state.groups[solo]).toBeUndefined()

    // With no candidates, every unlisted member goes; listed ones stay.
    forgetGoneWorktreeGroupMembers(catalog('live'))
    state = useWorktreeGroupsStore.getState()
    expect(state.membership).toEqual({ live: shared })
    expect(Object.keys(state.groups)).toEqual([shared])
  })

  it('keeps unlisted members whose owner did not answer the sweep', () => {
    const store = useWorktreeGroupsStore.getState()
    const group = store.createGroup('Hosts', ['local::gone', 'remote::unloaded'])

    forgetGoneWorktreeGroupMembers(catalog(), undefined, (id) => id.startsWith('local::'))
    const state = useWorktreeGroupsStore.getState()
    expect(state.membership).toEqual({ 'remote::unloaded': group })
  })
})
