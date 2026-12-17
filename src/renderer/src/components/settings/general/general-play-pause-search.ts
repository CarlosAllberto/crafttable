import { translate } from '@/i18n/i18n'
import { createLocalizedCatalog } from '@/i18n/localized-catalog'
import { translateSearchKeyword } from '../search/settings-search-keywords'

export const getGeneralPlayPauseSearchEntry = createLocalizedCatalog(() => ({
  id: 'general-pause-project-while-agent-edits',
  title: translate(
    'settings.general.playPause.title',
    'Pause the running project while an agent edits'
  ),
  description: translate(
    'settings.general.playPause.description',
    'Freezes the dev server started with Run project while an agent works in the same workspace, so its file watcher does not rebuild on every edit. It resumes when the agent finishes. Local workspaces on macOS and Linux only.'
  ),
  keywords: [
    ...translateSearchKeyword('settings.general.playPause.keywords.pause', 'pause'),
    ...translateSearchKeyword('settings.general.playPause.keywords.freeze', 'freeze'),
    ...translateSearchKeyword('settings.general.playPause.keywords.devServer', 'dev server'),
    ...translateSearchKeyword('settings.general.playPause.keywords.watcher', 'file watcher'),
    ...translateSearchKeyword('settings.general.playPause.keywords.rebuild', 'rebuild'),
    ...translateSearchKeyword('settings.general.playPause.keywords.play', 'run project')
  ]
}))
