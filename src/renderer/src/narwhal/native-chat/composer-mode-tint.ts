import type { SessionOptionDescriptor } from '../../../../shared/native-chat/input/native-chat-session-options'
import { AGENT_CHAT_PERMISSION_MODE_OPTION_ID } from '../../../../shared/agent-launch/permissions/agent-chat-permission-mode-option-id'
import { COMMAND_MODE_PREFIX } from './command-mode-extension'

// Only plan and bash tint the composer; permission modes show in the menu instead.
export type ComposerTint = 'plan' | 'bash'

// Why: mirrors Claude Code's composer colors; the typed prefix wins so the tint previews what Enter does.
export function resolveComposerTint(
  draft: string,
  snapshot: readonly SessionOptionDescriptor[]
): ComposerTint | null {
  const typed = draft.trimStart()
  if (typed.startsWith(COMMAND_MODE_PREFIX)) {
    return 'bash'
  }
  if (/^\/plan(?:\s|$)/.test(typed)) {
    return 'plan'
  }

  const interaction = snapshot.find((entry) => entry.id === 'interactionMode')
  if (interaction?.kind.type === 'select' && interaction.kind.currentValue === 'plan') {
    return 'plan'
  }

  const permission = snapshot.find((entry) => entry.id === AGENT_CHAT_PERMISSION_MODE_OPTION_ID)
  if (permission?.kind.type === 'select') {
    // Why: "own" delegates to the agent, so the mode the agent reports is the one in effect.
    const mode =
      permission.kind.currentValue === 'own'
        ? permission.kind.reportedValue
        : permission.kind.currentValue
    if (mode === 'plan') {
      return 'plan'
    }
  }
  return null
}

export function narwhalComposerModeAttrs(
  draft: string,
  snapshot: readonly SessionOptionDescriptor[]
): { 'data-narwhal-composer-mode'?: ComposerTint } {
  const tint = resolveComposerTint(draft, snapshot)
  return tint ? { 'data-narwhal-composer-mode': tint } : {}
}
