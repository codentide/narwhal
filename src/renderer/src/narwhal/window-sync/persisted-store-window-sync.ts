type PersistedStore = {
  persist: {
    getOptions: () => { name?: string }
    rehydrate: () => Promise<void> | void
  }
}

/**
 * Each app window holds its own copy of a persisted store and writes it back whole, so a window
 * with an old copy would undo another's change. Re-reading on every foreign write keeps them equal.
 */
export function syncPersistedStoreAcrossWindows(store: PersistedStore): void {
  if (typeof window === 'undefined') {
    return
  }
  window.addEventListener('storage', (event) => {
    if (event.key !== null && event.key === store.persist.getOptions().name) {
      void store.persist.rehydrate()
    }
  })
}
