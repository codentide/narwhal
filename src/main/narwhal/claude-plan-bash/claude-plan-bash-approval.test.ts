import { describe, expect, it } from 'vitest'
import { ClaudePromptRegistry } from '../../claude/structured/permissions/claude-prompt-registry'
import { claudeLaunchPermissions } from '../../claude/structured/permissions/claude-structured-inbound-control'

const frame = (value: Record<string, unknown>): string => `${JSON.stringify(value)}\n`
const report = (permissionMode: string): string =>
  frame({ type: 'system', subtype: 'status', session_id: 's1', permissionMode })
const ask = (requestId: string, toolName: string): string =>
  frame({
    type: 'control_request',
    request_id: requestId,
    request: { subtype: 'can_use_tool', tool_name: toolName }
  })

function fullAccessChat() {
  const permissions = claudeLaunchPermissions(
    { sessionId: 'chat', prompts: new ClaudePromptRegistry(), emit: () => {} },
    { options: { extraArgs: { 'dangerously-skip-permissions': null } }, providerSessionId: 's1' }
  )
  const { onStdout, canUseTool } = permissions.handlers
  if (!onStdout || !canUseTool) {
    throw new Error('a Full access launch reads stdout and answers permissions')
  }
  // Whether Narwhal approved on its own; a prompt shown to the person stays pending.
  const answer = async (requestId: string, toolName: string): Promise<boolean> => {
    const settled = await Promise.race([
      canUseTool(
        toolName,
        { command: 'git log' },
        { signal: new AbortController().signal, requestId, toolUseID: `tool-${requestId}` }
      ),
      Promise.resolve('pending' as const)
    ])
    return settled !== 'pending' && settled?.behavior === 'allow'
  }
  const decide = (requestId: string, toolName: string): Promise<boolean> => {
    onStdout(ask(requestId, toolName))
    return answer(requestId, toolName)
  }
  return { onStdout, answer, decide, permissions }
}

describe('Full access chat in plan', () => {
  it('approves Bash only, and only after Claude accepted Full access under a live Full access pick', async () => {
    const chat = fullAccessChat()
    chat.onStdout(report('bypassPermissions'))
    chat.onStdout(report('plan'))
    expect(await chat.decide('r1', 'Bash')).toBe(true)
    for (const tool of ['Edit', 'Write', 'ExitPlanMode', 'AskUserQuestion']) {
      expect(await chat.decide(`r-${tool}`, tool), tool).toBe(false)
    }

    // Asked in plan, then the pick moves off Full access before the answer.
    chat.onStdout(ask('waiting', 'Bash'))
    chat.permissions.liveFullAccess.picked(false)
    expect(await chat.answer('waiting', 'Bash'), 'pick moved off Full access').toBe(false)
    chat.permissions.liveFullAccess.picked(true)
    expect(await chat.decide('r2', 'Bash'), 'Full access picked again').toBe(true)
  })

  it('keeps asking where Claude refused bypass, so plan never reported Full access first', async () => {
    const chat = fullAccessChat()
    chat.onStdout(report('auto'))
    chat.onStdout(report('plan'))
    expect(await chat.decide('r1', 'Bash')).toBe(false)
  })

  it('stamps each request at its wire position, not at the mode read later', async () => {
    const chat = fullAccessChat()
    chat.onStdout(report('bypassPermissions'))
    chat.onStdout(report('default'))
    chat.onStdout(ask('early', 'Bash'))
    chat.onStdout(report('plan'))
    // Asked in default mode: plan arriving before its answer must not approve it.
    expect(await chat.decide('early', 'Bash')).toBe(false)
    expect(await chat.decide('late', 'Bash')).toBe(true)
  })
})
