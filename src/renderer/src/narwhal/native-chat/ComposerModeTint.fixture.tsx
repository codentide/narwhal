import { defineFixture } from '../../component-fixtures/component-fixture'
import { getDefaultSettings } from '../../../../shared/orca-profiles/constants'
import type {
  SessionOptionDescriptor,
  SessionOptionsSurface
} from '../../../../shared/native-chat/input/native-chat-session-options'
import { NativeChatComposerActions } from '@/components/native-chat/composer/controls/NativeChatComposerActions'
import { narwhalComposerModeAttrs } from './composer-mode-tint'

const noop = (): void => {}
const paint = (): Promise<void> =>
  new Promise((resolve) => requestAnimationFrame(() => requestAnimationFrame(() => resolve())))

type Permission = 'ask' | 'accept-edits' | 'full-access'

function scene({
  draft = '',
  permission,
  plan = false,
  openMenu = false
}: {
  draft?: string
  permission: Permission
  plan?: boolean
  openMenu?: boolean
}) {
  const snapshot: SessionOptionDescriptor[] = [
    {
      id: 'permissionMode',
      label: 'Permissions',
      category: 'mode',
      transport: 'agent-session',
      valueSource: 'applied',
      settable: true,
      kind: {
        type: 'select',
        currentValue: permission,
        settingsAgent: 'claude',
        choices: [
          { value: 'ask', label: 'Ask for approval' },
          { value: 'accept-edits', label: 'Accept edits' },
          { value: 'auto', label: 'Approve for me' },
          { value: 'full-access', label: 'Full access' }
        ]
      }
    },
    {
      id: 'model',
      label: 'Model',
      category: 'model',
      transport: 'agent-session',
      valueSource: 'applied',
      settable: true,
      kind: {
        type: 'select',
        currentValue: 'opus',
        choices: [{ value: 'opus', label: 'Opus 5.5' }]
      }
    }
  ]
  if (plan) {
    snapshot.push({
      id: 'interactionMode',
      label: 'Mode',
      category: 'mode',
      transport: 'agent-session',
      valueSource: 'applied',
      settable: true,
      kind: {
        type: 'select',
        currentValue: 'plan',
        choices: [
          { value: 'default', label: 'Default' },
          { value: 'plan', label: 'Plan' }
        ]
      }
    })
  }
  const surface: SessionOptionsSurface = {
    getSnapshot: () => snapshot,
    subscribe: () => noop,
    setOption: async () => ({ snapshot }),
    invokeAction: async () => ({ snapshot })
  }
  return defineFixture({
    width: 520,
    store: {
      settings: getDefaultSettings('/home/fixture')
    },
    render: () => (
      <div className="native-chat-appearance" data-native-chat-root="true">
        <div
          className="native-chat-composer-card rounded-xl border border-chat-composer-border bg-chat-composer-surface p-1.5"
          {...narwhalComposerModeAttrs(draft, snapshot)}
        >
          <div className="px-2 py-1.5 text-sm text-chat-foreground-strong">
            {draft || 'Ask anything'}
          </div>
          <NativeChatComposerActions
            attachDisabled={false}
            dictationDisabled
            sendDisabled={false}
            isWorking={false}
            isDictating={false}
            isDictationHoldMode={false}
            onAttach={noop}
            onDictationToggle={noop}
            onDictationHoldStart={noop}
            onDictationHoldEnd={noop}
            onSend={noop}
            sessionOptionsSurface={surface}
            sessionOptionsSnapshot={snapshot}
            agent="claude"
          />
        </div>
      </div>
    ),
    interact: async (frame) => {
      await paint()
      if (!openMenu) {
        return
      }
      const trigger = frame.querySelector<HTMLButtonElement>(
        '[data-composer-control="permissions"] button'
      )
      if (!trigger) {
        throw new Error('The composer must show the permission pill')
      }
      trigger.focus()
      // Radix opens its menu on Enter; pointerdown is the fallback.
      trigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'Enter', bubbles: true }))
      await new Promise((resolve) => setTimeout(resolve, 300))
      if (!document.querySelector('[role="menu"]')) {
        trigger.dispatchEvent(
          new PointerEvent('pointerdown', { bubbles: true, button: 0, pointerType: 'mouse' })
        )
        await new Promise((resolve) => setTimeout(resolve, 300))
      }
      if (!document.querySelector('[role="menu"]')) {
        throw new Error('The permission menu must open')
      }
    }
  })
}

export const none = scene({ permission: 'ask' })
export const bash = scene({ permission: 'ask', draft: '! pnpm test' })
export const planCommand = scene({ permission: 'ask', draft: '/plan migrate the composer' })
export const planMode = scene({ permission: 'ask', plan: true })
export const acceptEdits = scene({ permission: 'accept-edits' })
export const fullAccess = scene({ permission: 'full-access' })
export const fullAccessMenu = scene({ permission: 'full-access', openMenu: true })
