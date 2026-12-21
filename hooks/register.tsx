import type { Register } from 'claude-code'

import { COLUMNS, ROWS } from './scene'

export const register: Register = on => {
  on('ui.render', { component: 'Spinner' }, async ($, e, next) => {
    // VS Code has no Client element, and a narrow window has no room.
    const hasRoom = (e.viewport?.columns ?? 80) >= COLUMNS + 4
    if ((e.surface !== 'terminal' && e.surface !== 'desktop') || !hasRoom) {
      return next(e)
    }

    const { Box, Client } = $.ui.resolve(e)

    return (
      <Box flexDirection="column">
        <Client key="cat" module="./cat.tsx" width={COLUMNS} height={ROWS} />
        {await next(e)}
      </Box>
    )
  })
}
