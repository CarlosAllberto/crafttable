import { useEffect } from 'react'
import { diffArrays } from 'diff'
import type { editor } from 'monaco-editor'
import { useAppStore } from '@/store/index'
import { getRuntimeGitBlame } from '@/runtime/source-control/git/runtime-git-blame-client'
import { canUseChangesModeForFile } from '../view-mode/editor-panel-file-mode'
import { openFileIndex } from '@/store/slices/editor/tabs/workspace-editor-files'
import { splitBlameLines } from './blame-line-mapping'
import { resolveGitBlameTarget } from './git-blame-target'

const DIFF_TIMEOUT_MS = 50
const RECOMPUTE_DELAY_MS = 150

type GutterKind = 'added' | 'modified' | 'deleted'

function gutterLines(headLines: string[], bufferLines: string[]): Map<number, GutterKind> {
  const marks = new Map<number, GutterKind>()
  const changes = diffArrays(headLines, bufferLines, { timeout: DIFF_TIMEOUT_MS })
  if (!changes) {
    return marks
  }
  let line = 1
  let pendingRemoved = 0
  for (const change of changes) {
    if (change.removed) {
      pendingRemoved = change.count
    } else if (change.added) {
      const kind: GutterKind = pendingRemoved > 0 ? 'modified' : 'added'
      for (let i = 0; i < change.count; i++) {
        marks.set(line + i, kind)
      }
      line += change.count
      pendingRemoved = 0
    } else {
      if (pendingRemoved > 0) {
        marks.set(line, 'deleted')
        pendingRemoved = 0
      }
      line += change.count
    }
  }
  if (pendingRemoved > 0) {
    marks.set(Math.max(1, line - 1), 'deleted')
  }
  return marks
}

/** VS Code-style change bars beside the line numbers, diffed live against HEAD. */
// shortcut: reuses the blame read for HEAD text, one git read per HEAD move; swap for a dedicated show if it gets heavy.
export function useMonacoGitGutter(params: {
  mountedEditor: editor.IStandaloneCodeEditor | null
  fileId: string
  passiveMirror: boolean | undefined
}): void {
  const { mountedEditor, fileId, passiveMirror } = params
  const eligible = useAppStore((state) => {
    const file = openFileIndex(state.openFiles).get(fileId)
    return !!file && canUseChangesModeForFile(file)
  })
  const enabled = eligible && !passiveMirror

  useEffect(() => {
    const ed = mountedEditor
    if (!ed || !enabled) {
      return
    }
    const decorations = ed.createDecorationsCollection()
    let headLines: string[] | null = null
    let disposed = false
    let timer: ReturnType<typeof setTimeout> | null = null
    let generation = 0
    let headKey: string | null = null

    const render = (): void => {
      const model = ed.getModel()
      if (!model || !headLines) {
        decorations.clear()
        return
      }
      const marks = gutterLines(headLines, model.getLinesContent())
      decorations.set(
        [...marks].map(([line, kind]) => ({
          range: { startLineNumber: line, startColumn: 1, endLineNumber: line, endColumn: 1 },
          options: { isWholeLine: true, linesDecorationsClassName: `orca-git-gutter-${kind}` }
        }))
      )
    }

    const load = (): void => {
      generation += 1
      const current = generation
      const state = useAppStore.getState()
      const file = openFileIndex(state.openFiles).get(fileId)
      const target = file ? resolveGitBlameTarget(state, file) : null
      headKey = target?.git.worktreeId ?? null
      if (!target) {
        headLines = null
        render()
        return
      }
      void getRuntimeGitBlame(target.git, target.relativePath).then((result) => {
        if (disposed || current !== generation) {
          return
        }
        headLines = result.kind === 'ready' ? splitBlameLines(result.headText) : null
        render()
      })
    }

    const content = ed.onDidChangeModelContent(() => {
      if (timer) {
        clearTimeout(timer)
      }
      timer = setTimeout(render, RECOMPUTE_DELAY_MS)
    })
    const unsubscribe = useAppStore.subscribe((state, previous) => {
      if (
        headKey &&
        state.gitStatusHeadByWorktree[headKey] !== previous.gitStatusHeadByWorktree[headKey]
      ) {
        load()
      }
    })
    load()
    return () => {
      disposed = true
      if (timer) {
        clearTimeout(timer)
      }
      content.dispose()
      unsubscribe()
      decorations.clear()
    }
  }, [mountedEditor, enabled, fileId])
}
