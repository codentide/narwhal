import { useMemo, useState } from 'react'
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
import { oneRepoPerProject, spaceHasRepo, spaceMemberKey } from './narwhal-space-members'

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
  const assignProjectToSpace = useNarwhalSpacesStore((state) => state.assignProjectToSpace)
  // A project on several hosts lists once; its key covers every host's repo.
  const projects = useMemo(() => oneRepoPerProject(repos), [repos])

  const [name, setName] = useState(space?.name ?? '')
  // Snapshot of the projects that were in this space when the dialog opened; save diffs against it.
  const [initialKeys] = useState(
    () =>
      new Set(
        projects.filter((repo) => space && spaceHasRepo(space.projectIds, repo)).map(spaceMemberKey)
      )
  )
  const [checkedKeys, setCheckedKeys] = useState(() => new Set(initialKeys))

  // A project lives in one space only, so the owner shown is the one that would lose it on save.
  const ownerByKey = new Map<string, string>()
  for (const id of order) {
    for (const repo of projects) {
      if (spaceHasRepo(spaces[id].projectIds, repo)) {
        ownerByKey.set(spaceMemberKey(repo), id)
      }
    }
  }

  const trimmedName = name.trim()
  const canSave = trimmedName.length > 0

  const setProjectChecked = (key: string, checked: boolean): void => {
    setCheckedKeys((current) => {
      const next = new Set(current)
      if (checked) {
        next.add(key)
      } else {
        next.delete(key)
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
      for (const key of new Set([...initialKeys, ...checkedKeys])) {
        const isChecked = checkedKeys.has(key)
        if (initialKeys.has(key) !== isChecked) {
          assignProjectToSpace(key, isChecked ? space.id : null)
        }
      }
    } else {
      const id = createSpace(trimmedName)
      for (const key of checkedKeys) {
        assignProjectToSpace(key, id)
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
                {projects.map((repo) => {
                  const key = spaceMemberKey(repo)
                  const ownerId = ownerByKey.get(key)
                  const otherSpace = ownerId && ownerId !== space?.id ? spaces[ownerId] : undefined
                  const checkboxId = `narwhal-space-repo-${repo.id}`
                  return (
                    <div
                      key={repo.id}
                      className="flex items-center gap-3 px-3 py-2 hover:bg-accent/60"
                    >
                      <Checkbox
                        id={checkboxId}
                        checked={checkedKeys.has(key)}
                        onCheckedChange={(value) => setProjectChecked(key, value === true)}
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
