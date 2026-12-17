import {
  RiEyeLine,
  RiGitCommitLine,
  RiGitPullRequestLine,
  RiListCheck2,
  RiShieldFlashLine,
  RiSmartphoneLine,
  type RemixiconComponentType
} from '@remixicon/react'
import type { EditorFileTabProps } from './editor-file-tab-props'

// Why: simulator tabs reuse this chrome with a synthetic path an icon theme would map to its file icon.
export function getEditorFileTabModeIcon(
  file: Pick<EditorFileTabProps['file'], 'mode' | 'language'>
): RemixiconComponentType | null {
  return file.mode === 'git-graph'
    ? RiGitCommitLine
    : file.mode === 'pull-request'
      ? RiGitPullRequestLine
      : file.mode === 'conflict-review'
        ? RiShieldFlashLine
        : file.mode === 'check-details'
          ? RiListCheck2
          : file.mode === 'diff'
            ? RiGitCommitLine
            : file.mode === 'markdown-preview'
              ? RiEyeLine
              : file.language === 'simulator'
                ? RiSmartphoneLine
                : null
}
