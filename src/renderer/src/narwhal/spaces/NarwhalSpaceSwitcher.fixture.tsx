import { defineFixture } from '../../component-fixtures/component-fixture'
import { NarwhalSpaceSwitcher } from './NarwhalSpaceSwitcher'
import { seedSpacesFixture } from './narwhal-spaces-fixture-seed'

const frame = (children: React.ReactNode): React.JSX.Element => (
  <div className="bg-worktree-sidebar text-worktree-sidebar-foreground">{children}</div>
)

export const tabs = defineFixture({
  width: 320,
  setup: () => {
    seedSpacesFixture(['Work', 'Personal'])
  },
  render: () => frame(<NarwhalSpaceSwitcher />)
})

export const select = defineFixture({
  width: 320,
  setup: () => {
    seedSpacesFixture(['Work', 'Personal', 'Clients', 'Labs', 'Archive', 'Ideas'])
  },
  render: () => frame(<NarwhalSpaceSwitcher />)
})
