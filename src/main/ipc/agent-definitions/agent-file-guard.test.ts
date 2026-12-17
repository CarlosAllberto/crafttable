import { mkdir, mkdtemp, rm, symlink, writeFile } from 'node:fs/promises'
import { tmpdir } from 'node:os'
import { join } from 'node:path'
import { afterEach, beforeEach, expect, it } from 'vitest'
import { isAgentFile } from './agent-file-guard'

let base: string
let root: string
beforeEach(async () => {
  base = await mkdtemp(join(tmpdir(), 'agent-guard-'))
  root = join(base, 'repo')
  await mkdir(join(root, '.claude', 'agents'), { recursive: true })
})
afterEach(async () => {
  await rm(base, { recursive: true, force: true })
})

it('only allows markdown files that stay inside the agents folder', async () => {
  const agents = join(root, '.claude', 'agents')
  expect(await isAgentFile(join(agents, 'new.md'), root, true)).toBe(true)
  expect(await isAgentFile(join(agents, '..', 'settings.md'), root, true)).toBe(false)
  expect(await isAgentFile(join(agents, 'run.sh'), root, true)).toBe(false)

  await writeFile(join(base, 'secret.md'), 'x')
  await symlink(join(base, 'secret.md'), join(agents, 'link.md'))
  await symlink(join(base, 'missing.md'), join(agents, 'dangling.md'))
  expect(await isAgentFile(join(agents, 'link.md'), root, true)).toBe(false)
  expect(await isAgentFile(join(agents, 'dangling.md'), root, true)).toBe(false)
})
