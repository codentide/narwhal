import { useMemo, useState } from 'react'
import { Layers, Pencil, Plus, Search, Trash2 } from 'lucide-react'
import { useAppStore } from '@/store/index'
import type { SettingsRenderContext } from '@/components/settings/page/settings-render-context'
import { SettingsSection } from '@/components/settings/section-layout/SettingsSection'
import { SettingsGroup } from '@/components/settings/section-layout/SettingsGroup'
import { useConfirmationDialog } from '@/components/dismiss/confirmation/confirmation-dialog-context'
import RepoBadgeLabel from '@/components/repo/RepoBadgeLabel'
import { Badge } from '@/components/ui/badge'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { Repo } from '../../../../shared/repository/repo-types'
import { NarwhalSpaceDialog } from './NarwhalSpaceDialog'
import { useNarwhalSpacesStore } from './narwhal-spaces-store'
import {
  deleteSpaceAriaLabel,
  editSpaceAriaLabel,
  narwhalSpaceLabel,
  projectCountLabel,
  useNarwhalSpaceLabel
} from './narwhal-space-labels'
import { NARWHAL_SPACES_LIST_TARGET_ID } from './narwhal-spaces-search'
import type { NarwhalSpace } from './narwhal-space-filter'
import { oneRepoPerProject, spaceHasRepo } from './narwhal-space-members'

const MAX_SHOWN_PROJECTS = 4

type DialogState = { mode: 'create' } | { mode: 'edit'; space: NarwhalSpace } | null

export function renderNarwhalSpacesSettingsSection(
  context: SettingsRenderContext
): React.JSX.Element {
  const { navigation, view } = context
  return (
    <SettingsSection
      id="narwhal-spaces"
      title={narwhalSpaceLabel('spaces')}
      description={narwhalSpaceLabel('settingsDescription')}
      searchEntries={navigation.getSectionSearchEntries('narwhal-spaces')}
    >
      {view.isSectionMounted('narwhal-spaces') ? (
        <SettingsGroup bodyClassName="py-4">
          <NarwhalSpacesPane />
        </SettingsGroup>
      ) : null}
    </SettingsSection>
  )
}

// Only projects with a loaded repo count, once each; stale ids stay in the space for a reconnecting host.
function spaceProjects(space: NarwhalSpace, projects: readonly Repo[]): Repo[] {
  return projects.filter((repo) => spaceHasRepo(space.projectIds, repo))
}

function NarwhalSpacesPane(): React.JSX.Element {
  const label = useNarwhalSpaceLabel()
  const spaces = useNarwhalSpacesStore((state) => state.spaces)
  const order = useNarwhalSpacesStore((state) => state.order)
  const activeSpaceId = useNarwhalSpacesStore((state) => state.activeSpaceId)
  const deleteSpace = useNarwhalSpacesStore((state) => state.deleteSpace)
  const repos = useAppStore((state) => state.repos)
  const confirm = useConfirmationDialog()
  const [query, setQuery] = useState('')
  const [dialog, setDialog] = useState<DialogState>(null)

  const projects = useMemo(() => oneRepoPerProject(repos), [repos])
  const needle = query.trim().toLowerCase()
  const visibleSpaces = order
    .map((id) => spaces[id])
    .filter((space) => {
      if (!needle) {
        return true
      }
      return (
        space.name.toLowerCase().includes(needle) ||
        spaceProjects(space, projects).some((repo) =>
          repo.displayName.toLowerCase().includes(needle)
        )
      )
    })

  const removeSpace = async (space: NarwhalSpace): Promise<void> => {
    const confirmed = await confirm({
      title: label('deleteSpace'),
      description: [space.name, label('deleteDescription')].join('\n'),
      confirmLabel: label('confirmDelete'),
      confirmVariant: 'destructive'
    })
    if (confirmed) {
      deleteSpace(space.id)
    }
  }

  return (
    <div id={NARWHAL_SPACES_LIST_TARGET_ID} className="space-y-4">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-52 flex-1">
          <Search className="pointer-events-none absolute top-1/2 left-2.5 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder={label('searchSpaces')}
            aria-label={label('searchSpaces')}
            className="h-8 pl-8 text-xs"
          />
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          onClick={() => setDialog({ mode: 'create' })}
          className="ml-auto"
        >
          <Plus />
          {label('addSpace')}
        </Button>
      </div>

      {order.length === 0 || visibleSpaces.length === 0 ? (
        <SpacesEmptyState hasSpaces={order.length > 0} hasQuery={needle.length > 0} />
      ) : (
        <div className="-mx-2 divide-y divide-border/50">
          {visibleSpaces.map((space) => (
            <SpaceRow
              key={space.id}
              space={space}
              projects={spaceProjects(space, projects)}
              active={space.id === activeSpaceId}
              onEdit={() => setDialog({ mode: 'edit', space })}
              onDelete={() => void removeSpace(space)}
            />
          ))}
        </div>
      )}

      {dialog !== null ? (
        <NarwhalSpaceDialog
          space={dialog.mode === 'edit' ? dialog.space : null}
          onOpenChange={(open) => !open && setDialog(null)}
        />
      ) : null}
    </div>
  )
}

