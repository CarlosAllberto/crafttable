import {
  RiBroadcastLine,
  RiCursorLine,
  RiEqualizerLine,
  RiFileMusicLine,
  RiFlashlightLine,
  RiKeyboardLine,
  RiNotificationLine,
  RiPulseLine,
  RiRadarLine,
  RiRadioButtonLine,
  RiVolumeDownLine,
  RiVolumeMuteLine,
  type RemixiconComponentType
} from '@remixicon/react'
import { basename } from '@/lib/path'
import type { GlobalSettings } from '../../../../shared/settings/global-settings-types'
import { translate } from '@/i18n/i18n'
import { createLocalizedCatalog } from '@/i18n/localized-catalog'

export type NotificationSoundOption = {
  id: GlobalSettings['notifications']['customSoundId']
  title: string
  icon: RemixiconComponentType
}

export const getBuiltInNotificationSoundOptions = createLocalizedCatalog(
  (): NotificationSoundOption[] => [
    {
      id: 'system',
      title: translate('auto.components.notification.sound.options.017abebfa6', 'System Default'),
      icon: RiNotificationLine
    },
    {
      id: 'none',
      title: translate('auto.components.notification.sound.options.silent', 'Silent'),
      icon: RiVolumeMuteLine
    },
    {
      id: 'two-tone',
      title: translate('auto.components.notification.sound.options.80f7cc95b3', 'Two Tone'),
      icon: RiEqualizerLine
    },
    {
      id: 'bong',
      title: translate('auto.components.notification.sound.options.86af8d938c', 'Bong'),
      icon: RiRadioButtonLine
    },
    {
      id: 'thump',
      title: translate('auto.components.notification.sound.options.1e4b81d892', 'Thump'),
      icon: RiVolumeDownLine
    },
    {
      id: 'blip',
      title: translate('auto.components.notification.sound.options.588c90487d', 'Blip'),
      icon: RiFlashlightLine
    },
    {
      id: 'sonar',
      title: translate('auto.components.notification.sound.options.020826ef17', 'Sonar'),
      icon: RiRadarLine
    },
    {
      id: 'blop',
      title: translate('auto.components.notification.sound.options.2b44847d8d', 'Blop'),
      icon: RiPulseLine
    },
    {
      id: 'ding',
      title: translate('auto.components.notification.sound.options.79919c832d', 'Ding'),
      icon: RiBroadcastLine
    },
    {
      id: 'clack',
      title: translate('auto.components.notification.sound.options.0acd3d384e', 'Clack'),
      icon: RiKeyboardLine
    },
    {
      id: 'beep',
      title: translate('auto.components.notification.sound.options.e38b0a2e68', 'Beep'),
      icon: RiCursorLine
    }
  ]
)

export function getNotificationSoundOptions(
  customPath: string | null | undefined
): readonly NotificationSoundOption[] {
  if (!customPath) {
    return getBuiltInNotificationSoundOptions()
  }

  return [
    ...getBuiltInNotificationSoundOptions(),
    {
      id: 'custom',
      title: basename(customPath),
      icon: RiFileMusicLine
    }
  ]
}
