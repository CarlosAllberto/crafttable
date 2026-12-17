import React from 'react'
import type { Editor } from '@tiptap/react'
import {
  RiArrowRightSLine,
  RiDoubleQuotesL,
  RiH1,
  RiH2,
  RiH3,
  RiH4,
  RiH5,
  RiImageLine,
  RiLink,
  RiListCheck,
  RiListOrdered,
  RiListUnordered,
  RiMoreLine,
  RiParagraph
} from '@remixicon/react'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from '@/components/ui/dropdown-menu'
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from '@/components/ui/tooltip'
import { RichMarkdownToolbarButton } from './RichMarkdownToolbarButton'
import { useTranslate } from '@/i18n/use-translate'
import { insertToggle } from './rich-markdown-slash-command-primitives'

type RichMarkdownToolbarProps = {
  editor: Editor | null
  onToggleLink: () => void
  onImagePick: () => void
}

function Separator(): React.JSX.Element {
  return <div className="rich-markdown-toolbar-separator" />
}

function RichMarkdownMoreBlocksMenu({ editor }: { editor: Editor | null }): React.JSX.Element {
  const t = useTranslate()
  const label = t('auto.components.editor.RichMarkdownToolbar.91a843fb43', 'More blocks')

  return (
    <DropdownMenu>
      <TooltipProvider>
        <Tooltip>
          <TooltipTrigger asChild>
            <DropdownMenuTrigger asChild>
              <button
                type="button"
                className="rich-markdown-toolbar-button"
                aria-label={label}
                onMouseDown={(event) => event.preventDefault()}
              >
                <RiMoreLine className="size-3.5" />
              </button>
            </DropdownMenuTrigger>
          </TooltipTrigger>
          <TooltipContent side="bottom" sideOffset={4}>
            {label}
          </TooltipContent>
        </Tooltip>
      </TooltipProvider>
      <DropdownMenuContent align="end" side="bottom">
        <DropdownMenuLabel>
          {t('auto.components.editor.RichMarkdownToolbar.2cd9e0bbb3', 'Headings')}
        </DropdownMenuLabel>
        <DropdownMenuItem
          onSelect={() => editor?.chain().focus().toggleHeading({ level: 4 }).run()}
        >
          <RiH4 className="size-3.5" />
          {t('auto.components.editor.RichMarkdownToolbar.b05e14620d', 'Heading 4')}
        </DropdownMenuItem>
        <DropdownMenuItem
          onSelect={() => editor?.chain().focus().toggleHeading({ level: 5 }).run()}
        >
          <RiH5 className="size-3.5" />
          {t('auto.components.editor.RichMarkdownToolbar.6bbf827ef5', 'Heading 5')}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={() => (editor ? insertToggle(editor) : undefined)}>
          <RiArrowRightSLine className="size-3.5" />
          {t('auto.components.editor.RichMarkdownToolbar.d1bbf9a835', 'Collapsible section')}
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  )
}

export function RichMarkdownToolbar({
  editor,
  onToggleLink,
  onImagePick
}: RichMarkdownToolbarProps): React.JSX.Element {
  const t = useTranslate()
  return (
    <div className="rich-markdown-editor-toolbar">
      <RichMarkdownToolbarButton
        active={false}
        label={t('auto.components.editor.RichMarkdownToolbar.b462641ed2', 'Body text')}
        onClick={() => editor?.chain().focus().setParagraph().run()}
      >
        <RiParagraph className="size-3.5" />
      </RichMarkdownToolbarButton>
      <RichMarkdownToolbarButton
        active={false}
        label={t('auto.components.editor.RichMarkdownToolbar.abb5100a3d', 'Heading 1')}
        onClick={() => editor?.chain().focus().toggleHeading({ level: 1 }).run()}
      >
        <RiH1 className="size-3.5" />
      </RichMarkdownToolbarButton>
      <RichMarkdownToolbarButton
        active={false}
        label={t('auto.components.editor.RichMarkdownToolbar.d34a2021c8', 'Heading 2')}
        onClick={() => editor?.chain().focus().toggleHeading({ level: 2 }).run()}
      >
        <RiH2 className="size-3.5" />
      </RichMarkdownToolbarButton>
      <RichMarkdownToolbarButton
        active={false}
        label={t('auto.components.editor.RichMarkdownToolbar.cf5817d827', 'Heading 3')}
        onClick={() => editor?.chain().focus().toggleHeading({ level: 3 }).run()}
      >
        <RiH3 className="size-3.5" />
      </RichMarkdownToolbarButton>
      <Separator />
      <RichMarkdownToolbarButton
        active={false}
        label={t('auto.components.editor.RichMarkdownToolbar.4f9e789fe0', 'Bold')}
        onClick={() => editor?.chain().focus().toggleBold().run()}
      >
        B
      </RichMarkdownToolbarButton>
      <RichMarkdownToolbarButton
        active={false}
        label={t('auto.components.editor.RichMarkdownToolbar.6b4ccf9493', 'Italic')}
        onClick={() => editor?.chain().focus().toggleItalic().run()}
      >
        I
      </RichMarkdownToolbarButton>
      <RichMarkdownToolbarButton
        active={false}
        label={t('auto.components.editor.RichMarkdownToolbar.0bea19a988', 'Strike')}
        onClick={() => editor?.chain().focus().toggleStrike().run()}
      >
        S
      </RichMarkdownToolbarButton>
      <Separator />
      <RichMarkdownToolbarButton
        active={false}
        label={t('auto.components.editor.RichMarkdownToolbar.5d1539e5a9', 'Bullet list')}
        onClick={() => editor?.chain().focus().toggleBulletList().run()}
      >
        <RiListUnordered className="size-3.5" />
      </RichMarkdownToolbarButton>
      <RichMarkdownToolbarButton
        active={false}
        label={t('auto.components.editor.RichMarkdownToolbar.31630ed66e', 'Numbered list')}
        onClick={() => editor?.chain().focus().toggleOrderedList().run()}
      >
        <RiListOrdered className="size-3.5" />
      </RichMarkdownToolbarButton>
      <RichMarkdownToolbarButton
        active={false}
        label={t('auto.components.editor.RichMarkdownToolbar.f97031be09', 'Checklist')}
        onClick={() => editor?.chain().focus().toggleTaskList().run()}
      >
        <RiListCheck className="size-3.5" />
      </RichMarkdownToolbarButton>
      <Separator />
      <RichMarkdownToolbarButton
        active={false}
        label={t('auto.components.editor.RichMarkdownToolbar.f6a51cb9af', 'Quote')}
        onClick={() => editor?.chain().focus().toggleBlockquote().run()}
      >
        <RiDoubleQuotesL className="size-3.5" />
      </RichMarkdownToolbarButton>
      <RichMarkdownToolbarButton
        active={false}
        label={t('auto.components.editor.RichMarkdownToolbar.6d52624712', 'Link')}
        onClick={onToggleLink}
      >
        <RiLink className="size-3.5" />
      </RichMarkdownToolbarButton>
      <RichMarkdownToolbarButton
        active={false}
        label={t('auto.components.editor.RichMarkdownToolbar.e935c6b61e', 'Image')}
        onClick={onImagePick}
      >
        <RiImageLine className="size-3.5" />
      </RichMarkdownToolbarButton>
      <RichMarkdownMoreBlocksMenu editor={editor} />
    </div>
  )
}
