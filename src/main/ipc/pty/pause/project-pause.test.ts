import { spawn, execFileSync, type ChildProcess } from 'node:child_process'
import { afterEach, describe, expect, it, vi } from 'vitest'

const state = vi.hoisted(() => ({ rootPid: 0 }))

vi.mock('../provider/registry', () => ({
  resolvePtyExecutionHost: () => 'local',
  localProvider: {
    listProcesses: async () => [{ id: 'pty-1', rootProcessId: state.rootPid, cwd: '', title: '' }]
  }
}))

import { pausePtyTrees, resumeAllPtyTrees } from './project-pause'

const stat = (pid: number): string =>
  execFileSync('ps', ['-o', 'stat=', '-p', String(pid)])
    .toString()
    .trim()
const sleep = (ms: number): Promise<void> => new Promise((resolve) => setTimeout(resolve, ms))
let shell: ChildProcess | null = null

afterEach(() => {
  resumeAllPtyTrees()
  shell?.kill('SIGKILL')
})

describe.skipIf(process.platform === 'win32')('project pause', () => {
  it('stops the shell descendants, never the shell, and resume always restores them', async () => {
    shell = spawn('/bin/sh', ['-c', 'sleep 60 & sleep 60 & wait'], { stdio: 'ignore' })
    state.rootPid = shell.pid!
    await sleep(300)
    expect(await pausePtyTrees(['pty-1'])).toEqual(['pty-1'])
    expect(stat(shell.pid!)).not.toMatch(/T/)
    const children = execFileSync('pgrep', ['-P', String(shell.pid)])
      .toString()
      .trim()
      .split('\n')
    expect(children).toHaveLength(2)
    for (const pid of children) {
      expect(stat(Number(pid))).toMatch(/T/)
    }
    resumeAllPtyTrees()
    await sleep(100)
    for (const pid of children) {
      expect(stat(Number(pid))).not.toMatch(/T/)
    }
  })
})
