// @vitest-environment happy-dom

import type * as RuntimeRpcCallModule from '@/runtime/rpc/calls/runtime-rpc-call'
import { afterEach, expect, it, vi } from 'vitest'
import { createEditorTabsStore } from '../editor-slice-test-harness'
import {
  drawTabsFromMain,
  type TabsDrawnFromMain
} from '../../tabs/tabs-drawn-from-main.test-fixture'

vi.mock('@/runtime/rpc/calls/runtime-rpc-call', async (importOriginal) =>
  (
    await import('@/runtime/workspace-layout/testing/layout-apply-test-transport.test-fixture')
  ).runtimeRpcClientWithLayoutApply({
    ...(await importOriginal<typeof RuntimeRpcCallModule>()),
    callRuntimeRpc: vi.fn().mockResolvedValue({ ok: true })
  })
)
vi.mock('@/runtime/workspace-layout/frames/runtime-layout-client', async (importOriginal) =>
  (
    await import('@/runtime/workspace-layout/testing/layout-apply-test-transport.test-fixture')
  ).runtimeLayoutClientWithTestFrames(await importOriginal())
)

let drawn: TabsDrawnFromMain | null = null

afterEach(() => {
  drawn?.close()
  drawn = null
})

async function seedChatGroup() {
  const store = createEditorTabsStore()
  store.setState({
    activeGroupIdByWorktree: { 'wt-1': 'g-chat' },
    groupsByWorktree: {
      'wt-1': [
        {
          id: 'g-chat',
          worktreeId: 'wt-1',
          activeTabId: 't-chat',
          tabOrder: ['t-chat'],
          recentTabIds: ['t-chat']
        }
      ]
    },
    unifiedTabsByWorktree: {
      'wt-1': [
        {
          id: 't-chat',
          entityId: 'session-1',
          groupId: 'g-chat',
          worktreeId: 'wt-1',
          contentType: 'agent-session',
          label: 'Chat',
          customLabel: null,
          color: null,
          sortOrder: 0,
          createdAt: 0
        }
      ]
    }
  })
  drawn = await drawTabsFromMain(store)
  return store
}

it('opens untargeted diffs as tabs in the chat group without creating a split', async () => {
  const store = await seedChatGroup()

  store
    .getState()
    .openDiff('wt-1', '/repo/src/a.ts', 'src/a.ts', 'typescript', false, { preview: true })
  await drawn!.settle()

  expect(store.getState().groupsByWorktree['wt-1']?.map((g) => g.id)).toEqual(['g-chat'])
  expect(
    (store.getState().unifiedTabsByWorktree['wt-1'] ?? []).map((t) => [
      t.groupId,
      t.contentType,
      t.entityId
    ])
  ).toEqual([
    ['g-chat', 'agent-session', 'session-1'],
    ['g-chat', 'diff', 'wt-1::diff::unstaged::src/a.ts']
  ])

  store
    .getState()
    .openDiff('wt-1', '/repo/src/b.ts', 'src/b.ts', 'typescript', false, { preview: true })
  await drawn!.settle()

  expect(store.getState().groupsByWorktree['wt-1']?.map((g) => g.id)).toEqual(['g-chat'])
  expect(
    (store.getState().unifiedTabsByWorktree['wt-1'] ?? []).map((t) => [
      t.groupId,
      t.contentType,
      t.entityId
    ])
  ).toEqual([
    ['g-chat', 'agent-session', 'session-1'],
    ['g-chat', 'diff', 'wt-1::diff::unstaged::src/b.ts']
  ])
})

it('preserves an explicit non-chat split target when requested', async () => {
  const store = await seedChatGroup()
  const scGroup = store.getState().createEmptySplitGroup('wt-1', 'g-chat', 'right')!
  await drawn!.settle()

  store.getState().openDiff('wt-1', '/repo/src/a.ts', 'src/a.ts', 'typescript', false, {
    targetGroupId: scGroup,
    preview: false
  })
  await drawn!.settle()

  const diffTab = (store.getState().unifiedTabsByWorktree['wt-1'] ?? []).find(
    (t) => t.contentType === 'diff'
  )
  expect(diffTab?.groupId).toBe(scGroup)
})
