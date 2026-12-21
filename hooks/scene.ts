// The scene as dots, painted in braille: each character cell is 2 dots by 4.
export const COLUMNS = 38
export const ROWS = 4
export const LOOP = 64
const W = COLUMNS * 2
const H = ROWS * 4

// 0 is empty, 1 the cat, 2 the yarn, 3 the cat's stripes, 4 the critter.
export type Grid = number[][]
export type Run = { text: string; ink: number }
type Shape = (x: number, y: number) => boolean

const HEAD = [
  '.##.......##.',
  '.###.....###.',
  '.###########.',
  '#############',
  '##...###...##',
  '##...###...##',
  '##...###...##',
  '#####...#####',
  '######.######',
  '.###.#.#.###.',
  '...#######...',
]

const ellipse =
  (cx: number, cy: number, rx: number, ry: number): Shape =>
  (x, y) =>
    ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 <= 1

const limb =
  (ax: number, ay: number, bx: number, by: number, r: number): Shape =>
  (x, y) => {
    const t = ((x - ax) * (bx - ax) + (y - ay) * (by - ay)) / ((bx - ax) ** 2 + (by - ay) ** 2)
    const k = Math.max(0, Math.min(1, t))
    return Math.hypot(x - ax - k * (bx - ax), y - ay - k * (by - ay)) <= r
  }

const smooth = (t: number): number => t * t * (3 - 2 * t)

// The Claude Code critter, without its arms and legs, which move.
const CRITTER = [
  '##############',
  '##############',
  '##..######..##',
  '##..######..##',
  '##############',
  '##############',
  '##############',
  '##############',
]
const CRITTER_X = 58

const NEAR = 33
const FAR = 51
// Where the ball is and how high: batted along the floor to the critter,
// then kicked back to the cat in an arc.
const ballAt = (t: number): { bx: number; loft: number } => {
  if (t < 26) return { bx: NEAR + (FAR - NEAR) * (1 - (1 - t / 26) ** 1.5), loft: 0 }
  if (t < 31) return { bx: FAR, loft: 0 }
  if (t < 58) {
    const p = (t - 31) / 27
    return { bx: FAR - (FAR - NEAR) * p, loft: 6 * Math.sin(Math.PI * p) }
  }
  return { bx: NEAR, loft: 0 }
}

