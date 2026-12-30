import { useMemo } from 'react'
import { useAppStoreFields } from '@/store/use-app-store-keys'
import { selectWorktreesByRepo } from '@/store/workspaces/catalog/workspace-record-fields'
import type { Worktree } from '#shared/worktree/types'

/** Every worktree. The store slices import this folder, so it can't use their own catalog hook. */
export function useCatalogWorktrees(): readonly Worktree[] {
  const worktreesByRepo = useAppStoreFields(['worktreesByRepo'], selectWorktreesByRepo)
  return useMemo(() => Object.values(worktreesByRepo).flat(), [worktreesByRepo])
}
