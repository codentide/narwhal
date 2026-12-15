// @vitest-environment happy-dom
import { expect, it } from 'vitest'
import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import { syncPersistedStoreAcrossWindows } from './persisted-store-window-sync'

it('keeps what another window saved when this one writes next', () => {
  const store = create<{ groups: string[] }>()(
    persist(() => ({ groups: ['a'] }), { name: 'sync-test' })
  )
  syncPersistedStoreAcrossWindows(store)

  const otherWindow = JSON.stringify({ state: { groups: ['a', 'b'] }, version: 0 })
  localStorage.setItem('sync-test', otherWindow)
  window.dispatchEvent(new StorageEvent('storage', { key: 'sync-test', newValue: otherWindow }))
  store.setState((state) => ({ groups: [...state.groups, 'c'] }))

  expect(JSON.parse(localStorage.getItem('sync-test') ?? '').state.groups).toEqual(['a', 'b', 'c'])
})
