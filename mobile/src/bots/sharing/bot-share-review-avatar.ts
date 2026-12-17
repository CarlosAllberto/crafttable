// The picture a shared bot's review shows, as the new bot will look when it keeps the shared picture.
import { isBotMascotId } from '../../../../src/shared/bot-avatar'
import { botInitial } from '../../../../src/shared/bots/bot-avatar-fallback'
import type { MobileBotAvatarSource } from '../host-bot-row-facts'
import type { PhoneShareReview } from './bot-share-receive-operations'

/** The picture the review shows: the shared image, else its gradient, else its first letter. */
export function reviewAvatar(review: {
  avatarDataUrl: PhoneShareReview['avatarDataUrl']
  bot: Pick<PhoneShareReview['bot'], 'name' | 'avatar'>
}): MobileBotAvatarSource {
  const mascot = review.bot.avatar?.mascot
  return review.avatarDataUrl
    ? { kind: 'image', uri: review.avatarDataUrl }
    : mascot && isBotMascotId(mascot)
      ? { kind: 'mascot', id: mascot }
      : { kind: 'text', text: botInitial(review.bot.name) }
}
