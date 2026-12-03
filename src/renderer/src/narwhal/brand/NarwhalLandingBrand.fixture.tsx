import { defineFixture } from '../../component-fixtures/component-fixture'
import { NarwhalLandingBrand } from './NarwhalLandingBrand'

export const landing = defineFixture({
  width: 360,
  render: () => (
    <div className="flex flex-col items-center gap-4 bg-background p-10">
      <NarwhalLandingBrand />
    </div>
  )
})
