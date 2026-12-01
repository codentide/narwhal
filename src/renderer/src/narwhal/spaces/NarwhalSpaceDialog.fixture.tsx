import { defineFixture } from '../../component-fixtures/component-fixture'
import { NarwhalSpaceDialog } from './NarwhalSpaceDialog'
import { useNarwhalSpacesStore } from './narwhal-spaces-store'
import { seedSpacesFixture } from './narwhal-spaces-fixture-seed'

export const edit = defineFixture({
  width: 640,
  setup: () => {
    seedSpacesFixture(['Work', 'Personal'])
  },
  render: () => {
    const state = useNarwhalSpacesStore.getState()
    return <NarwhalSpaceDialog space={state.spaces[state.order[0]]} onOpenChange={() => {}} />
  }
})
