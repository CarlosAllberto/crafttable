import { useTranslate } from '@/i18n/use-translate'
import { useAppStore } from '@/store/index'
import { appStoreActions } from '@/store/actions'
import { SettingsSwitchRow } from '../../form-controls/SettingsFormControls'

export function AntigravitySecondaryUsageRow(): React.JSX.Element {
  const t = useTranslate()
  const hideSecondaryUsage = useAppStore((s) => s.settings?.antigravityHideSecondaryUsage === true)
  return (
    <SettingsSwitchRow
      label={t('accounts.antigravity.showSecondaryUsage', 'Show Claude/GPT usage in bottom bar')}
      description={t(
        'accounts.antigravity.showSecondaryUsageDescription',
        'Display third-party model pools (Claude/GPT) alongside Gemini usage in the bottom status bar and usage menu.'
      )}
      checked={!hideSecondaryUsage}
      onChange={(checked) => {
        void appStoreActions.updateSettings({ antigravityHideSecondaryUsage: !checked })
      }}
    />
  )
}
