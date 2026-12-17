// A bot's gradient reaches Slack as a 512 px PNG a window draws from today's art, kept in the bot's host's app data
// under a name that says which look it shows, so a stale one is never sent for a newer look. Until one is drawn, the host
// leaves the last drawing (or, with none, sends the mascot id).
import { parseBotAvatar } from '../bot-avatar'
import type { Bot } from '../bot-types'

// Bump the version of an affected look when its artwork changes.
const SLACK_ICON_ART_VERSION = 'v5'

const SLACK_ICON_FILE = /^v\d+(?:-[A-Za-z0-9]+)+\.png$/

type LookedBot = Pick<Bot, 'avatar'>

/** The look a drawn icon must show, as a file-name-safe key; null when the picture is not a mascot. */
export function botSlackIconLook(bot: LookedBot): string | null {
  const parsed = parseBotAvatar(bot.avatar)
  if (parsed?.kind !== 'mascot') {
    return null
  }
  return [SLACK_ICON_ART_VERSION, parsed.id].join('-')
}

export function botSlackIconFile(look: string): string {
  return `${look}.png`
}

/** A drawn icon's file name, as Orca writes them; anything else in the folder is left alone. */
export function isBotSlackIconFile(name: string): boolean {
  return SLACK_ICON_FILE.test(name)
}