function SpacesEmptyState({
  hasSpaces,
  hasQuery
}: {
  hasSpaces: boolean
  hasQuery: boolean
}): React.JSX.Element {
  const label = useNarwhalSpaceLabel()
  if (hasSpaces) {
    return (
      <div className="px-2 py-10 text-center text-sm text-muted-foreground">
        {hasQuery ? label('noSearchMatches') : null}
      </div>
    )
  }
  // The toolbar already provides Add space.
  return (
    <div className="flex flex-col items-center gap-3 px-2 py-10 text-center">
      <Layers className="size-7 text-muted-foreground/50" />
      <div className="space-y-1">
        <p className="text-sm text-muted-foreground">{label('emptyTitle')}</p>
        <p className="text-xs text-muted-foreground/80">{label('emptyHint')}</p>
      </div>
    </div>
  )
}

function SpaceRow({
  space,
  projects,
  active,
  onEdit,
  onDelete
}: {
  space: NarwhalSpace
  projects: Repo[]
  active: boolean
  onEdit: () => void
  onDelete: () => void
}): React.JSX.Element {
  const label = useNarwhalSpaceLabel()
  const shownProjects = projects.slice(0, MAX_SHOWN_PROJECTS)
  const hiddenCount = projects.length - shownProjects.length

  return (
    <div className="group/ns flex items-center gap-3 rounded-md px-2 py-2.5 transition-colors hover:bg-accent/60 focus-within:bg-accent/60">
      <button
        type="button"
        onClick={onEdit}
        className="min-w-0 flex-1 cursor-pointer text-left outline-none"
      >
        <span className="flex min-w-0 items-center gap-2">
          <span className="truncate text-sm font-medium">{space.name}</span>
          <Badge variant="outline" className="shrink-0 text-2xs font-normal">
            {projectCountLabel(label, projects.length)}
          </Badge>
          {active ? (
            <Badge variant="outline" className="shrink-0 text-2xs font-normal">
              {label('active')}
            </Badge>
          ) : null}
        </span>
        <span className="mt-0.5 flex min-w-0 items-center gap-1.5 text-xs text-muted-foreground">
          {projects.length === 0 ? (
            <span>{label('noProjects')}</span>
          ) : (
            <>
              {shownProjects.map((repo) => (
                <RepoBadgeLabel
                  key={repo.id}
                  name={repo.displayName}
                  color={repo.badgeColor}
                  repo={repo}
                  className="min-w-0 shrink"
                />
              ))}
              {hiddenCount > 0 ? <span className="shrink-0">+{hiddenCount}</span> : null}
            </>
          )}
        </span>
      </button>
      {/* Touch devices cannot hover, so keep actions visible there. */}
      <div className="flex shrink-0 items-center gap-0.5 transition-opacity can-hover:opacity-0 group-hover/ns:opacity-100 group-focus-within/ns:opacity-100">
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={editSpaceAriaLabel(label, space.name)}
          title={editSpaceAriaLabel(label, space.name)}
          onClick={onEdit}
        >
          <Pencil />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon-sm"
          aria-label={deleteSpaceAriaLabel(label, space.name)}
          title={deleteSpaceAriaLabel(label, space.name)}
          onClick={onDelete}
          className="text-muted-foreground hover:text-destructive"
        >
          <Trash2 />
        </Button>
      </div>
    </div>
  )
}
