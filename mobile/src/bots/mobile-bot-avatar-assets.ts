import type { ImageSourcePropType } from 'react-native'
import type { BotMascotId } from '../../../src/shared/bot-avatar'

// Literal paths so the bundler follows each; the desktop's own files, so one set of pictures serves both.
export function mobileBotAvatarAsset(id: BotMascotId): ImageSourcePropType {
  switch (id) {
    case 'A1':
      return require('../../../src/shared/bot-avatars/A1.webp')
    case 'B1':
      return require('../../../src/shared/bot-avatars/B1.webp')
    case 'D1':
      return require('../../../src/shared/bot-avatars/D1.webp')
    case 'E1':
      return require('../../../src/shared/bot-avatars/E1.webp')
    case 'F1':
      return require('../../../src/shared/bot-avatars/F1.webp')
    case 'G1':
      return require('../../../src/shared/bot-avatars/G1.webp')
    case 'H1':
      return require('../../../src/shared/bot-avatars/H1.webp')
    case 'H2':
      return require('../../../src/shared/bot-avatars/H2.webp')
    case 'I1':
      return require('../../../src/shared/bot-avatars/I1.webp')
    case 'J1':
      return require('../../../src/shared/bot-avatars/J1.webp')
    case 'K2':
      return require('../../../src/shared/bot-avatars/K2.webp')
    case 'L2':
      return require('../../../src/shared/bot-avatars/L2.webp')
    case 'M1':
      return require('../../../src/shared/bot-avatars/M1.webp')
    case 'N1':
      return require('../../../src/shared/bot-avatars/N1.webp')
    case 'O1':
      return require('../../../src/shared/bot-avatars/O1.webp')
    case 'P3':
      return require('../../../src/shared/bot-avatars/P3.webp')
    case 'Q1':
      return require('../../../src/shared/bot-avatars/Q1.webp')
    case 'R3':
      return require('../../../src/shared/bot-avatars/R3.webp')
    case 'S2':
      return require('../../../src/shared/bot-avatars/S2.webp')
    case 'T1':
      return require('../../../src/shared/bot-avatars/T1.webp')
  }
}
