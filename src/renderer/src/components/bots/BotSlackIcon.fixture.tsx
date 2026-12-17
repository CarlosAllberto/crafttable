import { useEffect, useState } from 'react'
import { defineFixture, type ComponentFixture } from '../../component-fixtures/component-fixture'
import type { BotMascotId } from '../../../../shared/bot-avatar'
import { BotAvatar } from './BotAvatar'
import { drawBotSlackIcon } from './bot-slack-icon-raster'

// Each row: the in-app picture and the exact 512 px PNG sent to Slack.
function SlackIconRow({ id }: { id: BotMascotId }): React.JSX.Element {
  const [png, setPng] = useState<string | null>(null)
  useEffect(() => {
    void drawBotSlackIcon(id).then(setPng)
  }, [id])
  return (
    <div className="flex items-end gap-4">
      <figure className="flex flex-col items-center gap-1">
        <BotAvatar
          bot={{ id, hostId: 'local', name: id, avatar: `mascot:${id}` }}
          className="size-32"
        />
        <figcaption className="text-xs text-muted-foreground">In CraftTable</figcaption>
      </figure>
      <figure className="flex flex-col items-center gap-1">
        {png ? <img src={`data:image/png;base64,${png}`} alt="" className="size-32" /> : null}
        <figcaption className="text-xs text-muted-foreground">
          Slack (the PNG sent, 512 px)
        </figcaption>
      </figure>
    </div>
  )
}

function row(id: BotMascotId): ComponentFixture {
  return defineFixture({
    width: 480,
    render: () => (
      <div className="p-3">
        <SlackIconRow id={id} />
      </div>
    ),
    // Wait for the drawing.
    interact: () => new Promise((resolve) => setTimeout(resolve, 4000))
  })
}

export const indigo = row('A1')
export const teal = row('B1')
