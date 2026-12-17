import { describe, expect, it } from 'vitest'
import { detectDevCommand } from './detect-dev-command'

const files = (entries: Record<string, string>) => async (path: string) => entries[path] ?? null

describe('detectDevCommand', () => {
  it('runs dev or start with the project package manager', async () => {
    await expect(
      detectDevCommand(
        files({ 'package.json': '{"scripts":{"dev":"vite"}}', 'pnpm-lock.yaml': 'x' })
      )
    ).resolves.toBe('pnpm run dev')
    await expect(
      detectDevCommand(files({ 'package.json': '{"scripts":{"start":"node ."}}' }))
    ).resolves.toBe('npm run start')
    await expect(detectDevCommand(files({ 'package.json': '{}' }))).resolves.toBeNull()
  })
})