export const scene = (tick: number): Grid => {
  const t = tick % LOOP
  const grid: Grid = Array.from({ length: H }, () => Array<number>(W).fill(0))
  // Fills a shape; `outline` first clears a one-dot edge so parts stay distinct.
  const fill = (shape: Shape, ink: number, outline = false): void => {
    for (const isEdge of outline ? [true, false] : [false]) {
      grid.forEach((row, y) =>
        row.forEach((_, x) => {
          const hit = isEdge
            ? shape(x, y) || shape(x - 1, y) || shape(x + 1, y) || shape(x, y - 1) || shape(x, y + 1)
            : shape(x, y)
          if (hit) row[x] = isEdge ? 0 : ink
        }),
      )
    }
  }

  // Tail, striped at the tip and swaying.
  const sway = Math.sin((t / LOOP) * Math.PI * 4)
  const tail = limb(2.2, 9, 2.8 + sway * 1.6, 3.5, 1.1)
  fill(limb(5, 13, 2.2, 9, 1.1), 1)
  fill(tail, 1)
  fill((x, y) => tail(x, y) && y < 4, 3)

  // Body with tabby stripes curving down the back, then the back paw.
  const body = ellipse(11.5, 11.2, 8.5, 4.9)
  // A cell holds one color, so a stripe is one cell (two dots) wide.
  const isStripe: Shape = (x, y) => y < 12 && x > 4 && x < 14 && Math.floor(x / 2) % 2 === 1
  fill(body, 1)
  fill((x, y) => body(x, y) && isStripe(x, y), 3)
  fill(ellipse(9.5, 14.2, 4, 1.3), 1, true)

  // Yarn: a strand trailing from the cat, then the ball with its turning wraps.
  const { bx, loft } = ballAt(t)
  const by = 11.2 - loft
  for (let x = 29; x < bx - 2; x += 1) {
    const row = grid[Math.round(14.4 + 0.6 * Math.sin(x * 0.9) - loft * ((x - 29) / (bx - 29)) ** 2)]
    if (row) row[x] = 2
  }
  const turn = (bx - NEAR) / 4
  fill((x, y) => {
    const dx = x - bx
    const dy = y - by
    const d = Math.hypot(dx, dy)
    if (d > 4.1) return false
    if (d > 3.1) return true
    const u = dx * Math.cos(turn) + dy * Math.sin(turn)
    const v = dy * Math.cos(turn) - dx * Math.sin(turn)
    const bend = u + (v * v) / 9
    return ((bend % 3) + 3) % 3 >= 1.1
  }, 2, true)

  // Head leans to the ball for the bat, a whole cell so its mark holds.
  const isPouncing = t >= 54 || t < 4
  const hx = isPouncing ? 16 : 14
  const hy = 1
  const isBlinking = t >= 22 && t < 25
  const glint = bx > 42 ? 2 : 1
  fill((x, y) => HEAD[y - hy]?.[x - hx] !== undefined, 0)
  HEAD.forEach((line, y) =>
    [...line].forEach((c, x) => {
      const row = grid[y + hy]
      if (!row) return
      // Eyes: a dark socket with a glint on the side the ball is.
      const eyeX = x >= 8 ? x - 8 : x - 2
      const isEye = y >= 4 && y <= 6 && eyeX >= 0 && eyeX <= 2
      const isLit = isBlinking ? y !== 5 : y === 4 && eyeX === glint
      const isMark = y + hy < 4 && x >= 5 && x <= 7
      row[x + hx] = c === '#' || (isEye && isLit) ? (isMark ? 3 : 1) : 0
    }),
  )

  // Front paws: one planted, one that lifts and bats.
  fill(ellipse(18.5, 14.2, 2.6, 1.3), 1, true)
  const lift = t < 5 ? 0.4 : t < 48 ? 0 : t < 60 ? smooth((t - 48) / 12) : 1 - (t - 60) / 6
  const reach = t < 6 ? 3 * (1 - t / 6) : t >= 60 ? (t - 60) * 0.75 : 0
  fill(limb(23, 14, 25 + reach + lift * 2, 14 - lift * 4.5, 1.3), 1, true)

  // The critter: it hops with its arms up once it has kicked.
  const isCheering = t >= 34 && t < 46
  const cy = isCheering && t % 6 < 3 ? 2 : 3
  const isCritterBlinking = t >= 12 && t < 15
  CRITTER.forEach((line, y) =>
    [...line].forEach((c, x) => {
      const row = grid[y + cy]
      if (row && (c === '#' || (isCritterBlinking && y === 2))) row[x + CRITTER_X] = 4
    }),
  )
  const armY = isCheering ? cy + 1 : cy + 4
  const isArm: Shape = (x, y) =>
    y >= armY && y < armY + 2 &&
    ((x >= CRITTER_X - 2 && x < CRITTER_X) || (x >= CRITTER_X + 14 && x < CRITTER_X + 16))
  fill(isArm, 4)

  // Legs: the front one winds up, swings at the ball, and comes back down.
  const legTop = cy + CRITTER.length
  for (const legX of [3, 9, 12]) {
    fill((x, y) => x === CRITTER_X + legX && y >= legTop && y < legTop + 4, 4)
  }
  const swing =
    t < 24 || t >= 38 ? 0 : t < 29 ? (-2 * (t - 24)) / 5 : t < 32 ? -2 + (8 * (t - 28)) / 3 : 6 - (t - 31)
  const footX = CRITTER_X + 0.5 - Math.max(-2, Math.min(5, swing))
  const footY = swing > 0 ? legTop + 3 - swing * 0.4 : legTop + 3
  fill(limb(CRITTER_X + 0.5, legTop - 0.5, footX, footY, swing === 0 ? 0.5 : 0.8), 4)

  return grid
}

const BITS = [
  [0x01, 0x08],
  [0x02, 0x10],
  [0x04, 0x20],
  [0x40, 0x80],
]

// Each row as runs of one color; a shared cell takes whichever has more dots.
export const paint = (grid: Grid): Run[][] =>
  Array.from({ length: ROWS }, (_, row) => {
    const runs: Run[] = []
    for (let column = 0; column < COLUMNS; column += 1) {
      let bits = 0
      const dots = [0, 0, 0, 0, 0]
      BITS.forEach((pair, dy) =>
        pair.forEach((bit, dx) => {
          const ink = grid[row * 4 + dy]?.[column * 2 + dx] ?? 0
          if (ink === 0) return
          bits |= bit
          dots[ink] = (dots[ink] ?? 0) + 1
        }),
      )
      const last = runs[runs.length - 1]
      const text = bits === 0 ? ' ' : String.fromCharCode(0x2800 + bits)
      const ink = bits === 0 ? (last?.ink ?? 1) : dots.indexOf(Math.max(...dots))
      if (last && last.ink === ink) last.text += text
      else runs.push({ text, ink })
    }
    return runs
  })
