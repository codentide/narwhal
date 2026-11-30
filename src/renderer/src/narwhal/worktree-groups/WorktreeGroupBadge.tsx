import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { cn } from '@/lib/class-names'
import { getWorkspaceStatusColorOptions } from '../../components/sidebar/workspace-status/presentation/workspace-status'
import { useWorktreeGroupFolderMembers } from './worktree-group-folder-members'
import { WorktreeGroupIcon } from './worktree-group-icons'
import { useWorktreeGroupsStore } from './worktree-groups-store'

/** The group's icon on a member the sidebar shows outside its group's folder. */
export function WorktreeGroupBadge({
  worktreeId
}: {
  worktreeId: string
}): React.JSX.Element | null {
  const group = useWorktreeGroupsStore((s) => {
    const groupId = s.membership[worktreeId]
    return groupId ? s.groups[groupId] : undefined
  })
  const inFolder = useWorktreeGroupFolderMembers((s) => s.inFolder.has(worktreeId))
  if (!group || inFolder) {
    return null
  }
  const tone = getWorkspaceStatusColorOptions().find((option) => option.id === group.color)?.tone
  return (
    <Tooltip>
      <TooltipTrigger asChild>
        {/* Same box as the card's primary and asleep badges, tinted with the group's color. */}
        <span
          className="inline-grid h-[17px] w-[19px] shrink-0 place-items-center rounded-[4px] bg-worktree-sidebar-accent"
          aria-label={group.name}
        >
          <WorktreeGroupIcon
            icon={group.icon}
            className={cn('size-[11px] text-muted-foreground', tone)}
          />
        </span>
      </TooltipTrigger>
      <TooltipContent side="bottom" sideOffset={4}>
        {group.name}
      </TooltipContent>
    </Tooltip>
  )
}
