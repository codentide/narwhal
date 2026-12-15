import { useEffect } from 'react'
import { toast } from 'sonner'
import { isMainWindow } from '@/lib/workspace/ownership/window-ownership-identity'
import { useAppStore } from '@/store/index'
import { subscribeAppStoreKeys } from '@/store/use-app-store-keys'
import { selectExecutionHostDisplayLabel } from '@/runtime/hosts/display/execution-host-display-label'
import { probeWorkspacePortPageForTarget } from '@/lib/workspace-ports/workspace-port-scan-client'
import { openServerLoopbackInSystemBrowser } from '@/lib/workspace-ports/server-port-forward-open'
import { serverForwardsWorkspacePorts } from '@/lib/workspace-ports/server-port-forward-support'
import { browserUrlForPort } from '@/lib/workspace-ports/workspace-port-urls'
import { toRuntimeExecutionHostId } from '../../../../shared/execution-host/execution-host'
import type {
  WorkspacePort,
  WorkspacePortScanResult
} from '../../../../shared/workspace/ports/workspace-ports'
import { remotePortNoticeText } from './remote-port-notice-text'

const ENVIRONMENT_SCAN_KEY = /^environment:(.+):all$/
// A server still booting may answer "not a page" once; the 30s scan retries it this many times.
const MAX_PROBES = 3
const NOTICE_DURATION_MS = 20_000

type WorkspaceOwnedPort = Extract<WorkspacePort, { kind: 'workspace' }>

function portIdentity(port: WorkspacePort): string {
  return port.kind === 'workspace' ? `${port.port}|${port.owner.worktreeId}` : `${port.port}|`
}

/** Toasts when a paired server's workspace starts a web server, with Open forwarding its port. */
export function RemotePortNotices(): null {
  useEffect(() => {
    // Every window scans; one toast is enough.
    if (!isMainWindow()) {
      return
    }
    // Per scan key: identities already announced or present at the first scan (the baseline).
    const handled = new Map<string, Set<string>>()
    const probes = new Map<string, number>()
    const pending = new Set<string>()

    const announce = (environmentId: string, port: WorkspaceOwnedPort): void => {
      const host = selectExecutionHostDisplayLabel(
        useAppStore.getState(),
        toRuntimeExecutionHostId(environmentId)
      )
      toast(
        remotePortNoticeText('opened', {
          host,
          port: port.port,
          workspace: port.owner.displayName
        }),
        {
          duration: NOTICE_DURATION_MS,
          action: {
            label: remotePortNoticeText('open'),
            onClick: () =>
              void openServerLoopbackInSystemBrowser(
                browserUrlForPort(port),
                environmentId,
                port.owner.worktreeId
              )
          }
        }
      )
    }

    const check = (key: string, environmentId: string, port: WorkspaceOwnedPort): void => {
      const id = portIdentity(port)
      const probeId = `${key}|${id}`
      if (pending.has(probeId) || (probes.get(probeId) ?? 0) >= MAX_PROBES) {
        return
      }
      pending.add(probeId)
      probes.set(probeId, (probes.get(probeId) ?? 0) + 1)
      const advertisedHttps = port.advertisedUrl?.startsWith('https:') || port.protocol === 'https'
      probeWorkspacePortPageForTarget(
        { kind: 'environment', environmentId },
        { host: port.connectHost, port: port.port, protocol: advertisedHttps ? 'https' : 'http' }
      )
        .catch(() => ({ kind: 'not-page' as const }))
        .then((probe) => {
          pending.delete(probeId)
          // An older server can't probe; a URL its terminal printed is the best evidence of a page.
          const isPage = probe === null ? Boolean(port.advertisedUrl) : probe.kind === 'page'
          const seen = handled.get(key)
          if (!isPage || !seen || seen.has(id)) {
            return
          }
          seen.add(id)
          announce(environmentId, port)
        })
    }

    const onScans = (
      next: Record<string, WorkspacePortScanResult>,
      previous: Record<string, WorkspacePortScanResult> | undefined
    ): void => {
      for (const [key, scan] of Object.entries(next)) {
        if (scan === previous?.[key]) {
          continue
        }
        const environmentId = ENVIRONMENT_SCAN_KEY.exec(key)?.[1]
        if (!environmentId) {
          continue
        }
        const seen = handled.get(key)
        if (!seen) {
          // First scan of this host: what is already running never toasts.
          handled.set(key, new Set(scan.ports.map(portIdentity)))
          continue
        }
        for (const port of scan.ports) {
          if (
            port.kind === 'workspace' &&
            !seen.has(portIdentity(port)) &&
            serverForwardsWorkspacePorts(environmentId, port.owner.worktreeId)
          ) {
            check(key, environmentId, port)
          }
        }
      }
    }

    let previous = useAppStore.getState().workspacePortScansByKey
    onScans(previous, undefined)
    return subscribeAppStoreKeys(['workspacePortScansByKey'], () => {
      const next = useAppStore.getState().workspacePortScansByKey
      onScans(next, previous)
      previous = next
    })
  }, [])
  return null
}
