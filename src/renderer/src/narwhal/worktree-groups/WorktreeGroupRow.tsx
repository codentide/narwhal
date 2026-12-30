import { useRef } from 'react'
import { ChevronDown, Ellipsis } from 'lucide-react'
import { ContextMenu, ContextMenuContent, ContextMenuTrigger } from '@/components/ui/context-menu'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Button } from '@/components/ui/button'
import { cn } from '@/lib/class-names'
import { getWorkspaceStatusColorOptions } from '../../components/sidebar/workspace-status/presentation/workspace-status'
import { getWorktreeCardContentIndent } from '../../components/sidebar/worktree-list/rows/indentation'
import type { NarwhalWorktreeGroupRow } from './worktree-group-rows'
import { useWorktreeGroupsStore } from './worktree-groups-store'
import { worktreeGroupLabel } from './worktree-group-labels'
import { WorktreeGroupIcon } from './worktree-group-icons'
import { WorktreeGroupActions } from './WorktreeGroupActions'
import { CONTEXT_MENU_PARTS, DROPDOWN_MENU_PARTS } from './worktree-group-menu-parts'
import { WORKTREE_GROUP_DROP_ATTR } from './worktree-group-drop'
import { writeWorkspaceDragData } from '../../components/sidebar/workspace-status/presentation/workspace-status-drag-data'
import { usePublishGuideAnchor } from './worktree-group-guide-anchor'

// Keeps a click on the ⋯ button from toggling or dragging the header.
function stopHeaderEvent(event: React.SyntheticEvent): void {
  event.stopPropagation()
}

export function WorktreeGroupRow({
  row,
  isGrouped,
  isDropTarget
}: {
  row: NarwhalWorktreeGroupRow
  /** False in the flat "None" view, which has no section indent to align with. */
  isGrouped: boolean
  /** A dragged card would join this group if released now. */
  isDropTarget: boolean
}): React.JSX.Element {
  const toggleCollapsed = useWorktreeGroupsStore((s) => s.toggleCollapsed)
  const requestName = useWorktreeGroupsStore((s) => s.requestName)
  // Groups saved before colors existed keep the old muted look.
  const tone = getWorkspaceStatusColorOptions().find((option) => option.id === row.color)?.tone
  const chevronRef = useRef<SVGSVGElement>(null)
  usePublishGuideAnchor(row.groupId, chevronRef)
  const paddingLeft = getWorktreeCardContentIndent({
    isGrouped,
    groupDepth: row.groupDepth,
    lineageDepth: 0
  })

  return (
    <ContextMenu>
      <ContextMenuTrigger asChild>
        <div
          role="button"
          tabIndex={-1}
          aria-expanded={!row.collapsed}
          className={cn(
            'group flex h-[30px] w-full cursor-pointer items-center gap-1.5 rounded-md pr-2 text-muted-foreground transition-colors hover:text-foreground',
            isDropTarget && 'bg-worktree-sidebar-accent text-foreground ring-1 ring-inset ring-ring'
          )}
          {...{ [WORKTREE_GROUP_DROP_ATTR]: row.key }}
          style={{ paddingLeft }}
          // Dropped on a status, the folder moves the members it shows in this section.
          draggable
          onDragStart={(event) => writeWorkspaceDragData(event.dataTransfer, row.worktreeIds)}
          onClick={() => toggleCollapsed(row.groupId)}
          onDoubleClick={() => requestName({ mode: 'rename', groupId: row.groupId })}
        >
          <ChevronDown
            ref={chevronRef}
            className={cn('size-3.5 shrink-0 transition-transform', row.collapsed && '-rotate-90')}
          />
          <WorktreeGroupIcon icon={row.icon} className={cn('size-3.5 shrink-0', tone)} />
          <span className="min-w-0 flex-1 truncate text-xs font-semibold text-foreground">
            {row.name}
          </span>
          {/* The ⋯ takes the count's place on hover; right-click is not discoverable. */}
          <span className="shrink-0 text-xs tabular-nums group-hover:hidden group-has-data-[state=open]:hidden">
            {row.count}
          </span>
          <DropdownMenu modal={false}>
            <DropdownMenuTrigger asChild>
              <Button
                type="button"
                variant="ghost-muted"
                size="icon-xs"
                className="hidden size-5 shrink-0 group-hover:inline-flex data-[state=open]:inline-flex"
                aria-label={worktreeGroupLabel('actions')}
                draggable={false}
                onClick={stopHeaderEvent}
                onDoubleClick={stopHeaderEvent}
                onPointerDown={stopHeaderEvent}
                onKeyDown={stopHeaderEvent}
              >
                <Ellipsis className="size-3.5" />
              </Button>
            </DropdownMenuTrigger>
            {/* Portaled, but React still bubbles its clicks to the header, which would toggle it. */}
            <DropdownMenuContent
              align="end"
              onClick={stopHeaderEvent}
              onDoubleClick={stopHeaderEvent}
            >
              <WorktreeGroupActions group={row} parts={DROPDOWN_MENU_PARTS} />
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </ContextMenuTrigger>
      <ContextMenuContent>
        <WorktreeGroupActions group={row} parts={CONTEXT_MENU_PARTS} />
      </ContextMenuContent>
    </ContextMenu>
  )
}
