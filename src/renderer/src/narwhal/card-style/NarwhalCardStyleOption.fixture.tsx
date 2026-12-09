import { defineFixture } from '../../component-fixtures/component-fixture'
import { useAppStore } from '@/store'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { useNarwhalCardStyleStore } from './card-style-store'
import { NarwhalCardStyleOption } from './NarwhalCardStyleOption'

export const narwhalSelected = defineFixture({
  width: 420,
  setup: () => {
    useNarwhalCardStyleStore.setState({ narwhalCards: true })
    useAppStore.setState((state) => ({
      settings: state.settings
        ? {
            ...state.settings,
            experimentalNewWorktreeCardStyle: true,
            experimentalWorktreeCardV2: false
          }
        : null
    }))
  },
  render: () => (
    <div className="h-48">
      <DropdownMenu open modal={false}>
        <DropdownMenuTrigger>Options</DropdownMenuTrigger>
        <DropdownMenuContent className="w-60" align="start">
          <NarwhalCardStyleOption preserveWorkspaceBoardOpen={false} />
        </DropdownMenuContent>
      </DropdownMenu>
    </div>
  ),
  interact: async () => {
    // Radix opens a submenu on ArrowRight from its focused trigger.
    const trigger = document.querySelector<HTMLElement>('[data-slot="dropdown-menu-sub-trigger"]')
    trigger?.focus()
    trigger?.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }))
    await new Promise((resolve) => setTimeout(resolve, 300))
  }
})
