import { defineFixture } from '../../component-fixtures/component-fixture'
import { useAppStore } from '@/store'
import { AppRail } from '@/components/app-rail/AppRail'
import { seedSpacesFixture } from './narwhal-spaces-fixture-seed'
import { useNarwhalSpacesStore } from './narwhal-spaces-store'

function seed(activeIndex: number | null): void {
  const ids = seedSpacesFixture(['Work', 'Personal', 'Clients'])
  useNarwhalSpacesStore.getState().setSpaceIcon(ids[1], 'house')
  useAppStore.setState((state) =>
    state.settings ? { settings: { ...state.settings, experimentalAppRail: true } } : {}
  )
  const { order, activateSpace } = useNarwhalSpacesStore.getState()
  activateSpace(activeIndex === null ? null : order[activeIndex])
}

const rail = (): React.JSX.Element => (
  <div className="flex bg-background" style={{ height: 420 }}>
    <AppRail listVisible />
    <div className="w-[260px] bg-worktree-sidebar" />
  </div>
)

export const activeSpace = defineFixture({ width: 320, setup: () => seed(0), render: rail })

export const allProjects = defineFixture({ width: 320, setup: () => seed(null), render: rail })

export const menuOpen = defineFixture({
  width: 320,
  setup: () => seed(1),
  render: rail,
  interact: () => {
    document
      .querySelector('[data-app-rail-item="narwhalSpaces"]')
      ?.dispatchEvent(new PointerEvent('pointerdown', { bubbles: true, button: 0 }))
  }
})
