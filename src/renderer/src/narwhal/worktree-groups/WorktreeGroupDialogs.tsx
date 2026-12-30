import { EmptiedWorktreeGroupDialog } from './EmptiedWorktreeGroupDialog'
import { WorktreeGroupNameDialog } from './WorktreeGroupNameDialog'

/** Every sidebar-wide worktree group prompt, behind one mount in upstream's sidebar. */
export function WorktreeGroupDialogs(): React.JSX.Element {
  return (
    <>
      <WorktreeGroupNameDialog />
      <EmptiedWorktreeGroupDialog />
    </>
  )
}
