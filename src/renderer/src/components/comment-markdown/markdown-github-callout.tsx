import type React from 'react'
import {
  RiAlertLine,
  RiErrorWarningLine,
  RiInformationLine,
  RiLightbulbLine,
  RiMessageLine,
  type RemixiconComponentType
} from '@remixicon/react'
import { translate } from '@/i18n/i18n'
import { cn } from '@/lib/class-names'
import type { GitHubCalloutKind } from '../../../../shared/github/markdown/github-callouts'

const CALLOUT_PRESENTATIONS: Record<
  GitHubCalloutKind,
  {
    Icon: RemixiconComponentType
    label: () => string
    borderClassName: string
    titleClassName: string
  }
> = {
  note: {
    Icon: RiInformationLine,
    label: () => translate('components.markdown-callout.note', 'Note'),
    borderClassName: 'border-callout-note',
    titleClassName: 'text-callout-note'
  },
  tip: {
    Icon: RiLightbulbLine,
    label: () => translate('components.markdown-callout.tip', 'Tip'),
    borderClassName: 'border-status-success',
    titleClassName: 'text-status-success'
  },
  important: {
    Icon: RiMessageLine,
    label: () => translate('components.markdown-callout.important', 'Important'),
    borderClassName: 'border-callout-important',
    titleClassName: 'text-callout-important'
  },
  warning: {
    Icon: RiAlertLine,
    label: () => translate('components.markdown-callout.warning', 'Warning'),
    borderClassName: 'border-status-warning',
    titleClassName: 'text-status-warning-text'
  },
  caution: {
    Icon: RiErrorWarningLine,
    label: () => translate('components.markdown-callout.caution', 'Caution'),
    borderClassName: 'border-destructive',
    titleClassName: 'text-destructive'
  }
}

// Why: a <div>, not a <blockquote> — quote styles mute the body, and a callout's body is ordinary text.
export function MarkdownGitHubCallout({
  kind,
  title,
  icon,
  className,
  children,
  ...rest
}: {
  kind: GitHubCalloutKind
  /** Replaces the kind's own label (Note, Tip, ...). */
  title?: React.ReactNode
  icon?: React.ReactNode
  className?: string
  children?: React.ReactNode
} & Omit<React.HTMLAttributes<HTMLDivElement>, 'title'>): React.JSX.Element {
  const { Icon, label, borderClassName, titleClassName } = CALLOUT_PRESENTATIONS[kind]
  return (
    <div {...rest} role="note" data-callout={kind} className={cn(borderClassName, className)}>
      <div className={cn('flex items-center gap-1.5 font-medium', titleClassName)}>
        {icon ?? <Icon aria-hidden className="size-[1em] shrink-0" />}
        {title ?? label()}
      </div>
      {children}
    </div>
  )
}
