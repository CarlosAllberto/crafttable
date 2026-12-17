// @protected-copy: the consent's access areas are not a language pack's to reword.
import {
  RiDatabase2Line,
  RiEyeLine,
  RiFileEditLine,
  RiFileListLine,
  RiFlowChart,
  RiFolderOpenLine,
  RiGitBranchLine,
  RiHistoryLine,
  RiKeyLine,
  RiNotificationLine,
  RiPaletteLine,
  RiPlayCircleLine,
  RiPulseLine,
  RiRobotLine,
  RiSettings4Line,
  RiShieldCheckLine,
  RiTerminalBoxLine,
  type RemixiconComponentType
} from '@remixicon/react'
import { translate } from '@/i18n/i18n'
import type { Translate } from '@/i18n/use-translate'

const CAPABILITY_ICONS: Record<string, RemixiconComponentType> = {
  'workspace:read': RiEyeLine,
  'workspace:write': RiFolderOpenLine,
  'workspace:create': RiGitBranchLine,
  'agent:read': RiPulseLine,
  'agent:launch': RiPlayCircleLine,
  'terminal:send': RiTerminalBoxLine,
  'terminal:read': RiFileListLine,
  'notifications:show': RiNotificationLine,
  'storage:own': RiDatabase2Line,
  'secrets:own': RiKeyLine,
  'settings:own': RiSettings4Line,
  'appearance:write': RiPaletteLine,
  'automation:read': RiFlowChart,
  'automation:write': RiFlowChart,
  'history:read': RiHistoryLine
}

export const PLUGIN_EDITOR_ICON = RiFileEditLine

export function pluginCapabilityIcon(kind: string): RemixiconComponentType {
  return CAPABILITY_ICONS[kind] ?? RiShieldCheckLine
}

type PluginAccessArea = 'workspaces' | 'agents' | 'terminals' | 'automations' | 'history'
type PluginAccessAreaTag = { key: string; icon: RemixiconComponentType; label: string }

const AREA_OF: Record<string, PluginAccessArea | 'appearance' | 'notifications' | 'data'> = {
  'workspace:read': 'workspaces',
  'workspace:write': 'workspaces',
  'workspace:create': 'workspaces',
  'agent:read': 'agents',
  'agent:launch': 'agents',
  'terminal:send': 'terminals',
  'terminal:read': 'terminals',
  'automation:read': 'automations',
  'automation:write': 'automations',
  'history:read': 'history',
  'appearance:write': 'appearance',
  'notifications:show': 'notifications',
  'storage:own': 'data',
  'secrets:own': 'data',
  'settings:own': 'data'
}

function areaTag(area: (typeof AREA_OF)[string], t: Translate): Omit<PluginAccessAreaTag, 'key'> {
  switch (area) {
    case 'workspaces':
      return {
        icon: RiGitBranchLine,
        label: t('auto.components.settings.PluginInstallConsent.area.workspaces', 'Workspaces')
      }
    case 'agents':
      return {
        icon: RiRobotLine,
        label: t('auto.components.settings.PluginInstallConsent.area.agents', 'Agents')
      }
    case 'terminals':
      return {
        icon: RiTerminalBoxLine,
        label: t('auto.components.settings.PluginInstallConsent.area.terminals', 'Terminals')
      }
    case 'automations':
      return {
        icon: RiFlowChart,
        label: t('auto.components.settings.PluginInstallConsent.area.automations', 'Automations')
      }
    case 'history':
      return {
        icon: RiHistoryLine,
        label: t('auto.components.settings.PluginInstallConsent.area.history', 'History')
      }
    case 'appearance':
      return {
        icon: RiPaletteLine,
        label: t('auto.components.settings.PluginInstallConsent.area.appearance', 'Appearance')
      }
    case 'notifications':
      return {
        icon: RiNotificationLine,
        label: t(
          'auto.components.settings.PluginInstallConsent.area.notifications',
          'Notifications'
        )
      }
    case 'data':
      return {
        icon: RiDatabase2Line,
        label: t('auto.components.settings.PluginInstallConsent.area.ownData', 'Its own data')
      }
  }
}

/** One tag per area a plugin's access touches, in a fixed reading order. */
export function pluginAccessAreaTags(
  kinds: readonly string[],
  fileTypes: readonly string[],
  t: Translate = translate
): PluginAccessAreaTag[] {
  const areas = new Set(kinds.flatMap((kind) => (AREA_OF[kind] ? [AREA_OF[kind]] : [])))
  const order = [
    'workspaces',
    'agents',
    'terminals',
    'automations',
    'history',
    'appearance',
    'notifications',
    'data'
  ] as const
  const tags: PluginAccessAreaTag[] = order
    .filter((area) => areas.has(area))
    .map((area) => ({ key: area, ...areaTag(area, t) }))
  if (fileTypes.length > 0) {
    tags.splice(Math.min(3, tags.length), 0, {
      key: 'files',
      icon: PLUGIN_EDITOR_ICON,
      label: t('auto.components.settings.PluginInstallConsent.area.files', '{{value0}} files', {
        value0: fileTypes.join(', ')
      })
    })
  }
  return tags
}
