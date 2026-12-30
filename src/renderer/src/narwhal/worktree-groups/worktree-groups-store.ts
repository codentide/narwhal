import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { syncPersistedStoreAcrossWindows } from '../window-sync/persisted-store-window-sync'
import { createNonSecureContextUuid as createBrowserUuid } from '#shared/identifiers/non-secure-context-uuid'

/** `color` is a workspace-status color id, `icon` an id from worktree-group-icons; older groups lack them. */
export type WorktreeGroup = { id: string; name: string; color?: string; icon?: string }

// Vivid status colors only, so a new group never looks like a neutral or "done" lane.
export const WORKTREE_GROUP_COLOR_ROTATION = ['blue', 'violet', 'emerald', 'amber', 'rose', 'sky']

/** What the sidebar row builder reads; kept separate from actions so rows rebuild only on data changes. */
export type WorktreeGroupsView = {
  groups: Readonly<Record<string, WorktreeGroup>>
  /** worktree id → group id */
  membership: Readonly<Record<string, string>>
  /** group ids collapsed in every section they appear in */
  collapsed: Readonly<Record<string, true>>
}

export type WorktreeGroupNameRequest =
  | { mode: 'create'; worktreeIds: readonly string[] }
  | { mode: 'rename'; groupId: string }

type WorktreeGroupsState = WorktreeGroupsView & {
  /** Off: members stay loose in their section and carry the group's badge. */
  foldersHidden: boolean
  setFoldersHidden: (hidden: boolean) => void
  setAllCollapsed: (collapsed: boolean) => void
  /** Pending name prompt; not persisted. */
  nameRequest: WorktreeGroupNameRequest | null
  requestName: (request: WorktreeGroupNameRequest | null) => void
  createGroup: (name: string, worktreeIds: readonly string[]) => string
  addToGroup: (groupId: string, worktreeIds: readonly string[]) => void
  removeFromGroup: (worktreeIds: readonly string[]) => void
  /** Deletes the group only; its worktrees stay, ungrouped. */
  deleteGroup: (groupId: string) => void
  /** Groups whose last worktree was deleted, waiting for keep or delete; not persisted. */
  emptiedGroupIds: readonly string[]
  /** Drops deleted worktrees; unlike removeFromGroup, a group left empty stays and is asked about. */
  forgetDeletedMembers: (worktreeIds: readonly string[]) => void
  keepEmptiedGroup: (groupId: string) => void
  renameGroup: (groupId: string, name: string) => void
  setGroupColor: (groupId: string, color: string) => void
  setGroupIcon: (groupId: string, icon: string) => void
  toggleCollapsed: (groupId: string) => void
}

function withoutGroups(
  view: WorktreeGroupsView,
  dropped: ReadonlySet<string>
): Pick<WorktreeGroupsView, 'groups' | 'collapsed'> {
  const keep = ([id]: [string, unknown]): boolean => !dropped.has(id)
  return {
    groups: Object.fromEntries(Object.entries(view.groups).filter(keep)),
    collapsed: Object.fromEntries(Object.entries(view.collapsed).filter(keep))
  }
}

/** Groups that had members in `before` and have none in `after`. */
function emptiedGroups(
  before: WorktreeGroupsView['membership'],
  after: WorktreeGroupsView['membership']
): Set<string> {
  const emptied = new Set(Object.values(before))
  Object.values(after).forEach((id) => emptied.delete(id))
  return emptied
}

// Moving a group's last worktree out drops the group. One already empty was kept on purpose.
function withMembership(
  state: WorktreeGroupsView,
  membership: WorktreeGroupsView['membership'],
  groups = state.groups
): WorktreeGroupsView {
  const dropped = emptiedGroups(state.membership, membership)
  return { membership, ...withoutGroups({ ...state, groups }, dropped) }
}

function withoutMembers(
  membership: WorktreeGroupsView['membership'],
  worktreeIds: readonly string[]
): Record<string, string> {
  const next = { ...membership }
  worktreeIds.forEach((id) => delete next[id])
  return next
}

