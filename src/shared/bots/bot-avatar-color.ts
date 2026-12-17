// A bot's stored picture background. The picture is a gradient now, so the field is kept only so older bots load.
import * as z from 'zod'
import { lazyZodSchema } from '../schema/lazy-zod-schema'

/** Any hex a bot stored once; nothing reads it any more. */
export const BotAvatarColorSchema = lazyZodSchema(() => z.string().regex(/^#[0-9a-f]{6}$/))
