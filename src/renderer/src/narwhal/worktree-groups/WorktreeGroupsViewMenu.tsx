import { ChevronsDownUp, ChevronsUpDown, Layers } from 'lucide-react'
import {
  DropdownMenuCheckboxItem,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger
} from '@/components/ui/dropdown-menu'
import { cn } from '@/lib/class-names'
import { getWorktreeHostIdentity } from '#shared/worktree/host-qualified-identity'
import { getWorkspaceStatusColorOptions } from '../../components/sidebar/workspace-status/presentation/workspace-status'
import { useCatalogWorktrees } from './use-catalog-worktrees'
import { WorktreeGroupActions } from './WorktreeGroupActions'
import { WorktreeGroupIcon } from './worktree-group-icons'
import { worktreeGroupLabel } from './worktree-group-labels'
import { DROPDOWN_MENU_PARTS } from './worktree-group-menu-parts'
import { useWorktreeGroupsStore, type WorktreeGroup } from './worktree-groups-store'

/** Worktree groups in the sidebar's view options: folders on or off, fold them all, manage each. */
export function WorktreeGroupsViewMenu(): React.JSX.Element | null {
  const groups = useWorktreeGroupsStore((s) => s.groups)
  const collapsed = useWorktreeGroupsStore((s) => s.collapsed)
  const foldersHidden = useWorktreeGroupsStore((s) => s.foldersHidden)
  const setFoldersHidden = useWorktreeGroupsStore((s) => s.setFoldersHidden)
  const setAllCollapsed = useWorktreeGroupsStore((s) => s.setAllCollapsed)
  const sorted = Object.values(groups).sort((left, right) => left.name.localeCompare(right.name))
  if (sorted.length === 0) {
    return null
  }
  return (
    <>
      <DropdownMenuSeparator />
      <DropdownMenuSub>
        <DropdownMenuSubTrigger>
          <Layers className="size-3.5" />
          {worktreeGroupLabel('viewMenu')}
        </DropdownMenuSubTrigger>
        <DropdownMenuSubContent className="w-60">
          <DropdownMenuCheckboxItem
            checked={!foldersHidden}
            onCheckedChange={(shown) => setFoldersHidden(!shown)}
            onSelect={(event) => event.preventDefault()}
          >
            {worktreeGroupLabel('showFolders')}
          </DropdownMenuCheckboxItem>
          <DropdownMenuItem
            disabled={foldersHidden || sorted.every(({ id }) => collapsed[id])}
            onSelect={() => setAllCollapsed(true)}
          >
            <ChevronsDownUp className="size-3.5" />
            {worktreeGroupLabel('collapseAll')}
          </DropdownMenuItem>
          <DropdownMenuItem
            disabled={foldersHidden || !sorted.some(({ id }) => collapsed[id])}
            onSelect={() => setAllCollapsed(false)}
          >
            <ChevronsUpDown className="size-3.5" />
            {worktreeGroupLabel('expandAll')}
          </DropdownMenuItem>
          <DropdownMenuSeparator />
          {sorted.map((group) => (
            <GroupSubmenu key={group.id} group={group} />
          ))}
        </DropdownMenuSubContent>
      </DropdownMenuSub>
    </>
  )
}

function GroupSubmenu({ group }: { group: WorktreeGroup }): React.JSX.Element {
  const membership = useWorktreeGroupsStore((s) => s.membership)
  // Unlike a folder, which holds one section's members, this reaches the whole group.
  const memberHostKeys = useCatalogWorktrees()
    .filter((worktree) => membership[worktree.id] === group.id)
    .map(getWorktreeHostIdentity)
  const tone = getWorkspaceStatusColorOptions().find((option) => option.id === group.color)?.tone
  return (
    <DropdownMenuSub>
      <DropdownMenuSubTrigger>
        <WorktreeGroupIcon icon={group.icon} className={cn('size-3.5 shrink-0', tone)} />
        <span className="min-w-0 flex-1 truncate">{group.name}</span>
        <span className="text-xs tabular-nums text-muted-foreground">{memberHostKeys.length}</span>
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent>
        <WorktreeGroupActions
          group={{ groupId: group.id, color: group.color, icon: group.icon, memberHostKeys }}
          parts={DROPDOWN_MENU_PARTS}
          inViewMenu
        />
      </DropdownMenuSubContent>
    </DropdownMenuSub>
  )
}
