// Name and picture: the desktop header's rename and picture picker on one page. Everything, a picked
// photo included, saves on Done, so Cancel keeps the picture: an upload overwrites the bot's only copy.
// No Generate: it runs an image agent on the computer you look from, and a phone has none.
import { useState, type ReactNode } from 'react'
import { Pressable, View } from 'react-native'
import { ImageUp } from 'lucide-react-native'
import {
  mascotAvatar,
  parseBotAvatar,
  PICKABLE_BOT_MASCOT_IDS,
  type BotMascotId
} from '../../../src/shared/bot-avatar'
import { BOT_NAME_MAX_LENGTH } from '../../../src/shared/bot-types'
import type { BotUpdateParams } from '../../../src/shared/rpc-contract/bots-params'
import { TextField } from '../components/composer-input/TextField'
import { ListGroup, ListRow } from '../components/list/ListGroup'
import { SheetHeader } from '../components/nav-bar/SheetHeader'
import { useMobileTranslation } from '../i18n/use-mobile-translation'
import { triggerSelection } from '../platform/haptics/haptics'
import { ImageLibraryPermissionError } from '../platform/media-picking/media-picker-contract'
import { useMediaPicker } from '../platform/media-picking/media-picker'
import { SettingsNote } from '../settings/settings-screen-frame'
import { radii, spacing } from '../theme/mobile-theme'
import { themedStyleSheet, useThemedStyles } from '../theme/themed-styles'
import { useMobileColors } from '../theme/use-mobile-color-scheme'
import { BotAvatarPhotoError, botAvatarPngFromPhoto } from './bot-avatar-photo'
import type { SheetBot } from './bot-sheet-operations'
import type { MobileBotAvatarSource } from './host-bot-row-facts'
import { BOT_HERO_FACE, MobileBotAvatar } from './MobileBotAvatar'

type IdentityUpdates = Pick<BotUpdateParams['updates'], 'name' | 'avatar'>

// Seven to a row: the 19 gradients end on a row of five, not one.
const COLUMNS = 7

