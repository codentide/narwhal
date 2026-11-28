import { useEffect, useMemo, useRef, useState } from 'react'
import { Plus, Trash2 } from 'lucide-react'
import { useAppStore } from '@/store/index'
import type { SettingsRenderContext } from '@/components/settings/page/settings-render-context'
import { SettingsSection } from '@/components/settings/section-layout/SettingsSection'
import { SettingsGroup } from '@/components/settings/section-layout/SettingsGroup'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import { useNarwhalSpacesStore } from './narwhal-spaces-store'
import { narwhalSpaceLabel } from './narwhal-space-labels'
import type { NarwhalSpace } from './narwhal-space-filter'

// Radix Select cannot use an empty string as an item value.
const NO_SPACE_VALUE = '__no_space__'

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
      {view.isSectionMounted('narwhal-spaces') ? <NarwhalSpacesPane /> : null}
    </SettingsSection>
  )
}

function NarwhalSpacesPane(): React.JSX.Element {
  const spaces = useNarwhalSpacesStore((state) => state.spaces)
  const order = useNarwhalSpacesStore((state) => state.order)
  const createSpace = useNarwhalSpacesStore((state) => state.createSpace)
  const assignRepoToSpace = useNarwhalSpacesStore((state) => state.assignRepoToSpace)
  const repos = useAppStore((state) => state.repos)
  const [focusSpaceId, setFocusSpaceId] = useState<string | null>(null)

  const spaceIdByRepoId = useMemo(() => {
    const map = new Map<string, string>()
    for (const id of order) {
      for (const repoId of spaces[id].repoIds) {
        map.set(repoId, id)
      }
    }
    return map
  }, [order, spaces])

  return (
    <>
      <SettingsGroup
        id="narwhal-spaces-list"
        title={narwhalSpaceLabel('spaces')}
        action={
          <Button
            type="button"
            variant="outline"
            size="sm"
            onClick={() => setFocusSpaceId(createSpace(narwhalSpaceLabel('newSpace')))}
          >
            <Plus />
            {narwhalSpaceLabel('newSpace')}
          </Button>
        }
        bodyClassName="py-2"
      >
        {order.map((id) => (
          <SpaceRow key={id} space={spaces[id]} focusOnMount={id === focusSpaceId} />
        ))}
      </SettingsGroup>
      <SettingsGroup
        id="narwhal-spaces-projects"
        title={narwhalSpaceLabel('projects')}
        bodyClassName="py-2"
      >
        {repos.map((repo) => (
          <div key={repo.id} className="flex items-center justify-between gap-4 px-4 py-2">
            <div className="min-w-0">
              <div className="truncate text-sm">{repo.displayName}</div>
              <div className="truncate text-xs text-muted-foreground">{repo.path}</div>
            </div>
            <Select
              value={spaceIdByRepoId.get(repo.id) ?? NO_SPACE_VALUE}
              onValueChange={(value) =>
                assignRepoToSpace(repo.id, value === NO_SPACE_VALUE ? null : value)
              }
            >
              <SelectTrigger className="w-44 shrink-0">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value={NO_SPACE_VALUE}>{narwhalSpaceLabel('noSpace')}</SelectItem>
                {order.map((id) => (
                  <SelectItem key={id} value={id}>
                    {spaces[id].name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        ))}
      </SettingsGroup>
    </>
  )
}

type SpaceRowProps = {
  space: NarwhalSpace
  focusOnMount: boolean
}

function SpaceRow({ space, focusOnMount }: SpaceRowProps): React.JSX.Element {
  const renameSpace = useNarwhalSpacesStore((state) => state.renameSpace)
  const deleteSpace = useNarwhalSpacesStore((state) => state.deleteSpace)
  const inputRef = useRef<HTMLInputElement>(null)

  useEffect(() => {
    if (focusOnMount) {
      inputRef.current?.focus()
    }
  }, [focusOnMount])

  return (
    <div className="flex items-center gap-2 px-4 py-2">
      <Input
        ref={inputRef}
        // Why: remounting on a name change keeps the field in sync with the store after a rename.
        key={space.name}
        defaultValue={space.name}
        aria-label={narwhalSpaceLabel('spaceName')}
        title={narwhalSpaceLabel('rename')}
        onBlur={(event) => {
          const value = event.currentTarget.value.trim()
          if (value) {
            renameSpace(space.id, value)
          } else {
            event.currentTarget.value = space.name
          }
        }}
        onKeyDown={(event) => {
          if (event.key === 'Enter') {
            event.currentTarget.blur()
          }
        }}
        className="h-8"
      />
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        aria-label={narwhalSpaceLabel('deleteSpace')}
        title={narwhalSpaceLabel('deleteSpace')}
        onClick={() => deleteSpace(space.id)}
      >
        <Trash2 />
      </Button>
    </div>
  )
}
