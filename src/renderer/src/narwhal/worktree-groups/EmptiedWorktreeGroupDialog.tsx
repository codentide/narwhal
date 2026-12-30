import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { worktreeGroupLabel } from './worktree-group-labels'
import { useWorktreeGroupsStore } from './worktree-groups-store'

/** Asks what to do with a group whose last worktree was just deleted; one group at a time. */
export function EmptiedWorktreeGroupDialog(): React.JSX.Element | null {
  const groups = useWorktreeGroupsStore((s) => s.groups)
  const membership = useWorktreeGroupsStore((s) => s.membership)
  const emptiedGroupIds = useWorktreeGroupsStore((s) => s.emptiedGroupIds)
  const deleteGroup = useWorktreeGroupsStore((s) => s.deleteGroup)
  const keepEmptiedGroup = useWorktreeGroupsStore((s) => s.keepEmptiedGroup)
  // A worktree may have joined, or another window deleted the group, while the question waited.
  const used = new Set(Object.values(membership))
  const group = emptiedGroupIds.map((id) => groups[id]).find((item) => item && !used.has(item.id))
  if (!group) {
    return null
  }
  return (
    <Dialog open onOpenChange={(open) => !open && keepEmptiedGroup(group.id)}>
      <DialogContent>
        <DialogHeader>
          <DialogTitle>
            {worktreeGroupLabel('emptiedTitle').replace('{name}', group.name)}
          </DialogTitle>
          <DialogDescription>{worktreeGroupLabel('emptiedDescription')}</DialogDescription>
        </DialogHeader>
        <DialogFooter>
          <Button variant="outline" onClick={() => keepEmptiedGroup(group.id)}>
            {worktreeGroupLabel('keepGroup')}
          </Button>
          <Button variant="destructive" onClick={() => deleteGroup(group.id)}>
            {worktreeGroupLabel('deleteGroup')}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  )
}
