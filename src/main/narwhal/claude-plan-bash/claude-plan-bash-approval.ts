// Claude's CLI asks for every shell command it can't prove read-only once in plan, even when
// launched with --dangerously-skip-permissions. The terminal's skip-permissions plan doesn't stop
// the user there, so a Full access chat in plan approves Bash too; edits, questions and the plan
// approval still ask.

/** Tools a Full access chat in plan approves on its own. */
const PLAN_APPROVED_TOOLS = new Set(['Bash'])

export type ClaudePlanBashStamps = {
  /** Claude's reported mode, in wire order (as `readClaudeReportedPermissionMode` decodes it). */
  reported: (mode: string | null) => void
  /** A request's position: whether the chat's pick is Full access and Claude runs plan there. */
  stamp: (requestId: string, pickedFullAccess: boolean) => void
  /** Whether the request arrived in plan, after Claude had accepted Full access; forgets it. */
  take: (requestId: string) => boolean
  clear: () => void
}

export function createClaudePlanBashStamps(): ClaudePlanBashStamps {
  const inPlanAt = new Map<string, boolean>()
  let mode: string | null | undefined
  // A refused bypass (settings, root) never reports Full access, so its plan keeps asking.
  let acceptedFullAccess = false
  return {
    reported: (reported) => {
      mode = reported
      acceptedFullAccess ||= reported === 'full-access'
    },
    stamp: (requestId, pickedFullAccess) => {
      inPlanAt.set(requestId, pickedFullAccess && acceptedFullAccess && mode === 'plan')
    },
    take: (requestId) => {
      const inPlan = inPlanAt.get(requestId) ?? false
      inPlanAt.delete(requestId)
      return inPlan
    },
    clear: () => inPlanAt.clear()
  }
}

export function claudePlanApprovesTool(toolName: string, inPlan: boolean): boolean {
  return inPlan && PLAN_APPROVED_TOOLS.has(toolName)
}