export function MobileBotIdentityPage(props: {
  bot: SheetBot
  avatar: MobileBotAvatarSource
  disabled: boolean
  banner: ReactNode
  onCancel: () => void
  /** Saves the changed fields; resolves true once the host took them. */
  onSave: (updates: IdentityUpdates) => Promise<boolean>
  /** Uploads a square 512 px PNG; resolves true once the host took it. */
  onUpload: (png: string) => Promise<boolean>
  showToast: (message: string) => void
}) {
  const colors = useMobileColors()
  const styles = useThemedStyles(stylesSheet)
  const t = useMobileTranslation()
  const picker = useMediaPicker()
  const { bot } = props
  // As the page opened: only what is changed here is sent, so an edit made elsewhere meanwhile stays.
  const [opened] = useState(() => {
    const saved = parseBotAvatar(bot.avatar)
    return {
      name: bot.name,
      mascot: saved?.kind === 'mascot' ? saved.id : null
    }
  })
  const [name, setName] = useState(opened.name)
  const [mascot, setMascot] = useState<BotMascotId | null>(opened.mascot)
  const [photo, setPhoto] = useState<string | null>(null)
  const [busy, setBusy] = useState(false)
  const [width, setWidth] = useState(0)

  const preview: MobileBotAvatarSource = mascot
    ? { kind: 'mascot', id: mascot }
    : photo
      ? { kind: 'image', uri: `data:image/png;base64,${photo}` }
      : props.avatar
  const trimmed = name.trim()
  const done = async () => {
    if (trimmed === '') {
      return
    }
    const updates: IdentityUpdates = {
      ...(trimmed !== opened.name ? { name: trimmed } : {}),
      ...(mascot && mascot !== opened.mascot ? { avatar: mascotAvatar(mascot) } : {})
    }
    // A mascot picked after the photo replaces it.
    const png = mascot ? null : photo
    const edits = Object.keys(updates).length > 0
    if (!edits && !png) {
      props.onCancel()
      return
    }
    setBusy(true)
    const ok = (!edits || (await props.onSave(updates))) && (!png || (await props.onUpload(png)))
    setBusy(false)
    if (ok) {
      props.onCancel()
    }
  }
  const choosePhoto = async () => {
    setBusy(true)
    try {
      const picked = await picker.pickImage('library')
      if (!picked) {
        return
      }
      setPhoto(await botAvatarPngFromPhoto(picked))
      setMascot(null)
    } catch (error) {
      props.showToast(
        error instanceof BotAvatarPhotoError
          ? error.message
          : error instanceof ImageLibraryPermissionError
            ? t('bots.picture.permissionDenied', 'Photo permission denied')
            : t('bots.picture.unreadable', "Orca can't read that image. Try PNG or JPEG.")
      )
    } finally {
      setBusy(false)
    }
  }

  const gap = spacing.sm
  const tile = width > 0 ? Math.floor((width - gap * (COLUMNS - 1)) / COLUMNS) : 0
  const locked = props.disabled || busy
  return (
    <>
      <SheetHeader
        title={t('bots.picture.title', 'Name and picture')}
        leading={{ label: t('common.cancel', 'Cancel'), onPress: props.onCancel }}
        trailing={{
          label: t('common.done', 'Done'),
          onPress: () => void done(),
          disabled: locked || trimmed === '',
          busy
        }}
      />
      {props.banner}
      <View style={styles.hero}>
        <MobileBotAvatar avatar={preview} size={BOT_HERO_FACE} />
      </View>
      <TextField
        value={name}
        onChangeText={setName}
        maxLength={BOT_NAME_MAX_LENGTH}
        editable={!locked}
        accessibilityLabel={t('bots.picture.nameLabel', 'Bot name')}
        returnKeyType="done"
        onSubmitEditing={() => void done()}
      />
      <View
        style={[styles.grid, { gap }]}
        accessibilityRole="radiogroup"
        accessibilityLabel={t('bots.picture.title', 'Name and picture')}
        onLayout={(event) => setWidth(event.nativeEvent.layout.width)}
      >
        {tile === 0
          ? null
          : PICKABLE_BOT_MASCOT_IDS.map((id, index) => (
              <Tile
                key={id}
                label={t('bots.picture.mascotN', 'Picture {{n}} of {{total}}', {
                  n: index + 1,
                  total: PICKABLE_BOT_MASCOT_IDS.length
                })}
                checked={id === mascot}
                disabled={locked}
                onPress={() => setMascot(id)}
                avatar={{ kind: 'mascot', id }}
                size={tile}
              />
            ))}
      </View>
      <ListGroup style={styles.photos}>
        <ListRow
          leading={<ImageUp size={18} color={colors.textSecondary} />}
          title={t('bots.picture.choosePhoto', 'Choose from Photos')}
          busy={busy}
          disabled={locked}
          onPress={() => void choosePhoto()}
        />
      </ListGroup>
      {bot.slack ? (
        <SettingsNote>
          {t('bots.picture.slackToo', 'Changes your bot’s picture in Slack too.')}
        </SettingsNote>
      ) : null}
    </>
  )
}

function Tile(props: {
  label: string
  checked: boolean
  disabled: boolean
  onPress: () => void
  avatar: MobileBotAvatarSource
  size: number
}) {
  const styles = useThemedStyles(stylesSheet)
  return (
    <Pressable
      accessibilityRole="radio"
      accessibilityState={{ checked: props.checked, disabled: props.disabled }}
      accessibilityLabel={props.label}
      disabled={props.disabled}
      onPress={() => {
        if (!props.checked) {
          triggerSelection()
        }
        props.onPress()
      }}
      style={[styles.tile, props.checked && styles.tileOn]}
    >
      <MobileBotAvatar avatar={props.avatar} size={props.size - 6} />
    </Pressable>
  )
}

const stylesSheet = themedStyleSheet((colors) => ({
  hero: { alignItems: 'center', paddingTop: spacing.sm, paddingBottom: spacing.lg },
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    alignContent: 'flex-start',
    marginTop: spacing.lg
  },
  tile: {
    padding: 1,
    borderRadius: radii.pill,
    borderWidth: 2,
    borderColor: 'transparent'
  },
  tileOn: { borderColor: colors.textPrimary },
  photos: { marginTop: spacing.lg }
}))
