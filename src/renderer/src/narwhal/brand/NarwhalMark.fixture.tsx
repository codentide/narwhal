import { defineFixture } from '../../component-fixtures/component-fixture'
import { OrcaLogoSettingsIcon } from '@/components/settings/page/orca-logo-settings-icon'
import mark from './narwhal-mark.png'

// The mark in the four upstream spots, with each spot's own classes.
export const spots = defineFixture({
  width: 360,
  render: () => (
    <div className="flex flex-col gap-4 bg-background p-6 text-sm text-foreground">
      <div className="flex items-center">
        <img src={mark} alt="" className="titlebar-logo" />
        <span className="text-muted-foreground">Titlebar</span>
      </div>
      <div className="flex items-center gap-3 text-base font-semibold tracking-tight">
        <img src={mark} alt="" className="h-7 w-auto shrink-0 invert dark:invert-0" />
        <span>Narwhal</span>
      </div>
      <div className="flex items-center gap-2">
        <img
          src={mark}
          alt=""
          className="size-3.5 object-contain invert opacity-55 dark:invert-0"
        />
        <span>Milestones</span>
      </div>
      <div className="flex items-center gap-2">
        <OrcaLogoSettingsIcon className="size-4" />
        <span>Settings</span>
      </div>
    </div>
  )
})
