import { Check } from 'lucide-react'
import {
  ContextMenuItem,
  ContextMenuSeparator,
  ContextMenuSub,
  ContextMenuSubContent,
  ContextMenuSubTrigger
} from '@/components/ui/context-menu'
import {
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/class-names'
import { getWorkspaceStatusColorOptions } from '../../components/sidebar/workspace-status/presentation/workspace-status'
import type { NarwhalWorktreeGroupRow } from './worktree-group-rows'
import { useWorktreeGroupsStore } from './worktree-groups-store'
import { AFTER_MENU_CLOSE_MS, worktreeGroupLabel } from './worktree-group-labels'
import {
  DEFAULT_WORKTREE_GROUP_ICON,
  WorktreeGroupIcon,
  worktreeGroupIconCategories
} from './worktree-group-icons'

type MenuParts = {
  Item: React.ComponentType<{ onSelect?: (event: Event) => void; children?: React.ReactNode }>
  Sub: React.ComponentType<{ children?: React.ReactNode }>
  SubTrigger: React.ComponentType<{ children?: React.ReactNode }>
  SubContent: React.ComponentType<{ children?: React.ReactNode }>
  Separator: React.ComponentType
}

// The header's right-click menu and its ⋯ menu render the same actions.
export const CONTEXT_MENU_PARTS: MenuParts = {
  Item: ContextMenuItem,
  Sub: ContextMenuSub,
  SubTrigger: ContextMenuSubTrigger,
  SubContent: ContextMenuSubContent,
  Separator: ContextMenuSeparator
}

export const DROPDOWN_MENU_PARTS: MenuParts = {
  Item: DropdownMenuItem,
  Sub: DropdownMenuSub,
  SubTrigger: DropdownMenuSubTrigger,
  SubContent: DropdownMenuSubContent,
  Separator: DropdownMenuSeparator
}

/** Rename, color, icon and ungroup for one group header. */
export function WorktreeGroupActions({
  row,
  parts: { Item, Sub, SubTrigger, SubContent, Separator }
}: {
  row: NarwhalWorktreeGroupRow
  parts: MenuParts
}): React.JSX.Element {
  const requestName = useWorktreeGroupsStore((s) => s.requestName)
  const removeFromGroup = useWorktreeGroupsStore((s) => s.removeFromGroup)
  const setGroupColor = useWorktreeGroupsStore((s) => s.setGroupColor)
  const setGroupIcon = useWorktreeGroupsStore((s) => s.setGroupIcon)
  const colorOptions = getWorkspaceStatusColorOptions()
  // Ungroup every member, not only the ones visible in this section.
  const ungroup = (): void => {
    const { membership } = useWorktreeGroupsStore.getState()
    removeFromGroup(
      Object.entries(membership)
        .filter(([, groupId]) => groupId === row.groupId)
        .map(([worktreeId]) => worktreeId)
    )
  }

  return (
    <>
      <Item
        onSelect={() =>
          window.setTimeout(
            () => requestName({ mode: 'rename', groupId: row.groupId }),
            AFTER_MENU_CLOSE_MS
          )
        }
      >
        {worktreeGroupLabel('rename')}
      </Item>
      <Sub>
        <SubTrigger>{worktreeGroupLabel('color')}</SubTrigger>
        <SubContent>
          {colorOptions.map((option) => (
            <Item key={option.id} onSelect={() => setGroupColor(row.groupId, option.id)}>
              <span className={cn('size-2.5 shrink-0 rounded-full', option.swatch)} />
              <span className="flex-1">{option.label}</span>
              {option.id === row.color ? <Check className="size-3.5" /> : null}
            </Item>
          ))}
        </SubContent>
      </Sub>
      <Sub>
        <SubTrigger>{worktreeGroupLabel('icon')}</SubTrigger>
        <SubContent>
          {worktreeGroupIconCategories().map((category) => (
            <Sub key={category.id}>
              <SubTrigger>{category.label}</SubTrigger>
              <SubContent>
                {category.icons.map(({ id, label }) => (
                  <Item key={id} onSelect={() => setGroupIcon(row.groupId, id)}>
                    <WorktreeGroupIcon icon={id} className="size-3.5 shrink-0" />
                    <span className="flex-1">{label}</span>
                    {id === (row.icon ?? DEFAULT_WORKTREE_GROUP_ICON) ? (
                      <Check className="size-3.5" />
                    ) : null}
                  </Item>
                ))}
              </SubContent>
            </Sub>
          ))}
        </SubContent>
      </Sub>
      <Separator />
      <Item onSelect={ungroup}>{worktreeGroupLabel('ungroup')}</Item>
    </>
  )
}
