import type { editor } from 'monaco-editor'
import { monaco } from '@/lib/editor/monaco/monaco-setup'

export type GutterHunk = { start: number; end: number; oldLines: string[]; newLines: string[] }

const HIDE_DELAY_MS = 150

function codeBlock(kind: 'old' | 'new', lines: string[]): HTMLElement {
  const block = document.createElement('div')
  block.className = `orca-git-hunk-block orca-git-hunk-${kind}`
  const sign = kind === 'old' ? '-' : '+'
  for (const text of lines) {
    const row = document.createElement('div')
    row.className = 'orca-git-hunk-line'
    row.textContent = `${sign} ${text.replace(/\r?\n$/, '')}`
    block.append(row)
  }
  return block
}

/** A hover card under a changed hunk: the HEAD lines first, the current lines below. */
export function createGutterHunkPopup(ed: editor.IStandaloneCodeEditor): {
  show: (hunk: GutterHunk) => void
  scheduleHide: () => void
  dispose: () => void
} {
  const node = document.createElement('div')
  node.className = 'orca-git-hunk-popup'
  node.addEventListener(
    'wheel',
    (event) => {
      if (node.scrollHeight <= node.clientHeight) {
        return
      }
      const delta =
        event.deltaY *
        (event.deltaMode === WheelEvent.DOM_DELTA_LINE
          ? 16
          : event.deltaMode === WheelEvent.DOM_DELTA_PAGE
            ? node.clientHeight
            : 1)
      node.scrollTop += delta
      event.preventDefault()
      event.stopPropagation()
    },
    { passive: false }
  )
  let anchorLine: number | null = null
  let shownHunk: GutterHunk | null = null
  let hideTimer: ReturnType<typeof setTimeout> | null = null
  let pointerOverPopup = false

  const widget: editor.IContentWidget = {
    allowEditorOverflow: true,
    getId: () => 'orca.gitGutterHunkPopup',
    getDomNode: () => node,
    getPosition: () =>
      anchorLine === null
        ? null
        : {
            position: { lineNumber: anchorLine, column: 1 },
            preference: [
              monaco.editor.ContentWidgetPositionPreference.BELOW,
              monaco.editor.ContentWidgetPositionPreference.ABOVE
            ]
          }
  }
  ed.addContentWidget(widget)

  const cancelHide = (): void => {
    if (hideTimer) {
      clearTimeout(hideTimer)
      hideTimer = null
    }
  }
  const hide = (): void => {
    cancelHide()
    shownHunk = null
    anchorLine = null
    node.replaceChildren()
    ed.layoutContentWidget(widget)
  }
  const scheduleHide = (): void => {
    if (pointerOverPopup) {
      return
    }
    cancelHide()
    hideTimer = setTimeout(hide, HIDE_DELAY_MS)
  }
  node.addEventListener('mouseenter', () => {
    pointerOverPopup = true
    cancelHide()
  })
  node.addEventListener('mouseleave', () => {
    pointerOverPopup = false
    scheduleHide()
  })

  return {
    show: (hunk) => {
      cancelHide()
      if (hunk === shownHunk) {
        return
      }
      shownHunk = hunk
      anchorLine = hunk.end
      node.replaceChildren(
        ...(hunk.oldLines.length > 0 ? [codeBlock('old', hunk.oldLines)] : []),
        ...(hunk.newLines.length > 0 ? [codeBlock('new', hunk.newLines)] : [])
      )
      ed.layoutContentWidget(widget)
    },
    scheduleHide,
    dispose: () => {
      cancelHide()
      ed.removeContentWidget(widget)
    }
  }
}
