import {
  ContextMenuItem,
  ContextMenuRadioGroup,
  ContextMenuRadioItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger
} from '@/components/ui/context-menu'
import {
  DropdownMenuItem,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger
} from '@/components/ui/dropdown-menu'

type WithChildren = { children?: React.ReactNode }

export type WorktreeGroupMenuParts = {
  Item: React.ComponentType<
    WithChildren & {
      onSelect?: (event: Event) => void
      disabled?: boolean
      variant?: 'default' | 'destructive'
    }
  >
  Sub: React.ComponentType<WithChildren>
  SubTrigger: React.ComponentType<WithChildren>
  SubContent: React.ComponentType<WithChildren>
  Separator: React.ComponentType
  RadioGroup: React.ComponentType<WithChildren & { value?: string }>
  RadioItem: React.ComponentType<
    WithChildren & { value: string; onSelect?: (event: Event) => void }
  >
}

// The header's right-click menu, its ⋯ menu and the view options menu render the same actions.
export const CONTEXT_MENU_PARTS: WorktreeGroupMenuParts = {
  Item: ContextMenuItem,
  Sub: ContextMenuSub,
  SubTrigger: ContextMenuSubTrigger,
  SubContent: ContextMenuSubContent,
  Separator: ContextMenuSeparator,
  RadioGroup: ContextMenuRadioGroup,
  RadioItem: ContextMenuRadioItem
}

export const DROPDOWN_MENU_PARTS: WorktreeGroupMenuParts = {
  Item: DropdownMenuItem,
  Sub: DropdownMenuSub,
  SubTrigger: DropdownMenuSubTrigger,
  SubContent: DropdownMenuSubContent,
  Separator: DropdownMenuSeparator,
  RadioGroup: DropdownMenuRadioGroup,
  RadioItem: DropdownMenuRadioItem
}
