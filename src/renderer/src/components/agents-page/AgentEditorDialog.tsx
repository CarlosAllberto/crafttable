import { useState } from 'react'
import { Button } from '@/components/ui/button'
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle
} from '@/components/ui/dialog'
import { Input } from '@/components/ui/input'
import { Label } from '@/components/ui/label'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue
} from '@/components/ui/select'
import { Textarea } from '@/components/ui/textarea'
import { useTranslate } from '@/i18n/use-translate'
import { joinPath } from '@/lib/path'
import type {
  AgentDefinition,
  AgentFolder
} from '../../../../shared/agent-definitions/agent-definition'

const AGENT_NAME = /^[a-z0-9][a-z0-9-]*$/

/** Creates a new agent, or edits `agent`'s whole file so no frontmatter key is lost. */
export function AgentEditorDialog({
  agent,
  folders,
  onClose,
  onSaved
}: {
  agent: AgentDefinition | null
  folders: readonly AgentFolder[]
  onClose: () => void
  onSaved: () => void
}): React.JSX.Element {
  const t = useTranslate()
  const [name, setName] = useState('')
  const [description, setDescription] = useState('')
  const [folder, setFolder] = useState(folders[0]?.path ?? '')
  const [body, setBody] = useState(agent?.content ?? '')
  const [error, setError] = useState<string | null>(null)
  const [saving, setSaving] = useState(false)
  const valid = agent
    ? body.trim() !== ''
    : AGENT_NAME.test(name) && description.trim() !== '' && body.trim() !== '' && folder !== ''

  const save = async (event: React.FormEvent): Promise<void> => {
    event.preventDefault()
    setSaving(true)
    setError(null)
    try {
      await window.api.agentDefinitions.save(
        agent
          ? { path: agent.path, content: body, create: false }
          : {
              path: joinPath(folder, `${name}.md`),
              // JSON strings are valid YAML, so any description stays one safe value.
              content: `---\nname: ${name}\ndescription: ${JSON.stringify(description.trim())}\n---\n\n${body.trim()}\n`,
              create: true
            }
      )
      onSaved()
    } catch (failure) {
      console.error('Failed to save agent:', failure)
      setError(
        String(failure).includes('EEXIST')
          ? t('components.agentsPage.exists', 'An agent with this name already exists there.')
          : t('components.agentsPage.saveError', 'Could not save the agent.')
      )
      setSaving(false)
    }
  }

  return (
    <Dialog open onOpenChange={(open) => (open ? undefined : onClose())}>
      {/* A stray click outside must not throw away what was typed. */}
      <DialogContent className="sm:max-w-2xl" onInteractOutside={(event) => event.preventDefault()}>
        <form className="flex min-w-0 flex-col gap-3" onSubmit={(event) => void save(event)}>
          <DialogHeader>
            <DialogTitle>
              {agent
                ? t('components.agentsPage.editTitle', 'Edit {{name}}', { name: agent.name })
                : t('components.agentsPage.newAgent', 'New agent')}
            </DialogTitle>
          </DialogHeader>
          {agent ? null : (
            <>
              <Label htmlFor="agent-name">
                {t('components.agentsPage.name', 'Name (lowercase letters, numbers and hyphens)')}
              </Label>
              <Input
                id="agent-name"
                autoFocus
                value={name}
                onChange={(event) => setName(event.target.value)}
              />
              <Label htmlFor="agent-description">
                {t('components.agentsPage.description', 'When to use it')}
              </Label>
              <Input
                id="agent-description"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
              />
              <Label htmlFor="agent-folder">
                {t('components.agentsPage.location', 'Location')}
              </Label>
              <Select value={folder} onValueChange={setFolder}>
                <SelectTrigger id="agent-folder" className="w-full">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {folders.map((entry) => (
                    <SelectItem key={entry.path} value={entry.path}>
                      {entry.project ?? t('components.agentsPage.global', 'Global')}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </>
          )}
          <Label htmlFor="agent-body">
            {agent
              ? t('components.agentsPage.file', 'Agent file')
              : t('components.agentsPage.instructions', 'Instructions')}
          </Label>
          <Textarea
            id="agent-body"
            className="h-72 font-mono text-xs"
            spellCheck={false}
            value={body}
            onChange={(event) => setBody(event.target.value)}
          />
          {error ? (
            <p role="alert" className="text-sm text-destructive">
              {error}
            </p>
          ) : null}
          <DialogFooter>
            <Button type="button" variant="ghost" onClick={onClose}>
              {t('components.agentsPage.cancel', 'Cancel')}
            </Button>
            <Button type="submit" disabled={!valid || saving}>
              {t('components.agentsPage.save', 'Save')}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}
