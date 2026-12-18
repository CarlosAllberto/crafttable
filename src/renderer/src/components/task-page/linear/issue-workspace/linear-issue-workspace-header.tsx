import React from 'react'
import {
  RiAddLine,
  RiArrowDownSLine,
  RiArrowLeftSLine,
  RiArrowRightLine,
  RiArrowRightSLine,
  RiCloseLine,
  RiExternalLinkLine,
  RiFileCopyLine,
  RiFolderOpenLine,
  RiLoader4Line
} from '@remixicon/react'

import { LinearIcon } from '@/components/icons/LinearIcon'
import { Button } from '@/components/ui/button'
import { ButtonGroup } from '@/components/ui/button-group'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipTrigger } from '@/components/ui/tooltip'
import { useTranslate } from '@/i18n/use-translate'
import { cn } from '@/lib/class-names'
import type { LinearIssue } from '../../../../../../shared/linear/issue-types'
import { copyLinearIssueText } from './linear-issue-clipboard'
import { openAppHttpLink } from '@/lib/browser/navigation/app-http-link-open'

export function LinearIssueWorkspaceHeader({
  issue,
  issueLoading,
  attachedWorkspace,
  variant,
  backLabel,
  onClose,
  onOpenOrUseIssue,
  onUseIssue
}: {
  issue: LinearIssue
  issueLoading: boolean
  attachedWorkspace: boolean
  variant: 'sheet' | 'page'
  backLabel: string
  onClose: () => void
  onOpenOrUseIssue: () => void
  onUseIssue: () => void
}): React.JSX.Element {
  const t = useTranslate()
  const isPage = variant === 'page'
  const buttonSize = isPage ? 'toolbar' : 'sm'
  const iconButtonSize = isPage ? 'icon-toolbar' : 'icon-sm'
  return (
    <header
      data-rail-page-header={isPage ? '' : undefined}
      className={cn(
        'flex flex-none items-center justify-between gap-4 border-b border-border/60 px-5',
        isPage ? 'h-9' : 'h-[61px]'
      )}
    >
      <div className="flex min-w-0 items-center gap-2 text-sm text-muted-foreground">
        {isPage ? (
          <Button
            type="button"
            variant="ghost"
            size="toolbar"
            onClick={onClose}
            className="-ml-2 shrink-0 gap-1.5"
            aria-label={backLabel}
          >
            <RiArrowLeftSLine className="size-4" />
            {backLabel}
          </Button>
        ) : null}
        <LinearIcon className="size-4 shrink-0 text-muted-foreground" />
        <span className="truncate font-medium text-foreground">
          {issue.workspaceName ?? t('auto.components.LinearIssueWorkspace.65239a714b', 'Linear')}
        </span>
        <RiArrowRightSLine className="size-3.5 shrink-0" />
        <span className="shrink-0">
          {t('auto.components.LinearIssueWorkspace.f63ef94ea8', 'Issues')}
        </span>
        <RiArrowRightSLine className="size-3.5 shrink-0" />
        <span className="shrink-0 font-mono">{issue.identifier}</span>
        <span className="min-w-0 truncate font-medium text-foreground">{issue.title}</span>
        {issueLoading ? <RiLoader4Line className="size-3.5 shrink-0 animate-spin" /> : null}
      </div>
      <div className="flex shrink-0 items-center gap-1">
        <span className="hidden px-2 text-sm text-muted-foreground md:inline">2 / 17</span>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size={iconButtonSize}
              onClick={() => void copyLinearIssueText(issue.url, 'url')}
              aria-label={t('auto.components.LinearIssueWorkspace.97c19a84f1', 'Copy Linear URL')}
            >
              <RiFileCopyLine className="size-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom" sideOffset={6}>
            {t('auto.components.LinearIssueWorkspace.9a9a884236', 'Copy URL')}
          </TooltipContent>
        </Tooltip>
        <Tooltip>
          <TooltipTrigger asChild>
            <Button
              type="button"
              variant="ghost"
              size={iconButtonSize}
              onClick={(event) => openAppHttpLink(issue.url, { event })}
              aria-label={t('auto.components.LinearIssueWorkspace.openOnLinear', 'Open on Linear')}
            >
              <RiExternalLinkLine className="size-4" />
            </Button>
          </TooltipTrigger>
          <TooltipContent side="bottom" sideOffset={6}>
            {t('auto.components.LinearIssueWorkspace.openOnLinear', 'Open on Linear')}
          </TooltipContent>
        </Tooltip>
        {attachedWorkspace ? (
          <DropdownMenu modal={false}>
            <ButtonGroup>
              <Button
                type="button"
                size={buttonSize}
                onClick={onOpenOrUseIssue}
                className="gap-1.5 whitespace-nowrap"
                aria-label={t(
                  'auto.components.LinearIssueWorkspace.openAttachedWorkspace',
                  'Open workspace attached to issue'
                )}
              >
                <RiFolderOpenLine className="size-3.5" />
                {t('auto.components.LinearIssueWorkspace.openWorkspace', 'Open workspace')}
              </Button>
              <DropdownMenuTrigger asChild>
                <Button
                  type="button"
                  size={iconButtonSize}
                  aria-label={t(
                    'auto.components.LinearIssueWorkspace.moreWorkspaceActions',
                    'More issue workspace actions'
                  )}
                >
                  <RiArrowDownSLine className="size-3.5" />
                </Button>
              </DropdownMenuTrigger>
            </ButtonGroup>
            <DropdownMenuContent align="end">
              <DropdownMenuItem onSelect={onUseIssue}>
                <RiAddLine className="size-4" />
                {t('auto.components.LinearIssueWorkspace.startNewWorkspace', 'Start new workspace')}
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        ) : (
          <Button
            type="button"
            size={buttonSize}
            onClick={onOpenOrUseIssue}
            className="gap-1.5 whitespace-nowrap"
            aria-label={t(
              'auto.components.LinearIssueWorkspace.30a7f56c0a',
              'Start workspace from issue'
            )}
          >
            {t('auto.components.LinearIssueWorkspace.e1e0a9bca9', 'Start workspace')}
            <RiArrowRightLine className="size-3.5" />
          </Button>
        )}
        {variant === 'sheet' ? (
          <Tooltip>
            <TooltipTrigger asChild>
              <Button
                variant="ghost"
                size="icon-sm"
                onClick={onClose}
                aria-label={t(
                  'auto.components.LinearIssueWorkspace.7a4997d8bb',
                  'Close Linear issue preview'
                )}
              >
                <RiCloseLine className="size-4" />
              </Button>
            </TooltipTrigger>
            <TooltipContent side="bottom" sideOffset={6}>
              {t('auto.components.LinearIssueWorkspace.df4c86ed12', 'Close')}
            </TooltipContent>
          </Tooltip>
        ) : null}
      </div>
    </header>
  )
}