export const useWorktreeGroupsStore = create<WorktreeGroupsState>()(
  persist(
    (set) => ({
      groups: {},
      membership: {},
      collapsed: {},
      foldersHidden: false,
      setFoldersHidden: (foldersHidden) => set({ foldersHidden }),
      setAllCollapsed: (collapsed) =>
        set((state) => ({
          collapsed: collapsed
            ? Object.fromEntries(Object.keys(state.groups).map((id) => [id, true as const]))
            : {}
        })),
      nameRequest: null,
      requestName: (nameRequest) => set({ nameRequest }),
      createGroup: (name, worktreeIds) => {
        const id = createBrowserUuid()
        set((state) => {
          const membership = { ...state.membership }
          for (const worktreeId of worktreeIds) {
            membership[worktreeId] = id
          }
          const color =
            WORKTREE_GROUP_COLOR_ROTATION[
              Object.keys(state.groups).length % WORKTREE_GROUP_COLOR_ROTATION.length
            ]
          const groups = {
            ...state.groups,
            [id]: { id, name: name.trim() || 'Untitled group', color }
          }
          return withMembership(state, membership, groups)
        })
        return id
      },
      addToGroup: (groupId, worktreeIds) =>
        set((state) => {
          if (!state.groups[groupId]) {
            return state
          }
          const membership = { ...state.membership }
          for (const worktreeId of worktreeIds) {
            membership[worktreeId] = groupId
          }
          return withMembership(state, membership)
        }),
      removeFromGroup: (worktreeIds) =>
        set((state) => withMembership(state, withoutMembers(state.membership, worktreeIds))),
      deleteGroup: (groupId) =>
        set((state) => ({
          membership: Object.fromEntries(
            Object.entries(state.membership).filter(([, id]) => id !== groupId)
          ),
          ...withoutGroups(state, new Set([groupId]))
        })),
      emptiedGroupIds: [],
      forgetDeletedMembers: (worktreeIds) =>
        set((state) => {
          const membership = withoutMembers(state.membership, worktreeIds)
          const emptied = emptiedGroups(state.membership, membership)
          return {
            membership,
            emptiedGroupIds: [...new Set([...state.emptiedGroupIds, ...emptied])]
          }
        }),
      keepEmptiedGroup: (groupId) =>
        set((state) => ({
          emptiedGroupIds: state.emptiedGroupIds.filter((id) => id !== groupId)
        })),
      renameGroup: (groupId, name) =>
        set((state) => {
          const group = state.groups[groupId]
          const trimmed = name.trim()
          return group && trimmed
            ? { groups: { ...state.groups, [groupId]: { ...group, name: trimmed } } }
            : state
        }),
      setGroupColor: (groupId, color) =>
        set((state) => {
          const group = state.groups[groupId]
          return group ? { groups: { ...state.groups, [groupId]: { ...group, color } } } : state
        }),
      setGroupIcon: (groupId, icon) =>
        set((state) => {
          const group = state.groups[groupId]
          return group ? { groups: { ...state.groups, [groupId]: { ...group, icon } } } : state
        }),
      toggleCollapsed: (groupId) =>
        set((state) => {
          const collapsed = { ...state.collapsed }
          if (collapsed[groupId]) {
            delete collapsed[groupId]
          } else {
            collapsed[groupId] = true
          }
          return { collapsed }
        })
    }),
    {
      name: 'narwhal:worktree-groups',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        groups: state.groups,
        membership: state.membership,
        collapsed: state.collapsed,
        foldersHidden: state.foldersHidden
      })
    }
  )
)

const NO_MEMBERSHIP: WorktreeGroupsView['membership'] = {}

/** What the row builder groups by; without members it leaves every worktree in its section. */
export function selectWorktreeGroupsRowView(state: WorktreeGroupsState): WorktreeGroupsView {
  return {
    groups: state.groups,
    membership: state.foldersHidden ? NO_MEMBERSHIP : state.membership,
    collapsed: state.collapsed
  }
}

syncPersistedStoreAcrossWindows(useWorktreeGroupsStore)
