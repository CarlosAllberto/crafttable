import type { DiffComment } from '../../../../../../shared/file-review/diff-comment-types'
import type { GlobalSettings } from '../../../../../../shared/settings/global-settings-types'
import { isMarkdownComment } from '../../../source-control/review/comments/diff-comment-compat'

export function isMarkdownReviewNotesEnabled(
  settings: Pick<GlobalSettings, 'markdownReviewToolsEnabled'> | null | undefined
): boolean {
  // Why: review notes are off in CraftTable; the add-note "+" must not appear on any file.
  void settings
  return false
}

/** Returns the input array itself when nothing is removed, keeping memoized consumers stable. */
export function withoutMarkdownReviewNotes(comments: DiffComment[]): DiffComment[] {
  return comments.some(isMarkdownComment)
    ? comments.filter((comment) => !isMarkdownComment(comment))
    : comments
}
