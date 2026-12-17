import type { BotMascotId } from '../../../../shared/bot-avatar'

const urls = import.meta.glob<string>('../../../../shared/bot-avatars/*.webp', {
  eager: true,
  query: '?url',
  import: 'default'
})
const byId = new Map<string, string>(
  Object.entries(urls).map(([path, url]) => [path.slice(path.lastIndexOf('/') + 1, -5), url])
)
const known = new Set(byId.values())

/** The bot's grainy gradient picture (a square image) as a URL. */
export function botGradientSrc(id: BotMascotId): string {
  return byId.get(id) ?? ''
}

/** A gradient picture is cut round by its tile, so the tile and veil follow. */
export function isBotGradientSrc(src: string | null): boolean {
  return src !== null && known.has(src)
}
