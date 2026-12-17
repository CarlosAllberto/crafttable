import {
  RiAlarmWarningLine,
  RiAlertLine,
  RiBookOpenLine,
  RiBrushLine,
  RiCloseCircleLine,
  RiErrorWarningLine,
  RiFileAddLine,
  RiFileCheckLine,
  RiFileCopy2Line,
  RiFileForbidLine,
  RiFileReduceLine,
  RiFileWarningLine,
  RiFoldersLine,
  RiGitCommitLine,
  RiIndeterminateCircleLine,
  RiInformationLine,
  RiLink,
  RiMessage2Line,
  RiMessageLine,
  RiNodeTree,
  RiPlugLine,
  RiRobotLine,
  RiRouteLine,
  RiSearchLine,
  RiSettings3Line,
  RiShieldCheckLine,
  RiShieldFlashLine,
  RiShieldLine,
  RiStackLine,
  RiToolsLine,
  RiUserLine,
  type RemixiconComponentType
} from '@remixicon/react'
import React from 'react'
import type { Components } from 'react-markdown'
import type { CommentMarkdownExtension } from '@/components/comment-markdown/CommentMarkdown'
import { compactCommentMarkdownComponents } from '@/components/comment-markdown/comment-markdown-element-renderers'
import {
  isMermaidPre,
  renderMermaidFence
} from '@/components/comment-markdown/comment-mermaid-fence'

const icons = new Map<string, RemixiconComponentType>([
  ['book-open', RiBookOpenLine],
  ['bot', RiRobotLine],
  ['brush-cleaning', RiBrushLine],
  ['ci-failure', RiCloseCircleLine],
  ['clock-alert', RiAlarmWarningLine],
  ['cog', RiSettings3Line],
  ['common-learnings', RiBookOpenLine],
  ['file-minus-corner', RiFileReduceLine],
  ['file-no-changes', RiFileCheckLine],
  ['file-plus-corner', RiFileAddLine],
  ['file-similar', RiFileCopy2Line],
  ['file-too-large', RiFileWarningLine],
  ['file-unavailable', RiFileForbidLine],
  ['folders', RiFoldersLine],
  ['git-commit-horizontal', RiGitCommitLine],
  ['individual-learning', RiUserLine],
  ['info', RiInformationLine],
  ['layers-plus', RiStackLine],
  ['learnings', RiBookOpenLine],
  ['linked-repositories', RiLink],
  ['message-square-more', RiMessage2Line],
  ['message-square-off', RiMessageLine],
  ['message-square-x', RiMessageLine],
  ['network', RiNodeTree],
  ['plug', RiPlugLine],
  ['review-details', RiSearchLine],
  ['route', RiRouteLine],
  ['shield-plus', RiShieldLine],
  ['wrench', RiToolsLine]
])

const severityIcons = new Map<string, RemixiconComponentType>([
  ['amber', RiErrorWarningLine],
  ['critical', RiAlertLine],
  ['high', RiAlertLine],
  ['informational', RiInformationLine],
  ['major', RiAlertLine],
  ['neutral', RiIndeterminateCircleLine],
  ['priority-low', RiIndeterminateCircleLine],
  ['priority-normal', RiErrorWarningLine],
  ['priority-urgent', RiAlertLine],
  ['risk-high', RiShieldFlashLine],
  ['risk-low', RiShieldCheckLine],
  ['risk-normal', RiShieldFlashLine],
  ['risk-unassessed', RiShieldLine],
  ['risk-urgent', RiShieldFlashLine]
])

const CompactImage = compactCommentMarkdownComponents.img
const CompactPre = compactCommentMarkdownComponents.pre

// Bound the diagram so a tall one cannot take over the sidebar; click expands it.
const diagramClassName =
  'my-1 max-w-full overflow-hidden rounded border border-border/50 p-1.5 [&_.mermaid-block_svg]:max-h-60 [&_.mermaid-block_pre]:my-0 [&_.mermaid-block_pre]:max-h-32 [&_.mermaid-block_pre]:overflow-auto [&_.mermaid-block_pre]:rounded [&_.mermaid-block_pre]:bg-accent [&_.mermaid-block_pre]:p-1.5 [&_.mermaid-block_pre]:font-mono [&_.mermaid-block_pre]:text-[10px]'

const components: Components = {
  // Review bots (Greptile) post Mermaid diagrams; show them as diagrams, with the source until they render.
  pre: ({ children }) => {
    const source = CompactPre ? <CompactPre>{children}</CompactPre> : <pre>{children}</pre>
    const code = React.Children.toArray(children)[0]
    return isMermaidPre(children) && React.isValidElement<{ children?: React.ReactNode }>(code)
      ? renderMermaidFence(code.props.children, diagramClassName, source)
      : source
  },
  picture: ({ children }) => <>{children}</>,
  source: () => null,
  img: ({ src, alt }) => {
    // Substitute local icons; review comments must not gain a remote-image fetch path.
    const name = src
      ?.match(
        /^https:\/\/storage\.googleapis\.com\/coderabbit_public_assets\/review-comment-icons-v1\/([a-z0-9-]+)\.svg$/
      )?.[1]
      ?.replace(/-dark$/, '')
    const severity = name?.match(/^(.+)-(?:16|20)$/)?.[1]
    const Icon = name
      ? (icons.get(name) ?? (severity ? severityIcons.get(severity) : undefined))
      : undefined
    if (!Icon) {
      return CompactImage ? <CompactImage src={src} alt={alt} /> : null
    }

    const color =
      severity === 'critical' || severity?.endsWith('urgent')
        ? 'text-destructive'
        : severity === 'amber' ||
            severity === 'major' ||
            severity === 'high' ||
            severity === 'risk-high'
          ? 'text-status-warning-text'
          : 'text-muted-foreground'

    return (
      <span
        className={`inline-flex align-middle ${color}`}
        role={alt ? 'img' : undefined}
        aria-label={alt || undefined}
        aria-hidden={alt ? undefined : true}
      >
        <Icon className="size-4" aria-hidden="true" />
      </span>
    )
  }
}

export const reviewCommentMarkdown: CommentMarkdownExtension = {
  remarkPlugins: [],
  sanitizeAttributes: {},
  components
}
