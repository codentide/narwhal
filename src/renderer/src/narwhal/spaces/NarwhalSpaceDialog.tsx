import { useState } from 'react'
import { useAppStore } from '@/store/index'
import RepoBadgeLabel from '@/components/repo/RepoBadgeLabel'
import { Button } from '@/components/ui/button'
import { Checkbox } from '@/components/ui/checkbox'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import { useNarwhalSpacesStore } from './narwhal-spaces-store'
import { inSpaceLabel, useNarwhalSpaceLabel } from './narwhal-space-labels'
import type { NarwhalSpace } from './narwhal-space-filter'

type NarwhalSpaceDialogProps = {
  /** null creates a space; a space is edited in place. */
  space: NarwhalSpace | null
  onOpenChange: (open: boolean) => void
}

export function NarwhalSpaceDialog({
  space,
  onOpenChange
}: NarwhalSpaceDialogProps): React.JSX.Element {
  const label = useNarwhalSpaceLabel()
  const repos = useAppStore((state) => state.repos)
  const spaces = useNarwhalSpacesStore((state) => state.spaces)
  const order = useNarwhalSpacesStore((state) => state.order)
  const createSpace = useNarwhalSpacesStore((state) => state.createSpace)
  const renameSpace = useNarwhalSpacesStore((state) => state.renameSpace)
  const assignRepoToSpace = useNarwhalSpacesStore((state) => state.assignRepoToSpace)

  const [name, setName] = useState(space?.name ?? '')
  // Snapshot of the repos that were in this space when the dialog opened; save diffs against it.
  const [initialRepoIds] = useState(() => new Set(space?.repoIds ?? []))
  const [checkedRepoIds, setCheckedRepoIds] = useState(() => new Set(initialRepoIds))

  // A repo lives in one space only, so the owner shown is the one that would lose it on save.
  const ownerByRepoId = new Map<string, string>()
  for (const id of order) {
    for (const repoId of spaces[id].repoIds) {
      ownerByRepoId.set(repoId, id)
    }
  }

  const trimmedName = name.trim()
  const canSave = trimmedName.length > 0

  const setRepoChecked = (repoId: string, checked: boolean): void => {
    setCheckedRepoIds((current) => {
      const next = new Set(current)
      if (checked) {
        next.add(repoId)
      } else {
        next.delete(repoId)
      }
      return next
    })
  }

  const save = (): void => {
    if (!canSave) {
      return
    }
    if (space) {
      renameSpace(space.id, trimmedName)
      for (const repo of repos) {
        const wasChecked = initialRepoIds.has(repo.id)
        const isChecked = checkedRepoIds.has(repo.id)
        if (wasChecked !== isChecked) {
          assignRepoToSpace(repo.id, isChecked ? space.id : null)
        }
      }
    } else {
      const id = createSpace(trimmedName)
      for (const repo of repos) {
        if (checkedRepoIds.has(repo.id)) {
          assignRepoToSpace(repo.id, id)
        }
      }
    }
    onOpenChange(false)
  }

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent
        className="flex max-h-[min(90vh,52rem)] flex-col gap-0 overflow-hidden p-0"
        showCloseButton={false}
      >
        <form
          className="flex min-h-0 flex-col"
          onSubmit={(event) => {
            event.preventDefault()
            save()
          }}
        >
          <DialogHeader className="px-6 pt-6 pb-0">
            <DialogTitle className="text-sm">
              {space ? label('editSpaceTitle') : label('newSpace')}
            </DialogTitle>
            <DialogDescription className="text-xs">{label('dialogDescription')}</DialogDescription>
          </DialogHeader>

          <div className="flex min-w-0 flex-col gap-4 px-6 py-5">
            <div className="space-y-2">
              <Label htmlFor="narwhal-space-name">{label('nameField')}</Label>
              <Input
                id="narwhal-space-name"
                autoFocus
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label>{label('projects')}</Label>
              <div className="scrollbar-sleek max-h-64 overflow-y-auto rounded-md border border-border">
                {repos.map((repo) => {
                  const ownerId = ownerByRepoId.get(repo.id)
                  const otherSpace = ownerId && ownerId !== space?.id ? spaces[ownerId] : undefined
                  const checkboxId = `narwhal-space-repo-${repo.id}`
                  return (
                    <div
                      key={repo.id}
                      className="flex items-center gap-3 px-3 py-2 hover:bg-accent/60"
                    >
                      <Checkbox
                        id={checkboxId}
                        checked={checkedRepoIds.has(repo.id)}
                        onCheckedChange={(value) => setRepoChecked(repo.id, value === true)}
                      />
                      <Label
                        htmlFor={checkboxId}
                        className="flex min-w-0 flex-1 cursor-pointer items-center gap-2 font-normal"
                      >
                        <RepoBadgeLabel
                          name={repo.displayName}
                          color={repo.badgeColor}
                          repo={repo}
                          className="min-w-0"
                        />
                        {otherSpace ? (
                          <span className="shrink-0 text-xs text-muted-foreground">
                            {inSpaceLabel(label, otherSpace.name)}
                          </span>
                        ) : null}
                      </Label>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>

          <DialogFooter className="border-t border-border px-6 py-4 sm:justify-end">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)}>
              {label('cancel')}
            </Button>
            <Button type="submit" disabled={!canSave}>
              {label('save')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
