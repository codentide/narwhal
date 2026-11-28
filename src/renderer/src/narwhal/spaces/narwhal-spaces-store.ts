import { create } from 'zustand'
import { createJSONStorage, persist } from 'zustand/middleware'
import { createNonSecureContextUuid as createBrowserUuid } from '../../../../shared/identifiers/non-secure-context-uuid'
import { useAppStore } from '@/store/index'
import { presetFilterFor, resolveSpaceSelection, type NarwhalSpace } from './narwhal-space-filter'

/** What selectors read; kept separate from actions so consumers rerender only on data changes. */
export type NarwhalSpacesView = {
  spaces: Readonly<Record<string, NarwhalSpace>>
  order: readonly string[]
  /** null = "All" */
  activeSpaceId: string | null
}

type NarwhalSpacesState = NarwhalSpacesView & {
  createSpace: (name: string, repoIds?: readonly string[]) => string
  renameSpace: (id: string, name: string) => void
  /** Deleting the active space falls back to "All" and clears the project filter. */
  deleteSpace: (id: string) => void
  setSpaceRepos: (id: string, repoIds: readonly string[]) => void
  /** A repo belongs to at most one space: assigning removes it from the others; null only unassigns. */
  assignRepoToSpace: (repoId: string, spaceId: string | null) => void
  /** The only writer of the project filter: replaces it with the space's preset. */
  activateSpace: (id: string | null) => void
  /** All -> each space in order -> All. */
  cycleSpace: () => void
}

function currentValidRepoIds(): Set<string> {
  return new Set(useAppStore.getState().repos.map((repo) => repo.id))
}

type SpacesSnapshot = Pick<NarwhalSpacesView, 'spaces' | 'activeSpaceId'>

/** Membership edits follow through to the filter only while it still shows the active space untouched. */
function syncFilterAfterMembershipEdit(before: SpacesSnapshot, after: SpacesSnapshot): void {
  if (!before.activeSpaceId) {
    return
  }
  const app = useAppStore.getState()
  const valid = currentValidRepoIds()
  const selection = resolveSpaceSelection(
    before.activeSpaceId,
    before.spaces,
    app.filterRepoIds,
    valid
  )
  if (selection.kind === 'space') {
    app.setFilterRepoIds(presetFilterFor(after.spaces[before.activeSpaceId] ?? null, valid))
  }
}

export const useNarwhalSpacesStore = create<NarwhalSpacesState>()(
  persist(
    (set, get) => ({
      spaces: {},
      order: [],
      activeSpaceId: null,
      createSpace: (name, repoIds = []) => {
        const id = createBrowserUuid()
        set((state) => ({
          spaces: {
            ...state.spaces,
            [id]: { id, name: name.trim() || 'Untitled space', repoIds: [...new Set(repoIds)] }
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
      setSpaceRepos: (id, repoIds) => {
        const before = get()
        set((state) => {
          const space = state.spaces[id]
          return space
            ? { spaces: { ...state.spaces, [id]: { ...space, repoIds: [...new Set(repoIds)] } } }
            : state
        })
        syncFilterAfterMembershipEdit(before, get())
      },
      assignRepoToSpace: (repoId, spaceId) => {
        const before = get()
        set((state) => {
          const spaces: Record<string, NarwhalSpace> = {}
          for (const [id, space] of Object.entries(state.spaces)) {
            const without = space.repoIds.filter((existing) => existing !== repoId)
            spaces[id] = { ...space, repoIds: id === spaceId ? [...without, repoId] : without }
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
        useAppStore.getState().setFilterRepoIds(presetFilterFor(space, currentValidRepoIds()))
      },
      cycleSpace: () => {
        const { order, activeSpaceId, activateSpace } = get()
        const index = activeSpaceId ? order.indexOf(activeSpaceId) : -1
        activateSpace(index + 1 < order.length ? order[index + 1] : null)
      }
    }),
    {
      name: 'narwhal:spaces',
      version: 1,
      storage: createJSONStorage(() => localStorage),
      partialize: (state) => ({
        spaces: state.spaces,
        order: state.order,
        activeSpaceId: state.activeSpaceId
      })
    }
  )
)

/** A project the user just added joins the active space, if any; runs before upstream reveals it in the filter. */
export function assignAddedRepoToActiveSpace(repoId: string): void {
  const { activeSpaceId, assignRepoToSpace } = useNarwhalSpacesStore.getState()
  if (activeSpaceId) {
    assignRepoToSpace(repoId, activeSpaceId)
  }
}
