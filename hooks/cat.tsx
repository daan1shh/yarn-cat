import type { ClientModule } from 'claude-code'

import { LOOP, paint, scene } from './scene'
import type { Run } from './scene'

const TICK_MS = 60
const INKS = ['claude', '#f5923e', '#ff7ab6', '#8a4320', 'claude'] as const

// The loop repeats, so each frame is worked out once and kept.
const frames = new Map<number, Run[][]>()
const frameAt = (tick: number): Run[][] => {
  const t = tick % LOOP
  const frame = frames.get(t) ?? paint(scene(t))
  frames.set(t, frame)
  return frame
}

const Cat: ClientModule<null, number> = (_, surface) => {
  const { Box, Text } = surface.elements

  if (surface.state === undefined) {
    let tick = 0
    surface.every(TICK_MS, () => {
      tick += 1
      if (!surface.isMotionReduced) surface.setState(tick)
    })
  }

  const tick = surface.isMotionReduced ? 12 : (surface.state ?? 0)

  return (
    <Box flexDirection="column" mono>
      {frameAt(tick).map(runs => (
        <Text wrap="truncate">
          {runs.map(run => (
            <Text color={INKS[run.ink] ?? 'claude'}>{run.text}</Text>
          ))}
        </Text>
      ))}
    </Box>
  )
}

export default Cat
