import { spawn, type ChildProcess } from 'node:child_process'
import { readFile, rm, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { captureDescendantSnapshot } from '../../../pty/process-retirement/pty-descendant-termination'
import { LOCAL_EXECUTION_HOST_ID } from '../../../../shared/execution-host/execution-host'
import { getPtyIpc } from '../pty-host-bindings'
import { localProvider, resolvePtyExecutionHost } from '../provider/registry'

export const PROJECT_PAUSE_MAX_MS = 10 * 60_000
const WATCHDOG_GRACE_MS = 30_000
const PAUSE_LEDGER = join(tmpdir(), `crafttable-paused-processes-${process.getuid?.() ?? 0}.json`)

type PausedTree = { targets: number[]; timer: NodeJS.Timeout; watchdog: ChildProcess | null }

const paused = new Map<string, PausedTree>()
let leftoverResumed: Promise<void> | null = null

function signalAll(targets: readonly number[], signal: NodeJS.Signals): void {
  for (const target of targets) {
    try {
      process.kill(target, signal)
    } catch {}
  }
}

function persistLedger(): Promise<void> {
  const all = [...paused.values()].flatMap((entry) => entry.targets)
  return (
    all.length > 0
      ? writeFile(PAUSE_LEDGER, JSON.stringify(all))
      : rm(PAUSE_LEDGER, { force: true })
  ).catch(() => {})
}

/** A detached sleeper resumes the tree even if main is SIGKILLed or crashes. */
function spawnWatchdog(targets: readonly number[]): ChildProcess | null {
  try {
    const child = spawn(
      '/bin/sh',
      [
        '-c',
        'sleep "$0"; kill -CONT -- "$@" 2>/dev/null',
        String((PROJECT_PAUSE_MAX_MS + WATCHDOG_GRACE_MS) / 1000),
        ...targets.map(String)
      ],
      { detached: true, stdio: 'ignore' }
    )
    child.on('error', () => {})
    child.unref()
    return child
  } catch {
    return null
  }
}

async function localRootPid(ptyId: string): Promise<number | null> {
  if (resolvePtyExecutionHost(ptyId) !== LOCAL_EXECUTION_HOST_ID) {
    return null
  }
  const [info] = await localProvider.listProcesses({ ptyIds: [ptyId], targetOwnerOnly: true })
  // A WSL guest pid is not signalable from this host.
  return info?.id === ptyId && !info.wslDistro ? (info.rootProcessId ?? null) : null
}

export function resumePtyTrees(ptyIds: readonly string[]): void {
  for (const ptyId of ptyIds) {
    const entry = paused.get(ptyId)
    if (!entry) {
      continue
    }
    paused.delete(ptyId)
    clearTimeout(entry.timer)
    signalAll(entry.targets, 'SIGCONT')
    if (entry.watchdog?.pid) {
      try {
        process.kill(-entry.watchdog.pid, 'SIGKILL')
      } catch {}
    }
  }
  void persistLedger()
}

export function resumeAllPtyTrees(): void {
  resumePtyTrees([...paused.keys()])
}

/** Stops everything the PTY shell launched (not the shell itself, so Ctrl+C still works); POSIX only. */
export async function pausePtyTrees(ptyIds: readonly string[]): Promise<string[]> {
  if (process.platform === 'win32') {
    return []
  }
  await (leftoverResumed ??= resumeLeftoverPausedProcesses())
  const done: string[] = []
  for (const ptyId of ptyIds) {
    if (paused.has(ptyId)) {
      done.push(ptyId)
      continue
    }
    const root = await localRootPid(ptyId).catch(() => null)
    const snapshot = root ? await captureDescendantSnapshot(root) : null
    if (!snapshot || snapshot.descendants.length === 0) {
      continue
    }
    // Group signals also catch forks that race the snapshot; the shell's own group is never touched.
    const groups = new Set(snapshot.descendants.map((row) => row.pgid))
    groups.delete(snapshot.rootPgid ?? -1)
    const targets = [
      ...[...groups].filter((pgid) => pgid > 1).map((pgid) => -pgid),
      ...snapshot.descendants.map((row) => row.pid)
    ]
    const timer = setTimeout(() => resumePtyTrees([ptyId]), PROJECT_PAUSE_MAX_MS)
    timer.unref()
    paused.set(ptyId, { targets, timer, watchdog: spawnWatchdog(targets) })
    signalAll(targets, 'SIGSTOP')
    done.push(ptyId)
  }
  await persistLedger()
  return done
}

/** Anything a previous run left stopped is resumed before this one starts pausing. */
export async function resumeLeftoverPausedProcesses(): Promise<void> {
  try {
    const targets: unknown = JSON.parse(await readFile(PAUSE_LEDGER, 'utf8'))
    if (Array.isArray(targets)) {
      signalAll(
        targets.filter((target): target is number => Number.isInteger(target)),
        'SIGCONT'
      )
    }
  } catch {}
  await rm(PAUSE_LEDGER, { force: true }).catch(() => {})
}

export function installProjectPauseIpc(): void {
  const ipcMain = getPtyIpc()
  const validIds = (args: { ptyIds?: unknown }): string[] =>
    Array.isArray(args?.ptyIds)
      ? args.ptyIds
          .filter((id): id is string => typeof id === 'string' && id.length > 0)
          .slice(0, 16)
      : []
  ipcMain.removeHandler('pty:pauseProject')
  ipcMain.handle('pty:pauseProject', (_event, args: { ptyIds?: unknown }) =>
    pausePtyTrees(validIds(args))
  )
  ipcMain.removeHandler('pty:resumeProject')
  ipcMain.handle('pty:resumeProject', (_event, args: { ptyIds?: unknown }) => {
    resumePtyTrees(validIds(args))
  })
  process.once('exit', resumeAllPtyTrees)
  void (leftoverResumed ??= resumeLeftoverPausedProcesses())
}
