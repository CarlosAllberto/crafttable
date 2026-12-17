import { inspectPackageManagerSetupCandidate } from '../../../../shared/workspace-setup/setup-script-package-manager-suggestion'

/** `<package manager> run dev` (or `start`) from the workspace's package.json; null when it has neither. */
export async function detectDevCommand(
  readFile: (relativePath: string) => Promise<string | null>
): Promise<string | null> {
  const content = await readFile('package.json')
  let scripts: unknown
  try {
    const parsed: unknown = JSON.parse(content ?? '')
    scripts = typeof parsed === 'object' && parsed && 'scripts' in parsed ? parsed.scripts : null
  } catch {
    return null
  }
  if (typeof scripts !== 'object' || !scripts) {
    return null
  }
  const script = 'dev' in scripts ? 'dev' : 'start' in scripts ? 'start' : null
  if (!script) {
    return null
  }
  const candidate = await inspectPackageManagerSetupCandidate(readFile)
  return `${candidate?.setup.split(' ')[0] ?? 'npm'} run ${script}`
}
