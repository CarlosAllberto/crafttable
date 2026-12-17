// A bot's picture drawn once as the 512 px round PNG its Slack app shows, from the same image every other screen draws.
import { encodeBase64Bytes } from '@/lib/base64-bytes'
import { BOT_AVATAR_SIZE, type BotMascotId } from '../../../../shared/bot-avatar'
import { botGradientSrc } from './bot-gradient-src'

async function loadImage(src: string): Promise<HTMLImageElement> {
  const image = new Image()
  image.src = src
  await image.decode()
  return image
}

/** Base64 PNG of the picture cut to a circle; null when the canvas can't make one. */
export async function drawBotSlackIcon(id: BotMascotId): Promise<string | null> {
  const picture = await loadImage(botGradientSrc(id))
  const canvas = document.createElement('canvas')
  canvas.width = BOT_AVATAR_SIZE
  canvas.height = BOT_AVATAR_SIZE
  try {
    const context = canvas.getContext('2d')
    if (!context) {
      return null
    }
    const half = BOT_AVATAR_SIZE / 2
    context.beginPath()
    context.arc(half, half, half, 0, Math.PI * 2)
    context.clip()
    context.imageSmoothingQuality = 'high'
    context.drawImage(picture, 0, 0, BOT_AVATAR_SIZE, BOT_AVATAR_SIZE)
    const blob = await new Promise<Blob | null>((resolve) => canvas.toBlob(resolve, 'image/png'))
    if (!blob) {
      return null
    }
    return encodeBase64Bytes(new Uint8Array(await blob.arrayBuffer()))
  } finally {
    canvas.width = 0
    canvas.height = 0
  }
}
