import { lstat, realpath } from 'node:fs/promises'
import { basename, dirname, isAbsolute, join, relative, resolve, sep } from 'node:path'

function isWithin(parent: string, child: string): boolean {
  const rel = relative(parent, child)
  return rel !== '' && rel !== '..' && !rel.startsWith(`..${sep}`) && !isAbsolute(rel)
}

/** Real location of a path that may not exist yet; a dangling link is refused. */
async function realTarget(path: string): Promise<string> {
  try {
    return await realpath(path)
  } catch (error) {
    if (await lstat(path).catch(() => null)) {
      throw error
    }
    const parent = dirname(path)
    return parent === path ? path : join(await realTarget(parent), basename(path))
  }
}

/** `root` is a home or project folder; `untrusted` also stops links that leave it (a cloned repo). */
export async function isAgentFile(
  path: string,
  root: string,
  untrusted: boolean
): Promise<boolean> {
  const target = resolve(path)
  if (!target.endsWith('.md') || !isWithin(join(resolve(root), '.claude', 'agents'), target)) {
    return false
  }
  if (!untrusted) {
    return true
  }
  try {
    return isWithin(await realpath(root), await realTarget(target))
  } catch {
    return false
  }
}
