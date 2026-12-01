import { defineFixture } from '../../component-fixtures/component-fixture'
import { ConfirmationDialogProvider } from '@/components/dismiss/confirmation/confirmation-dialog'
import { NarwhalSpacesPane } from './NarwhalSpacesSettingsSection'
import { seedSpacesFixture } from './narwhal-spaces-fixture-seed'

export const pane = defineFixture({
  width: 640,
  setup: () => {
    seedSpacesFixture(['Work', 'Personal', 'Empty'])
  },
  render: () => (
    <div className="bg-background p-4 text-foreground">
      <ConfirmationDialogProvider>
        <NarwhalSpacesPane />
      </ConfirmationDialogProvider>
    </div>
  )
})
