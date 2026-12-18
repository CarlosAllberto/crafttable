import { readFile, stat } from 'node:fs/promises'
import { basename, join } from 'node:path'
import type { DiscoveredSkill, SkillSourceKind } from '../../../shared/skills/discovery/skills'

const MAX_SKILL_LOCK_BYTES = 2 * 1024 * 1024

export function parseExternalSkillLockNames(raw: string): ReadonlySet<string> {
  if (Buffer.byteLength(raw, 'utf8') > MAX_SKILL_LOCK_BYTES) {
    return new Set()
  }
  let parsed: unknown
  try {
    parsed = JSON.parse(raw)
  } catch {
    return new Set()
  }
  if (!parsed || typeof parsed !== 'object' || Array.isArray(parsed)) {
    return new Set()
  }
  const skills = (parsed as { skills?: unknown }).skills
  if (!skills || typeof skills !== 'object' || Array.isArray(skills)) {
    return new Set()
  }
  const names = new Set<string>()
  for (const [key, entry] of Object.entries(skills)) {
    const normalized = key.trim().toLowerCase()
    if (normalized && entry && typeof entry === 'object' && !Array.isArray(entry)) {
      names.add(normalized)
    }
  }
  return names
}

export async function readExternalSkillLockNames(homeDir: string): Promise<ReadonlySet<string>> {
  const lockPath = join(homeDir, '.agents', '.skill-lock.json')
  try {
    const info = await stat(lockPath)
    if (!info.isFile() || info.size > MAX_SKILL_LOCK_BYTES) {
      return new Set()
    }
    return parseExternalSkillLockNames(await readFile(lockPath, 'utf8'))
  } catch {
    return new Set()
  }
}

export function isExternallyInstalledSkill(
  skill: Pick<DiscoveredSkill, 'sourceKind' | 'name' | 'directoryPath'>,
  lockedNames: ReadonlySet<string>,
  pathApi: { basename: (value: string) => string } = { basename }
): boolean {
  if (skill.sourceKind !== 'home' || lockedNames.size === 0) {
    return false
  }
  const folderName = pathApi.basename(skill.directoryPath).trim().toLowerCase()
  const skillName = skill.name.trim().toLowerCase()
  return lockedNames.has(folderName) || lockedNames.has(skillName)
}

export async function markExternallyInstalledSkills<T extends DiscoveredSkill>(
  homeDir: string,
  skills: T[],
  sourceKinds?: readonly SkillSourceKind[]
): Promise<T[]> {
  if (sourceKinds?.length && !sourceKinds.includes('home')) {
    return skills
  }
  const lockedNames = await readExternalSkillLockNames(homeDir)
  if (lockedNames.size === 0) {
    return skills
  }
  return skills.map((skill) =>
    isExternallyInstalledSkill(skill, lockedNames) ? { ...skill, externallyInstalled: true } : skill
  )
}
