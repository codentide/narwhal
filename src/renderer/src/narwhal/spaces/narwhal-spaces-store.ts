import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { createNonSecureContextUuid as createBrowserUuid } from '#shared/identifiers/non-secure-context-uuid'
import { isMainWindow } from '@/lib/workspace/ownership/window-ownership-identity'
import { useAppStore } from '@/store/index'
import { subscribeAppStoreKeys } from '@/store/use-app-store-keys'
import { syncPersistedStoreAcrossWindows } from '../window-sync/persisted-store-window-sync'
import { presetFilterFor, resolveSpaceSelection, type NarwhalSpace } from './narwhal-space-filter'
import { normalizeMemberIds, spaceMemberKey } from './narwhal-space-members'

/** What selectors read; kept separate from actions so consumers rerender only on data changes. */
export type NarwhalSpacesView = {
  spaces: Readonly<Record<string, NarwhalSpace>>
  order: readonly string[]
  /** null = "All" */
  activeSpaceId: string | null
}

type NarwhalSpacesState = NarwhalSpacesView & {
  createSpace: (name: string, projectIds?: readonly string[]) => string
  renameSpace: (id: string, name: string) => void
  /** undefined goes back to the initial. */
  setSpaceIcon: (id: string, icon: string | undefined) => void
  /** Deleting the active space falls back to "All" and clears the project filter. */
  deleteSpace: (id: string) => void
  /** A project belongs to at most one space: assigning removes it from the others; null only unassigns. */
  assignProjectToSpace: (projectId: string, spaceId: string | null) => void
  /** The only writer of the project filter: replaces it with the space's preset. */
  activateSpace: (id: string | null) => void
  /** All -> each space in order -> All. */
  cycleSpace: () => void
}

type SpacesSnapshot = Pick<NarwhalSpacesView, 'spaces' | 'activeSpaceId'>

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null
}

function stringList(value: unknown): string[] {
  return Array.isArray(value)
    ? value.filter((item): item is string => typeof item === 'string')
    : []
}

/** v1 stored repo ids; they stay as members (still matching their repo) until the repo loads and normalizes them. */
export function migratePersistedSpaces(persisted: unknown, version: number): NarwhalSpacesView {
  const state = isRecord(persisted) ? persisted : {}
  const spaces: Record<string, NarwhalSpace> = {}
  for (const [id, raw] of Object.entries(isRecord(state.spaces) ? state.spaces : {})) {
    if (isRecord(raw) && typeof raw.name === 'string') {
      const members = version < 2 ? raw.repoIds : raw.projectIds
      spaces[id] = { id, name: raw.name, projectIds: stringList(members) }
      if (typeof raw.icon === 'string') {
        spaces[id].icon = raw.icon
      }
    }
  }
  const activeSpaceId = typeof state.activeSpaceId === 'string' ? state.activeSpaceId : null
  return {
    spaces,
    order: stringList(state.order).filter((id) => id in spaces),
    activeSpaceId: activeSpaceId && activeSpaceId in spaces ? activeSpaceId : null
  }
}

/** Membership edits follow through to the filter only while it still shows the active space untouched. */
function syncFilterAfterMembershipEdit(before: SpacesSnapshot, after: SpacesSnapshot): void {
  if (!before.activeSpaceId) {
    return
  }
  const app = useAppStore.getState()
  const selection = resolveSpaceSelection(
    before.activeSpaceId,
    before.spaces,
    app.filterRepoIds,
    app.repos
  )
  if (selection.kind === 'space') {
    app.setFilterRepoIds(presetFilterFor(after.spaces[before.activeSpaceId] ?? null, app.repos))
  }
}

