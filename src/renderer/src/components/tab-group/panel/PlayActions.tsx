import { useEffect, useState } from 'react'
import { RiArrowDownSLine, RiPauseLine, RiPlayLine } from '@remixicon/react'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Popover, PopoverContent, PopoverTrigger } from '@/components/ui/popover'
import { useTranslate } from '@/i18n/use-translate'
import { useAppStore } from '@/store'
import { TerminalPanelButton } from './TerminalPanelButton'
import {
  detectWorkspaceDevCommand,
  playCommandKey,
  playWorkspace
} from '@/lib/play/run-play-command'
import {
  resumeProjectNow,
  startProjectPauseController,
  useProjectPaused
} from '@/lib/play/project-pause'

export function PlayActions({ worktreeId }: { worktreeId: string }): React.JSX.Element {
  const t = useTranslate()
  const [open, setOpen] = useState(false)
  const [draft, setDraft] = useState('')
  const [detected, setDetected] = useState<string | null>(null)
  const playLabel = t('components.tabGroup.PlayActions.play', 'Run project')
  const editLabel = t('components.tabGroup.PlayActions.edit', 'Edit run command')
  const paused = useProjectPaused(worktreeId)
  const pausedLabel = t(
    'components.tabGroup.PlayActions.paused',
    'Project paused while an agent edits. Click to resume.'
  )

  useEffect(startProjectPauseController, [])

  const openEditor = (next: boolean): void => {
    setOpen(next)
    if (next) {
      const key = playCommandKey(worktreeId)
      setDraft(useAppStore.getState().settings?.playCommands?.[key] ?? '')
      void detectWorkspaceDevCommand(worktreeId).then(setDetected)
    }
  }

  const save = (event: React.FormEvent): void => {
    event.preventDefault()
    const { settings, updateSettings } = useAppStore.getState()
    const key = playCommandKey(worktreeId)
    const { [key]: _previous, ...others } = settings?.playCommands ?? {}
    const command = draft.trim()
    void updateSettings({ playCommands: command ? { ...others, [key]: command } : others })
    setOpen(false)
  }

  return (
    <div className="flex items-center">
      <TerminalPanelButton worktreeId={worktreeId} />
      {paused ? (
        <Button
          type="button"
          variant="ghost"
          size="icon-xs"
          aria-label={pausedLabel}
          title={pausedLabel}
          onClick={() => resumeProjectNow(worktreeId)}
        >
          <RiPauseLine className="size-3.5 text-muted-foreground" />
        </Button>
      ) : null}
      <Button
        type="button"
        variant="ghost"
        size="icon-xs"
        aria-label={playLabel}
        title={playLabel}
        onClick={() =>
          void playWorkspace(worktreeId).then((outcome) => {
            if (outcome === 'no-command') {
              openEditor(true)
            }
          })
        }
      >
        <RiPlayLine className="size-3.5" />
      </Button>
      <Popover open={open} onOpenChange={openEditor}>
        <PopoverTrigger asChild>
          <Button
            type="button"
            variant="ghost"
            size="icon-xs"
            aria-label={editLabel}
            title={editLabel}
          >
            <RiArrowDownSLine className="size-3" />
          </Button>
        </PopoverTrigger>
        <PopoverContent side="bottom" align="end" className="w-80 p-3">
          <form className="flex flex-col gap-2" onSubmit={save}>
            <label className="text-xs font-medium" htmlFor="play-command">
              {editLabel}
            </label>
            <Input
              id="play-command"
              autoFocus
              value={draft}
              onChange={(event) => setDraft(event.target.value)}
              placeholder={
                detected ?? t('components.tabGroup.PlayActions.none', 'No dev script found')
              }
            />
            <p className="text-xs text-muted-foreground">
              {t(
                'components.tabGroup.PlayActions.hint',
                'Leave empty to use the dev script from package.json.'
              )}
            </p>
            <Button type="submit" size="sm" className="self-end">
              {t('components.tabGroup.PlayActions.save', 'Save')}
            </Button>
          </form>
        </PopoverContent>
      </Popover>
    </div>
  )
}
