import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { useWorktreeGroupsStore } from './worktree-groups-store'
import { forgetGoneWorktreeGroupMembers } from './worktree-group-gone-members'

const catalog = (...ids: string[]) => ({ worktreesByRepo: { repo: ids.map((id) => ({ id })) } })

describe('worktree group members of removed worktrees', () => {
  beforeEach(() => {
    useWorktreeGroupsStore.setState({
      groups: {},
      membership: {},
      collapsed: {},
      emptiedGroupIds: []
    })
  })

  afterEach(() => {
    vi.unstubAllGlobals()
  })

  it('drops only unlisted candidates, and keeps the group they leave empty until answered', () => {
    const store = useWorktreeGroupsStore.getState()
    const solo = store.createGroup('Solo', ['gone'])
    const shared = store.createGroup('Shared', ['live', 'gone-too'])

    // A listed id passed as a candidate (a host twin purge) keeps its group.
    forgetGoneWorktreeGroupMembers(catalog('live'), ['gone', 'live'])
    let state = useWorktreeGroupsStore.getState()
    expect(state.membership).toEqual({ live: shared, 'gone-too': shared })
    expect(state.emptiedGroupIds).toEqual([solo])

    // With no candidates, every unlisted member goes; listed ones stay.
    forgetGoneWorktreeGroupMembers(catalog('live'))
    state = useWorktreeGroupsStore.getState()
    expect(state.membership).toEqual({ live: shared })

    // A kept empty group survives later changes to other groups; only deleting it removes it.
    store.keepEmptiedGroup(solo)
    store.removeFromGroup(['live'])
    state = useWorktreeGroupsStore.getState()
    expect(Object.keys(state.groups)).toEqual([solo])
    expect(state.emptiedGroupIds).toEqual([])
    store.deleteGroup(solo)
    expect(useWorktreeGroupsStore.getState().groups).toEqual({})
  })

  it('keeps unlisted members whose owner did not answer the sweep', () => {
    const store = useWorktreeGroupsStore.getState()
    const group = store.createGroup('Hosts', ['local::gone', 'remote::unloaded'])

    forgetGoneWorktreeGroupMembers(catalog(), undefined, (id) => id.startsWith('local::'))
    const state = useWorktreeGroupsStore.getState()
    expect(state.membership).toEqual({ 'remote::unloaded': group })
  })

  it('never forgets members from a popped-out window, which lists only its own workspaces', () => {
    const group = useWorktreeGroupsStore.getState().createGroup('Main', ['shown', 'elsewhere'])
    vi.stubGlobal('window', { api: { ownership: { windowKind: 'tab', windowKey: 'tab-1' } } })

    forgetGoneWorktreeGroupMembers(catalog('shown'))
    const { membership } = useWorktreeGroupsStore.getState()
    expect(membership).toEqual({ shown: group, elsewhere: group })
  })
})