export const useNarwhalSpacesStore = create<NarwhalSpacesState>()(
  persist(
    (set, get) => ({
      spaces: {},
      order: [],
      activeSpaceId: null,
      createSpace: (name, projectIds = []) => {
        const id = createBrowserUuid()
        set((state) => ({
          spaces: {
            ...state.spaces,
            [id]: {
              id,
              name: name.trim() || 'Untitled space',
              projectIds: [...new Set(projectIds)]
            }
          },
          order: [...state.order, id]
        }))
        return id
      },
      renameSpace: (id, name) =>
        set((state) => {
          const space = state.spaces[id]
          const trimmed = name.trim()
          return space && trimmed
            ? { spaces: { ...state.spaces, [id]: { ...space, name: trimmed } } }
            : state
        }),
      setSpaceIcon: (id, icon) =>
        set((state) => {
          const space = state.spaces[id]
          return space && space.icon !== icon
            ? { spaces: { ...state.spaces, [id]: { ...space, icon } } }
            : state
        }),
      deleteSpace: (id) => {
        const wasActive = get().activeSpaceId === id
        set((state) => {
          const spaces = { ...state.spaces }
          delete spaces[id]
          return {
            spaces,
            order: state.order.filter((spaceId) => spaceId !== id),
            activeSpaceId: wasActive ? null : state.activeSpaceId
          }
        })
        if (wasActive) {
          useAppStore.getState().setFilterRepoIds([])
        }
      },
      assignProjectToSpace: (projectId, spaceId) => {
        const before = get()
        // Legacy repo ids of this project go too, or the project would stay in its old space.
        const legacyIds = new Set(
          useAppStore
            .getState()
            .repos.filter((repo) => spaceMemberKey(repo) === projectId)
            .map((repo) => repo.id)
        )
        legacyIds.add(projectId)
        set((state) => {
          const spaces: Record<string, NarwhalSpace> = {}
          for (const [id, space] of Object.entries(state.spaces)) {
            const without = space.projectIds.filter((existing) => !legacyIds.has(existing))
            spaces[id] = {
              ...space,
              projectIds: id === spaceId ? [...without, projectId] : without
            }
          }
          return { spaces }
        })
        syncFilterAfterMembershipEdit(before, get())
      },
      activateSpace: (id) => {
        const space = id ? (get().spaces[id] ?? null) : null
        if (id && !space) {
          return
        }
        set({ activeSpaceId: id })
        useAppStore
          .getState()
          .setFilterRepoIds(presetFilterFor(space, useAppStore.getState().repos))
      },
      cycleSpace: () => {
        const { order, activeSpaceId, activateSpace } = get()
        const index = activeSpaceId ? order.indexOf(activeSpaceId) : -1
        activateSpace(index + 1 < order.length ? order[index + 1] : null)
      }
    }),
    {
      name: 'narwhal:spaces',
      version: 2,
      storage: createJSONStorage(() => localStorage),
      migrate: migratePersistedSpaces,
      partialize: (state) => ({
        spaces: state.spaces,
        order: state.order,
        activeSpaceId: state.activeSpaceId
      })
    }
  )
)

syncPersistedStoreAcrossWindows(useNarwhalSpacesStore)

/** A project the user just added joins the active space, if any; runs before upstream reveals it in the filter. */
export function assignAddedRepoToActiveSpace(repoId: string): void {
  const { activeSpaceId, assignProjectToSpace } = useNarwhalSpacesStore.getState()
  const repo = useAppStore.getState().repos.find((entry) => entry.id === repoId)
  if (activeSpaceId && repo) {
    assignProjectToSpace(spaceMemberKey(repo), activeSpaceId)
  }
}

/**
 * Repos arrive per host after startup. A filter that showed the active space untouched keeps
 * showing it (a host that connects late adds its locations), and legacy repo ids become project keys.
 */
let lastSeen = useAppStore.getState()
subscribeAppStoreKeys(['repos', 'filterRepoIds'], () => {
  const state = useAppStore.getState()
  const previous = lastSeen
  lastSeen = state
  // Other windows show their own scope, so only the main one follows the active space.
  if (state.repos === previous.repos || !isMainWindow()) {
    return
  }
  const spacesState = useNarwhalSpacesStore.getState()
  const normalized: Record<string, NarwhalSpace> = {}
  let changed = false
  for (const [id, space] of Object.entries(spacesState.spaces)) {
    const projectIds = normalizeMemberIds(space.projectIds, state.repos)
    const spaceChanged =
      projectIds.length !== space.projectIds.length ||
      projectIds.some((memberId, index) => memberId !== space.projectIds[index])
    normalized[id] = spaceChanged ? { ...space, projectIds } : space
    changed ||= spaceChanged
  }
  if (changed) {
    useNarwhalSpacesStore.setState({ spaces: normalized })
  }
  const { activeSpaceId } = spacesState
  if (!activeSpaceId) {
    return
  }
  const selection = resolveSpaceSelection(
    activeSpaceId,
    spacesState.spaces,
    previous.filterRepoIds,
    previous.repos
  )
  if (selection.kind !== 'space') {
    return
  }
  const preset = presetFilterFor(normalized[activeSpaceId] ?? null, state.repos)
  const current = state.filterRepoIds
  if (preset.length !== current.length || preset.some((id, index) => id !== current[index])) {
    state.setFilterRepoIds(preset)
  }
})
