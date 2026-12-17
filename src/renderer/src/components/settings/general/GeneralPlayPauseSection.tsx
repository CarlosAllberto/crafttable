import type { GlobalSettings } from '../../../../../shared/settings/global-settings-types'
import { isWebClientLocation } from '@/app-shell/platform/web-client-location'
import { useAppStore } from '@/store'
import { SettingsGroup } from '../section-layout/SettingsGroup'
import { SearchableSetting } from '../section-layout/SearchableSetting'
import { SettingsSwitchRow } from '../form-controls/SettingsFormControls'
import { matchesSettingsSearch } from '../search/settings-search'
import { getGeneralPlayPauseSearchEntry } from './general-play-pause-search'
import { isProjectPauseSupported } from '@/lib/play/project-pause'

export function GeneralPlayPauseSection({
  settings,
  updateSettings
}: {
  settings: GlobalSettings
  updateSettings: (updates: Partial<GlobalSettings>) => void
}): React.JSX.Element | null {
  const query = useAppStore((state) => state.settingsSearchQuery)
  const entry = getGeneralPlayPauseSearchEntry()
  if (isWebClientLocation() || !isProjectPauseSupported() || !matchesSettingsSearch(query, entry)) {
    return null
  }
  return (
    <SettingsGroup>
      <SearchableSetting
        id={entry.id}
        title={entry.title}
        description={entry.description}
        keywords={entry.keywords}
      >
        <SettingsSwitchRow
          label={entry.title}
          description={entry.description}
          checked={settings.pauseProjectWhileAgentEdits ?? false}
          onChange={() =>
            updateSettings({
              pauseProjectWhileAgentEdits: !(settings.pauseProjectWhileAgentEdits ?? false)
            })
          }
        />
      </SearchableSetting>
    </SettingsGroup>
  )
}
