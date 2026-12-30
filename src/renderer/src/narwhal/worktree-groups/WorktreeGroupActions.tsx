import { Check, Palette, Pencil, Shapes, Trash2, Ungroup } from 'lucide-react'
import { cn } from '@/lib/class-names'
import { getWorkspaceStatusColorOptions } from '../../components/sidebar/workspace-status/presentation/workspace-status'
import type { NarwhalWorktreeGroupRow } from './worktree-group-rows'
import type { WorktreeGroupMenuParts } from './worktree-group-menu-parts'
import { WorktreeGroupBulkItems } from './WorktreeGroupBulkItems'
import { useWorktreeGroupsStore } from './worktree-groups-store'
import { AFTER_MENU_CLOSE_MS, worktreeGroupLabel } from './worktree-group-labels'
import {
  DEFAULT_WORKTREE_GROUP_ICON,
  WorktreeGroupIcon,
  worktreeGroupIconOptions
} from './worktree-group-icons'

/** Bulk actions on the given members, then rename, color, icon and ungroup for their group. */
export function WorktreeGroupActions({
  group,
  parts,
  inViewMenu = false
}: {
  group: Pick<NarwhalWorktreeGroupRow, 'groupId' | 'color' | 'icon' | 'memberHostKeys'>
  parts: WorktreeGroupMenuParts
  /** The view options menu lists groups on their own, so there it reads as deleting one. */
  inViewMenu?: boolean
}): React.JSX.Element {
  const { Item, Sub, SubTrigger, SubContent, Separator } = parts
  const requestName = useWorktreeGroupsStore((s) => s.requestName)
  const deleteGroup = useWorktreeGroupsStore((s) => s.deleteGroup)
  const setGroupColor = useWorktreeGroupsStore((s) => s.setGroupColor)
  const setGroupIcon = useWorktreeGroupsStore((s) => s.setGroupIcon)
  const colorOptions = getWorkspaceStatusColorOptions()
  return (
    <>
      <WorktreeGroupBulkItems memberHostKeys={group.memberHostKeys} parts={parts} />
      <Item
        onSelect={() =>
          window.setTimeout(
            () => requestName({ mode: 'rename', groupId: group.groupId }),
            AFTER_MENU_CLOSE_MS
          )
        }
      >
        <Pencil className="size-3.5" />
        {worktreeGroupLabel('rename')}
      </Item>
      <Sub>
        <SubTrigger>
          <Palette className="size-3.5" />
          {worktreeGroupLabel('color')}
        </SubTrigger>
        <SubContent>
          {colorOptions.map((option) => (
            <Item key={option.id} onSelect={() => setGroupColor(group.groupId, option.id)}>
              <span className={cn('size-2.5 shrink-0 rounded-full', option.swatch)} />
              <span className="flex-1">{option.label}</span>
              {option.id === group.color ? <Check className="size-3.5" /> : null}
            </Item>
          ))}
        </SubContent>
      </Sub>
      <Sub>
        <SubTrigger>
          <Shapes className="size-3.5" />
          {worktreeGroupLabel('icon')}
        </SubTrigger>
        <SubContent>
          {worktreeGroupIconOptions(group.icon).map(({ id, label }) => (
            <Item key={id} onSelect={() => setGroupIcon(group.groupId, id)}>
              <WorktreeGroupIcon icon={id} className="size-3.5 shrink-0" />
              <span className="flex-1">{label}</span>
              {id === (group.icon ?? DEFAULT_WORKTREE_GROUP_ICON) ? (
                <Check className="size-3.5" />
              ) : null}
            </Item>
          ))}
        </SubContent>
      </Sub>
      <Separator />
      {inViewMenu ? (
        <Item variant="destructive" onSelect={() => deleteGroup(group.groupId)}>
          <Trash2 className="size-3.5" />
          {worktreeGroupLabel(group.memberHostKeys.length > 0 ? 'deleteGroupOnly' : 'deleteGroup')}
        </Item>
      ) : (
        <Item onSelect={() => deleteGroup(group.groupId)}>
          <Ungroup className="size-3.5" />
          {worktreeGroupLabel('ungroup')}
        </Item>
      )}
    </>
  )
}
