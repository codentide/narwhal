import * as ToggleGroupPrimitive from 'radix-ui/toggle-group'

export type NarwhalSpaceTab = { value: string; label: string; title: string }

// Own segmented control on the Radix primitive: a bordered track with an outlined, softly filled
// selected tab. The shared ToggleGroup variants either drop the track or fill the selection solid.
export function NarwhalSpaceTabs({
  tabs,
  value,
  onValueChange,
  ariaLabel
}: {
  tabs: readonly NarwhalSpaceTab[]
  value: string
  onValueChange: (value: string) => void
  ariaLabel: string
}): React.JSX.Element {
  return (
    <ToggleGroupPrimitive.Root
      type="single"
      value={value}
      onValueChange={(next) => {
        if (next) {
          onValueChange(next)
        }
      }}
      aria-label={ariaLabel}
      className="flex h-7 min-w-0 flex-1 items-stretch rounded-md border border-sidebar-border bg-sidebar-accent/35 shadow-xs"
    >
      {tabs.map((tab) => (
        <ToggleGroupPrimitive.Item
          key={tab.value}
          value={tab.value}
          title={tab.title}
          className="inline-flex min-w-0 flex-1 basis-0 items-center justify-center rounded-none border border-transparent px-2.5 text-2xs leading-none font-medium text-foreground outline-none first:rounded-l-md last:rounded-r-md hover:bg-sidebar-accent hover:text-sidebar-accent-foreground focus-visible:z-10 focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[state=on]:border-foreground/20 data-[state=on]:bg-foreground/10 data-[state=on]:shadow-xs data-[state=on]:hover:bg-foreground/15 data-[state=on]:hover:text-foreground"
        >
          <span className="min-w-0 truncate">{tab.label}</span>
        </ToggleGroupPrimitive.Item>
      ))}
    </ToggleGroupPrimitive.Root>
  )
}
