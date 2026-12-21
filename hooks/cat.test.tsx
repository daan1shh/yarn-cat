import { expect, test } from 'claude-code/testing'

import { COLUMNS, LOOP, ROWS, paint, scene } from './scene'

const SPINNER = {
  plugin: 'yarn-cat',
  component: 'Spinner',
  props: { word: 'Combobulating', message: null, suffix: '…', mode: 'thinking' },
} as const

test('every frame fills the same box', () => {
  for (let tick = 0; tick < LOOP; tick += 1) {
    const widths = paint(scene(tick)).map(runs => runs.map(run => run.text).join('').length)
    expect(widths).toEqual(Array(ROWS).fill(COLUMNS))
  }
})

test('the cat plays and the spinner stays', async ($, on) => {
  on('ui.render', ($, e) => {
    const { Text } = $.ui.resolve(e)
    return <Text>engine spinner</Text>
  })

  for (const surface of ['terminal', 'desktop'] as const) {
    const ui = await $.ui.mount({ ...SPINNER, surface })
    expect(await ui.find({ type: 'Text', text: /engine spinner/ })).toBeDefined()
    const drawing = async () =>
      (await ui.findAll({ type: 'Text', in: 'cat' })).map(text => text.text).join('\n')
    await ui.advance(600)
    const before = await drawing()
    expect(/[\u2801-\u28ff]/.test(before)).toBe(true)
    await ui.advance(600)
    expect((await drawing()) === before).toBe(false)
    await ui.unmount()
  }
})
