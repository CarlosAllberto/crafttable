import { GENERAL_SETTING_ANCHORS } from '../general/general-setting-anchors'
import { getGeneralEditorSettingKeywords } from './general-editor-search'
import type { GlobalSettings } from '../../../../../shared/settings/global-settings-types'
import { useTranslate } from '@/i18n/use-translate'
import { SearchableSetting } from '../section-layout/SearchableSetting'
import { SettingsSwitchRow } from '../form-controls/SettingsFormControls'

export function EditorStickyScrollSetting({
  settings,
  updateSettings
}: {
  settings: GlobalSettings
  updateSettings: (updates: Partial<GlobalSettings>) => void
}): React.JSX.Element {
  const t = useTranslate()
  const title = t('settings.general.stickyScrollTitle', 'Sticky scroll')
  const description = t(
    'settings.general.stickyScrollDescription',
    'Pin the current scope lines to the top of the editor while scrolling.'
  )
  return (
    <SearchableSetting
      id={GENERAL_SETTING_ANCHORS.stickyScroll}
      title={title}
      description={description}
      keywords={getGeneralEditorSettingKeywords(GENERAL_SETTING_ANCHORS.stickyScroll)}
    >
      <SettingsSwitchRow
        label={title}
        description={description}
        checked={settings.editorStickyScrollEnabled}
        onChange={() =>
          updateSettings({ editorStickyScrollEnabled: !settings.editorStickyScrollEnabled })
        }
      />
    </SearchableSetting>
  )
}
