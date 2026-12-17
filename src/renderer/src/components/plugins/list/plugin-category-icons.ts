import {
  RiCodeSSlashLine,
  RiFileEditLine,
  RiGamepadLine,
  RiKeyboardLine,
  RiLayoutRightLine,
  RiPaletteLine,
  RiPlugLine,
  RiPuzzleLine,
  RiRobotLine,
  RiServerLine,
  RiShapesLine,
  RiTerminalLine,
  RiTranslate,
  type RemixiconComponentType
} from '@remixicon/react'
import type { PluginCatalogType } from '../../../../../shared/plugins/catalog/plugin-catalog-types'
import type { PluginListEntry } from './plugin-list-entries'
import { pluginFilterKinds } from './plugin-list-filter'

/**
 * The one catalog category→icon table, mirrored by the marketing site. Filter kinds (themes,
 * languages, translations, icons, editors, commands, machines) are keys too, so a chip reads its
 * kind's row.
 */
export const PLUGIN_CATEGORY_ICONS: Readonly<Record<string, RemixiconComponentType>> = {
  themes: RiPaletteLine,
  'app-themes': RiPaletteLine,
  'terminal-themes': RiPaletteLine,
  languages: RiCodeSSlashLine,
  syntax: RiCodeSSlashLine,
  syntaxes: RiCodeSSlashLine,
  'language-packs': RiTranslate,
  localization: RiTranslate,
  i18n: RiTranslate,
  translations: RiTranslate,
  icons: RiShapesLine,
  'icon-themes': RiShapesLine,
  editors: RiFileEditLine,
  'file-viewers': RiFileEditLine,
  commands: RiTerminalLine,
  keybindings: RiKeyboardLine,
  panels: RiLayoutRightLine,
  integrations: RiPlugLine,
  agents: RiRobotLine,
  'vm-recipes': RiServerLine,
  machines: RiServerLine,
  recipes: RiServerLine,
  games: RiGamepadLine
}

export const PLUGIN_UNKNOWN_CATEGORY_ICON: RemixiconComponentType = RiPuzzleLine

// Why: local and dev plugins have no catalog categories, so what they add picks the icon.
const TYPE_ICONS: Partial<Readonly<Record<PluginCatalogType, RemixiconComponentType>>> = {
  'interface-language': RiTranslate,
  panel: RiLayoutRightLine,
  editor: RiFileEditLine
}

export function pluginCategoryIcon(category: string): RemixiconComponentType {
  return Object.hasOwn(PLUGIN_CATEGORY_ICONS, category)
    ? PLUGIN_CATEGORY_ICONS[category]
    : PLUGIN_UNKNOWN_CATEGORY_ICON
}

/** One plugin's icon for a kind it belongs to: its most specific category or type in that kind. */
export function pluginEntryCategoryIcon(
  entry: Pick<PluginListEntry, 'categories' | 'types'>,
  kind: string
): RemixiconComponentType {
  const inKind = (category: string): boolean =>
    pluginFilterKinds({ categories: [category] }).has(kind)
  const specific = entry.categories.find(
    (category) =>
      category !== kind && inKind(category) && Object.hasOwn(PLUGIN_CATEGORY_ICONS, category)
  )
  if (specific) {
    return PLUGIN_CATEGORY_ICONS[specific]
  }
  if (entry.categories.length === 0) {
    const type = entry.types.find(
      (candidate) =>
        TYPE_ICONS[candidate] && pluginFilterKinds({ categories: [], types: [candidate] }).has(kind)
    )
    const icon = type ? TYPE_ICONS[type] : undefined
    if (icon) {
      return icon
    }
  }
  return pluginCategoryIcon(kind)
}
