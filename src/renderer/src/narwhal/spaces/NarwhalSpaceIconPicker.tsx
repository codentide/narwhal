import * as ToggleGroupPrimitive from 'radix-ui/toggle-group'
import { useIntlLocale } from '@/i18n/use-translate'
import { NARWHAL_SPACE_ICONS, narwhalSpaceIcon } from './narwhal-space-icons'
import { NarwhalSpaceIcon } from './NarwhalSpaceIcon'
import { useNarwhalSpaceLabel } from './narwhal-space-labels'

const INITIAL_VALUE = '__initial__'

/** One row of icon choices; the first keeps the space's initial. */
export function NarwhalSpaceIconPicker({
  name,
  icon,
  onIconChange
}: {
  name: string
  icon: string | undefined
  onIconChange: (icon: string | undefined) => void
}): React.JSX.Element {
  const label = useNarwhalSpaceLabel()
  const es = useIntlLocale().startsWith('es')
  const options = [
    { value: INITIAL_VALUE, icon: undefined, title: label('iconInitial') },
    ...NARWHAL_SPACE_ICONS.map((entry) => ({
      value: entry.id,
      icon: entry.id,
      title: es ? entry.es : entry.en
    }))
  ]
  return (
    <ToggleGroupPrimitive.Root
      type="single"
      value={icon && narwhalSpaceIcon(icon) ? icon : INITIAL_VALUE}
      onValueChange={(next) => {
        // Radix reports '' when the selected choice is clicked again; one always stays selected.
        if (next) {
          onIconChange(next === INITIAL_VALUE ? undefined : next)
        }
      }}
      aria-label={label('iconField')}
      className="flex flex-wrap gap-1"
    >
      {options.map((option) => (
        <ToggleGroupPrimitive.Item
          key={option.value}
          value={option.value}
          title={option.title}
          aria-label={option.title}
          className="grid size-8 place-items-center rounded-md border border-transparent text-muted-foreground outline-none hover:bg-accent hover:text-accent-foreground focus-visible:ring-[3px] focus-visible:ring-ring/50 data-[state=on]:border-foreground/20 data-[state=on]:bg-foreground/10 data-[state=on]:text-foreground"
        >
          <NarwhalSpaceIcon space={{ name, icon: option.icon }} className="size-4" />
        </ToggleGroupPrimitive.Item>
      ))}
    </ToggleGroupPrimitive.Root>
  )
}
