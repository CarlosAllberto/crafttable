import { useCallback, useEffect, useRef, useState } from 'react'
import { RiAddLine, RiSearchLine } from '@remixicon/react'
import { RailPage, RailPageNotice, RailPageScroll } from '@/components/rail-page/RailPage'
import {
  RailPageHeader,
  RailPagePrimaryButton,
  RailPageRefreshButton
} from '@/components/rail-page/RailPageHeader'
import { RailPageSearch } from '@/components/rail-page/RailPageSearch'
import { RailPageToolbar, RailPageViews } from '@/components/rail-page/RailPageToolbar'
import { Input } from '@/components/ui/input'
import { useTranslate } from '@/i18n/use-translate'
import { appStoreActions } from '@/store/actions'
import type {
  AgentDefinition,
  AgentDefinitionList
} from '../../../../shared/agent-definitions/agent-definition'
import { AgentEditorDialog } from './AgentEditorDialog'
import { AgentRow } from './AgentRow'

export default function AgentsPage(): React.JSX.Element {
  const t = useTranslate()
  const close = appStoreActions.closeAgentsPage
  const [list, setList] = useState<AgentDefinitionList | null>(null)
  const [failed, setFailed] = useState(false)
  const [loading, setLoading] = useState(true)
  const [openPath, setOpenPath] = useState<string | null>(null)
  const [query, setQuery] = useState('')
  // A folder path, or 'all'.
  const [view, setView] = useState('all')
  // undefined: closed; null: creating.
  const [editing, setEditing] = useState<AgentDefinition | null | undefined>(undefined)
  const searchRef = useRef<HTMLInputElement>(null)

  const load = useCallback(async (): Promise<void> => {
    setLoading(true)
    try {
      setList(await window.api.agentDefinitions.list())
      setFailed(false)
    } catch (error) {
      console.error('Failed to list agent definitions:', error)
      setFailed(true)
    } finally {
      setLoading(false)
    }
  }, [])

  useEffect(() => {
    void load()
  }, [load])

  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent): void => {
      // Dialogs and menus prevent the Escape they consume; typing fields keep theirs.
      const typing = event.target instanceof HTMLElement && event.target.closest('input, textarea')
      if (event.key === 'Escape' && !event.defaultPrevented && !typing) {
        close()
      }
    }
    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [close])

  const agents = list?.agents ?? []
  const folders = list?.folders ?? []
  const inFolder = (agent: AgentDefinition, folder: string): boolean =>
    folders.find((entry) => entry.path === folder)?.project === agent.project
  const needle = query.trim().toLowerCase()
  const visible = agents.filter(
    (agent) =>
      (view === 'all' || inFolder(agent, view)) &&
      (!needle ||
        `${agent.name}\n${agent.description}\n${agent.content}`.toLowerCase().includes(needle))
  )
  const searchLabel = t('components.agentsPage.search', 'Search agents')
  const newLabel = t('components.agentsPage.newAgent', 'New agent')

  return (
    <RailPage as="main">
      <RailPageHeader
        title={t('components.agentsPage.title', 'Agents')}
        count={list ? agents.length : null}
        close={{
          label: t('components.agentsPage.close', 'Close agents'),
          tooltip: t('components.agentsPage.closeTooltip', 'Close · Esc'),
          onClose: close
        }}
        actions={
          <>
            <RailPageRefreshButton
              label={t('components.agentsPage.refresh', 'Refresh')}
              busy={loading}
              onRefresh={() => void load()}
            />
            <RailPagePrimaryButton
              icon={<RiAddLine className="size-3.5" />}
              label={newLabel}
              aria-label={newLabel}
              disabled={folders.length === 0}
              onClick={() => setEditing(null)}
            />
          </>
        }
      />
      <RailPageToolbar
        fadeOverflow
        start={
          <RailPageViews<string>
            label={t('components.agentsPage.show', 'Show')}
            hideCountsWhenNarrow
            value={view}
            onValueChange={setView}
            items={[
              {
                value: 'all',
                label: t('components.agentsPage.all', 'All'),
                count: agents.length
              },
              ...folders.map((folder) => ({
                value: folder.path,
                label: folder.project ?? t('components.agentsPage.global', 'Global'),
                count: agents.filter((agent) => inFolder(agent, folder.path)).length
              }))
            ]}
          />
        }
        end={
          <RailPageSearch inputRef={searchRef} hasValue={query !== ''}>
            <div className="relative w-full">
              <RiSearchLine className="pointer-events-none absolute left-2.5 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
              <Input
                ref={searchRef}
                value={query}
                onChange={(event) => setQuery(event.target.value)}
                placeholder={searchLabel}
                aria-label={searchLabel}
                density="compact"
                surface="background"
                inset="leadingIcon"
                adornment={query === '' ? 'shortcut' : 'none'}
              />
            </div>
          </RailPageSearch>
        }
      />
      {failed ? (
        <RailPageNotice>
          <p role="alert" className="text-sm text-destructive">
            {t('components.agentsPage.error', 'Could not read the agents.')}
          </p>
        </RailPageNotice>
      ) : null}
      <RailPageScroll as="section" className="scrollbar-sleek min-h-0 flex-1 overflow-y-auto">
        {list && visible.length === 0 ? (
          <p className="rail-page-row-gutter py-4 text-sm text-muted-foreground">
            {agents.length === 0
              ? t('components.agentsPage.empty', 'No agents in .claude/agents yet.')
              : t('components.agentsPage.noMatches', 'No matches')}
          </p>
        ) : null}
        <ul className="py-2">
          {visible.map((agent) => (
            <AgentRow
              key={agent.path}
              agent={agent}
              folders={folders}
              open={openPath === agent.path}
              onToggle={() => setOpenPath(openPath === agent.path ? null : agent.path)}
              onEdit={() => {
                setOpenPath(null)
                setEditing(agent)
              }}
              onChanged={() => void load()}
            />
          ))}
        </ul>
      </RailPageScroll>
      {editing !== undefined ? (
        <AgentEditorDialog
          agent={editing}
          folders={folders}
          onClose={() => setEditing(undefined)}
          onSaved={() => {
            setEditing(undefined)
            void load()
          }}
        />
      ) : null}
    </RailPage>
  )
}
