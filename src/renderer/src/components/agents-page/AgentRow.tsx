import { RiDeleteBinLine, RiFileCopyLine, RiFolderOpenLine, RiPencilLine } from '@remixicon/react'
import { toast } from 'sonner'
import { CommentMarkdownAsync } from '@/components/comment-markdown/comment-markdown-lazy'
import { useConfirmationDialog } from '@/components/dismiss/confirmation/confirmation-dialog-context'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { useTranslate } from '@/i18n/use-translate'
import { basename, dirname, joinPath } from '@/lib/path'
import { LOCAL_EXECUTION_HOST_ID } from '../../../../shared/execution-host/execution-host'
import type {
  AgentDefinition,
  AgentFolder
} from '../../../../shared/agent-definitions/agent-definition'

const withoutFrontmatter = (content: string): string =>
  content.replace(/^﻿?---\s*\n[\s\S]*?\n---\s*(?:\n|$)/, '')

export function AgentRow({
  agent,
  folders,
  open,
  onToggle,
  onEdit,
  onChanged
}: {
  agent: AgentDefinition
  folders: readonly AgentFolder[]
  open: boolean
  onToggle: () => void
  onEdit: () => void
  onChanged: () => void
}): React.JSX.Element {
  const t = useTranslate()
  const confirm = useConfirmationDialog()
  const scope = agent.project ?? t('components.agentsPage.global', 'Global')
  const copyTargets = folders.filter((folder) => folder.path !== dirname(agent.path))

  const copyContent = async (): Promise<void> => {
    await window.api.ui.writeClipboardText(agent.content)
    toast.success(t('components.agentsPage.copied', 'Agent copied'))
  }

  const copyTo = async (folder: AgentFolder): Promise<void> => {
    try {
      await window.api.agentDefinitions.save({
        path: joinPath(folder.path, basename(agent.path)),
        content: agent.content,
        create: true
      })
      toast.success(t('components.agentsPage.copiedTo', 'Agent copied'))
      onChanged()
    } catch (error) {
      console.error('Failed to copy agent:', error)
      toast.error(
        String(error).includes('EEXIST')
          ? t('components.agentsPage.exists', 'An agent with this name already exists there.')
          : t('components.agentsPage.saveError', 'Could not save the agent.')
      )
    }
  }

  const remove = async (): Promise<void> => {
    const confirmed = await confirm({
      title: t('components.agentsPage.deleteTitle', 'Delete {{name}}?', { name: agent.name }),
      description: t('components.agentsPage.deleteBody', 'The file goes to the Trash.'),
      confirmLabel: t('components.agentsPage.delete', 'Delete'),
      confirmVariant: 'destructive'
    })
    if (!confirmed) {
      return
    }
    try {
      await window.api.agentDefinitions.delete(agent.path)
      onChanged()
    } catch (error) {
      console.error('Failed to delete agent:', error)
      toast.error(t('components.agentsPage.deleteError', 'Could not delete the agent.'))
    }
  }

  return (
    <li>
      <button
        type="button"
        aria-haspopup="dialog"
        onClick={onToggle}
        className="rail-page-row-gutter flex w-full flex-col border-b border-border/50 py-2.5 text-left transition-colors hover:bg-accent/50 focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
      >
        <span className="flex w-full min-w-0 items-baseline justify-between gap-3">
          <span className="min-w-0 truncate text-sm font-medium">{agent.name}</span>
          <span className="shrink-0 text-[11px] text-muted-foreground">{scope}</span>
        </span>
        <span className="w-full min-w-0 truncate text-xs leading-5 text-muted-foreground">
          {agent.description}
        </span>
      </button>
      <Dialog open={open} onOpenChange={(next) => (next ? undefined : onToggle())}>
        <DialogContent className="gap-0 overflow-hidden p-0 sm:max-w-3xl">
          <DialogHeader className="space-y-1 border-b border-border py-4 pr-10 pl-5">
            <DialogTitle className="min-w-0 break-words text-base">{agent.name}</DialogTitle>
            <DialogDescription className="break-all text-xs">
              {scope}
              {' · '}
              {agent.path}
            </DialogDescription>
          </DialogHeader>
          <div className="scrollbar-sleek max-h-[60vh] space-y-4 overflow-y-auto px-5 py-4 text-sm">
            <p className="whitespace-pre-wrap leading-6">{agent.description}</p>
            <div className="border-t border-border pt-4">
              <CommentMarkdownAsync content={withoutFrontmatter(agent.content)} />
            </div>
          </div>
          <DialogFooter className="flex-wrap border-t border-border px-5 py-3">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() =>
                void window.api.shell.openInFileManager(agent.path, LOCAL_EXECUTION_HOST_ID)
              }
            >
              <RiFolderOpenLine />
              {t('components.agentsPage.reveal', 'Reveal file')}
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              className="mr-auto text-destructive hover:text-destructive"
              onClick={() => void remove()}
            >
              <RiDeleteBinLine />
              {t('components.agentsPage.delete', 'Delete')}
            </Button>
            <Button type="button" variant="ghost" size="sm" onClick={() => void copyContent()}>
              <RiFileCopyLine />
              {t('components.agentsPage.copy', 'Copy content')}
            </Button>
            {copyTargets.length > 0 ? (
              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button type="button" variant="ghost" size="sm">
                    <RiFileCopyLine />
                    {t('components.agentsPage.copyTo', 'Copy to…')}
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end">
                  {copyTargets.map((folder) => (
                    <DropdownMenuItem key={folder.path} onSelect={() => void copyTo(folder)}>
                      {folder.project ?? t('components.agentsPage.global', 'Global')}
                    </DropdownMenuItem>
                  ))}
                </DropdownMenuContent>
              </DropdownMenu>
            ) : null}
            <Button type="button" size="sm" onClick={onEdit}>
              <RiPencilLine />
              {t('components.agentsPage.edit', 'Edit')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </li>
  )
}
