import { mkdir, readFile, rename, writeFile } from 'node:fs/promises'
import path from 'node:path'
import {
  BroadcastChannel,
  isMainThread,
  receiveMessageOnPort,
  type MessagePort
} from 'node:worker_threads'

// Chats whose conversation was handed back to a terminal: they own it no more and never start again.
// Upstream checks ownership inside the journal SQL worker thread, which shares no memory with main.
// Main owns the set and the file; workers get a snapshot through the environment they copy at spawn
// and every later change over a BroadcastChannel, drained synchronously so no check reads the disk.
export const NARWHAL_CEDED_CHATS_FILE_NAME = 'narwhal-ceded-chats.json'
const SNAPSHOT_ENV = 'NARWHAL_CEDED_CHATS_SNAPSHOT'
const CHANNEL_NAME = 'narwhal-ceded-chats'

type CededChatsMessage =
  | { type: 'mark' | 'unmark'; id: string }
  | { type: 'snapshot'; ids: string[] }
  | { type: 'request' }

const ceded = new Set<string>()
// Ids unmarked while the file was still loading, so the late merge cannot bring them back.
const unmarkedBeforeLoad = new Set<string>()
let file: string | null = null
let loaded = false
let generation = 0
// Loads and writes run one after another; a write never lands before the load it must merge with.
let queue: Promise<void> = Promise.resolve()

const channel = new BroadcastChannel(CHANNEL_NAME)
channel.unref()

function post(message: CededChatsMessage): void {
  try {
    channel.postMessage(message)
  } catch {
    // A closed channel only costs workers their live updates.
  }
}

function publishSnapshotEnv(): void {
  // Workers spawned from now on start with the current set.
  process.env[SNAPSHOT_ENV] = JSON.stringify([...ceded])
}

function asCededChatsMessage(data: unknown): CededChatsMessage | null {
  if (typeof data !== 'object' || data === null || !('type' in data)) {
    return null
  }
  if (data.type === 'request') {
    return { type: 'request' }
  }
  if (
    (data.type === 'mark' || data.type === 'unmark') &&
    'id' in data &&
    typeof data.id === 'string'
  ) {
    return { type: data.type, id: data.id }
  }
  if (data.type === 'snapshot' && 'ids' in data && Array.isArray(data.ids)) {
    return { type: 'snapshot', ids: data.ids.filter((id): id is string => typeof id === 'string') }
  }
  return null
}

function applyMessage(message: CededChatsMessage | null): void {
  if (!message) {
    return
  }
  if (message.type === 'mark') {
    ceded.add(message.id)
  } else if (message.type === 'unmark') {
    ceded.delete(message.id)
  } else if (message.type === 'snapshot') {
    ceded.clear()
    for (const id of message.ids) {
      ceded.add(id)
    }
  }
}

function drainWorkerMessages(): void {
  try {
    for (;;) {
      // oxlint-disable-next-line typescript/consistent-type-assertions -- SAFETY: Node accepts a BroadcastChannel here (since 15.4); only its typings omit it.
      const received = receiveMessageOnPort(channel as unknown as MessagePort)
      if (!received) {
        return
      }
      applyMessage(asCededChatsMessage(received.message))
    }
  } catch {
    // Runtimes that cannot drain a BroadcastChannel synchronously rely on the listener alone.
  }
}

function readSnapshotEnv(): void {
  try {
    const parsed: unknown = JSON.parse(process.env[SNAPSHOT_ENV] ?? '[]')
    if (Array.isArray(parsed)) {
      for (const id of parsed) {
        if (typeof id === 'string') {
          ceded.add(id)
        }
      }
    }
  } catch {
    // No usable snapshot: the request below fills the set.
  }
}

function defaultFile(): string | null {
  // Upstream exports the profile directory at startup, before any chat can start.
  const userData = process.env.ORCA_USER_DATA_PATH
  return userData ? path.join(userData, NARWHAL_CEDED_CHATS_FILE_NAME) : null
}

async function loadFile(source: string, forGeneration: number): Promise<void> {
  let parsed: unknown = null
  try {
    parsed = JSON.parse(await readFile(source, 'utf8'))
  } catch {
    // Missing or unreadable: nothing was ceded.
  }
  // A newer configure superseded this file.
  if (forGeneration !== generation) {
    return
  }
  if (Array.isArray(parsed)) {
    for (const id of parsed) {
      if (typeof id === 'string' && !unmarkedBeforeLoad.has(id)) {
        ceded.add(id)
      }
    }
  }
  unmarkedBeforeLoad.clear()
  loaded = true
  publishSnapshotEnv()
  post({ type: 'snapshot', ids: [...ceded] })
}

async function persist(target: string): Promise<void> {
  await mkdir(path.dirname(target), { recursive: true })
  const temp = `${target}.${process.pid}.tmp`
  await writeFile(temp, JSON.stringify([...ceded]))
  await rename(temp, target)
}

function enqueue(task: () => Promise<void>): void {
  queue = queue.then(task).catch((error: unknown) => {
    console.error('[narwhal-ceded-chats] could not persist', error)
  })
}

function startLoad(source: string): void {
  file = source
  loaded = false
  generation += 1
  const forGeneration = generation
  enqueue(() => loadFile(source, forGeneration))
}

/** Points the set at its file and starts loading it; await the settle promise to know it is in. */
export function configureNarwhalCededChats(filePath: string): void {
  if (!isMainThread) {
    return
  }
  if (filePath === file) {
    return
  }
  ceded.clear()
  unmarkedBeforeLoad.clear()
  startLoad(filePath)
}

/** Resolves once the file is loaded and every write queued so far has landed. */
export function narwhalCededChatsSettled(): Promise<void> {
  return queue
}

if (isMainThread) {
  channel.onmessage = (event: { data: unknown }) => {
    if (asCededChatsMessage(event.data)?.type === 'request') {
      post({ type: 'snapshot', ids: [...ceded] })
    }
  }
  const initial = defaultFile()
  if (initial) {
    startLoad(initial)
  }
} else {
  readSnapshotEnv()
  // The listener covers an idle worker; the synchronous drain covers one busy running a check.
  channel.onmessage = (event: { data: unknown }) => applyMessage(asCededChatsMessage(event.data))
  post({ type: 'request' })
}

export function isNarwhalCededChat(sessionId: string): boolean {
  if (!isMainThread) {
    drainWorkerMessages()
  }
  return ceded.has(sessionId)
}

export function markNarwhalCededChat(sessionId: string): void {
  ceded.add(sessionId)
  unmarkedBeforeLoad.delete(sessionId)
  change({ type: 'mark', id: sessionId })
}

export function unmarkNarwhalCededChat(sessionId: string): void {
  if (!loaded) {
    unmarkedBeforeLoad.add(sessionId)
  }
  if (ceded.delete(sessionId) || !loaded) {
    change({ type: 'unmark', id: sessionId })
  }
}

function change(message: CededChatsMessage): void {
  if (!isMainThread) {
    return
  }
  publishSnapshotEnv()
  post(message)
  const target = file
  if (target) {
    enqueue(() => persist(target))
  }
}
