import { useMemo, useState } from 'react'
import { useAppStoreKey } from '@/store/use-app-store-keys'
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
import { NarwhalSpaceIconPicker } from './NarwhalSpaceIconPicker'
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
  const repos = useAppStoreKey('repos')
  const spaces = useNarwhalSpacesStore((state) => state.spaces)
  const order = useNarwhalSpacesStore((state) => state.order)
  const createSpace = useNarwhalSpacesStore((state) => state.createSpace)
  const renameSpace = useNarwhalSpacesStore((state) => state.renameSpace)
  const setSpaceIcon = useNarwhalSpacesStore((state) => state.setSpaceIcon)
  const assignProjectToSpace = useNarwhalSpacesStore((state) => state.assignProjectToSpace)
  // A project on several hosts lists once; its key covers every host's repo.
  const projects = useMemo(() => oneRepoPerProject(repos), [repos])

  const [name, setName] = useState(space?.name ?? '')
  const [icon, setIcon] = useState(space?.icon)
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
      setSpaceIcon(space.id, icon)
      for (const key of new Set([...initialKeys, ...checkedKeys])) {
        const isChecked = checkedKeys.has(key)
        if (initialKeys.has(key) !== isChecked) {
          assignProjectToSpace(key, isChecked ? space.id : null)
        }
      }
    } else {
      const id = createSpace(trimmedName)
      setSpaceIcon(id, icon)
      for (const key of checkedKeys) {
        assignProjectToSpace(key, id)
      }
    }
    onOpenChange(false)
  }

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent size="list" scrollable showCloseButton={false}>
        <form
          className="flex min-w-0 flex-col gap-3"
          onSubmit={(event) => {
            event.preventDefault()
            save()
          }}
        >
          <DialogHeader>
            <DialogTitle>{space ? label('editSpaceTitle') : label('newSpace')}</DialogTitle>
            <DialogDescription>{label('dialogDescription')}</DialogDescription>
          </DialogHeader>

          <div className="flex min-w-0 flex-col gap-4">
            <div className="space-y-2">
              <Label variant="dialog-field" htmlFor="narwhal-space-name">
                {label('nameField')}
              </Label>
              <Input
                id="narwhal-space-name"
                autoFocus
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
            </div>

            <div className="space-y-2">
              <Label variant="dialog-field">{label('iconField')}</Label>
              <NarwhalSpaceIconPicker name={name} icon={icon} onIconChange={setIcon} />
            </div>

            <div className="space-y-2">
              <Label variant="dialog-field">{label('projects')}</Label>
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
                        variant="dialog"
                        htmlFor={checkboxId}
                        className="min-w-0 flex-1 cursor-pointer"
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

          <DialogFooter>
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
