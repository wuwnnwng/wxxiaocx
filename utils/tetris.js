const COLS = 10
const ROWS = 20

const COLORS = {
  I: '#22d3ee',
  O: '#facc15',
  T: '#a78bfa',
  S: '#4ade80',
  Z: '#f87171',
  J: '#60a5fa',
  L: '#fb923c',
  G: '#334155'
}

const SHAPES = {
  I: [
    [[0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0], [0, 0, 0, 0]],
    [[0, 0, 1, 0], [0, 0, 1, 0], [0, 0, 1, 0], [0, 0, 1, 0]],
    [[0, 0, 0, 0], [0, 0, 0, 0], [1, 1, 1, 1], [0, 0, 0, 0]],
    [[0, 1, 0, 0], [0, 1, 0, 0], [0, 1, 0, 0], [0, 1, 0, 0]]
  ],
  O: [
    [[1, 1], [1, 1]],
    [[1, 1], [1, 1]],
    [[1, 1], [1, 1]],
    [[1, 1], [1, 1]]
  ],
  T: [
    [[0, 1, 0], [1, 1, 1], [0, 0, 0]],
    [[0, 1, 0], [0, 1, 1], [0, 1, 0]],
    [[0, 0, 0], [1, 1, 1], [0, 1, 0]],
    [[0, 1, 0], [1, 1, 0], [0, 1, 0]]
  ],
  S: [
    [[0, 1, 1], [1, 1, 0], [0, 0, 0]],
    [[0, 1, 0], [0, 1, 1], [0, 0, 1]],
    [[0, 0, 0], [0, 1, 1], [1, 1, 0]],
    [[1, 0, 0], [1, 1, 0], [0, 1, 0]]
  ],
  Z: [
    [[1, 1, 0], [0, 1, 1], [0, 0, 0]],
    [[0, 0, 1], [0, 1, 1], [0, 1, 0]],
    [[0, 0, 0], [1, 1, 0], [0, 1, 1]],
    [[0, 1, 0], [1, 1, 0], [1, 0, 0]]
  ],
  J: [
    [[1, 0, 0], [1, 1, 1], [0, 0, 0]],
    [[0, 1, 1], [0, 1, 0], [0, 1, 0]],
    [[0, 0, 0], [1, 1, 1], [0, 0, 1]],
    [[0, 1, 0], [0, 1, 0], [1, 1, 0]]
  ],
  L: [
    [[0, 0, 1], [1, 1, 1], [0, 0, 0]],
    [[0, 1, 0], [0, 1, 0], [0, 1, 1]],
    [[0, 0, 0], [1, 1, 1], [1, 0, 0]],
    [[1, 1, 0], [0, 1, 0], [0, 1, 0]]
  ]
}

const PIECE_TYPES = Object.keys(SHAPES)

function createEmptyBoard() {
  return Array.from({ length: ROWS }, () => Array(COLS).fill(null))
}

function createPiece(type) {
  return {
    type,
    rotation: 0,
    x: Math.floor(COLS / 2) - 1,
    y: 0
  }
}

function randomType(bag) {
  if (!bag.length) {
    const next = PIECE_TYPES.slice()
    for (let i = next.length - 1; i > 0; i -= 1) {
      const j = Math.floor(Math.random() * (i + 1))
      const tmp = next[i]
      next[i] = next[j]
      next[j] = tmp
    }
    bag.push(...next)
  }
  return bag.shift()
}

function getMatrix(piece) {
  return SHAPES[piece.type][piece.rotation]
}

function forEachCell(piece, callback) {
  const matrix = getMatrix(piece)
  for (let r = 0; r < matrix.length; r += 1) {
    for (let c = 0; c < matrix[r].length; c += 1) {
      if (matrix[r][c]) {
        callback(piece.x + c, piece.y + r)
      }
    }
  }
}

function collides(board, piece) {
  let hit = false
  forEachCell(piece, (x, y) => {
    if (x < 0 || x >= COLS || y >= ROWS) {
      hit = true
      return
    }
    if (y >= 0 && board[y][x]) {
      hit = true
    }
  })
  return hit
}

function mergePiece(board, piece) {
  forEachCell(piece, (x, y) => {
    if (y >= 0 && y < ROWS && x >= 0 && x < COLS) {
      board[y][x] = piece.type
    }
  })
}

function clearLines(board) {
  let cleared = 0
  for (let r = ROWS - 1; r >= 0; r -= 1) {
    if (board[r].every((cell) => cell)) {
      board.splice(r, 1)
      board.unshift(Array(COLS).fill(null))
      cleared += 1
      r += 1
    }
  }
  return cleared
}

function scoreForLines(lines, level) {
  const table = [0, 100, 300, 500, 800]
  return (table[lines] || 0) * level
}

function dropInterval(level) {
  return Math.max(120, 800 - (level - 1) * 70)
}

function getGhostY(board, piece) {
  const ghost = { ...piece }
  while (!collides(board, { ...ghost, y: ghost.y + 1 })) {
    ghost.y += 1
  }
  return ghost.y
}

function buildCells(board, piece) {
  const cells = board.map((row) => row.map((cell) => (cell ? COLORS[cell] : '')))
  if (!piece) return cells

  const ghostY = getGhostY(board, piece)
  forEachCell({ ...piece, y: ghostY }, (x, y) => {
    if (y >= 0 && y < ROWS && x >= 0 && x < COLS && !cells[y][x]) {
      cells[y][x] = COLORS.G
    }
  })

  forEachCell(piece, (x, y) => {
    if (y >= 0 && y < ROWS && x >= 0 && x < COLS) {
      cells[y][x] = COLORS[piece.type]
    }
  })

  return cells
}

function previewCells(type) {
  const size = 4
  const grid = Array.from({ length: size }, () => Array(size).fill(''))
  if (!type) return grid
  const matrix = SHAPES[type][0]
  const offsetX = Math.floor((size - matrix[0].length) / 2)
  const offsetY = Math.floor((size - matrix.length) / 2)
  for (let r = 0; r < matrix.length; r += 1) {
    for (let c = 0; c < matrix[r].length; c += 1) {
      if (matrix[r][c]) {
        grid[offsetY + r][offsetX + c] = COLORS[type]
      }
    }
  }
  return grid
}

function createGame() {
  const bag = []
  const board = createEmptyBoard()
  const current = createPiece(randomType(bag))
  const next = randomType(bag)
  return {
    board,
    bag,
    current,
    next,
    hold: null,
    canHold: true,
    score: 0,
    lines: 0,
    level: 1,
    status: 'ready',
    lastDropAt: 0
  }
}

function spawn(state) {
  state.current = createPiece(state.next)
  state.next = randomType(state.bag)
  state.canHold = true
  if (collides(state.board, state.current)) {
    state.status = 'over'
    state.current = null
  }
}

function lock(state) {
  mergePiece(state.board, state.current)
  const cleared = clearLines(state.board)
  if (cleared) {
    state.lines += cleared
    state.score += scoreForLines(cleared, state.level)
    state.level = Math.floor(state.lines / 10) + 1
  }
  spawn(state)
}

function move(state, dx, dy) {
  if (state.status !== 'playing' || !state.current) return false
  const next = { ...state.current, x: state.current.x + dx, y: state.current.y + dy }
  if (collides(state.board, next)) return false
  state.current = next
  return true
}

function rotate(state, dir) {
  if (state.status !== 'playing' || !state.current) return false
  const piece = state.current
  const nextRotation = (piece.rotation + dir + 4) % 4
  const kicks = [0, -1, 1, -2, 2]
  for (let i = 0; i < kicks.length; i += 1) {
    const candidate = {
      ...piece,
      rotation: nextRotation,
      x: piece.x + kicks[i]
    }
    if (!collides(state.board, candidate)) {
      state.current = candidate
      return true
    }
  }
  return false
}

function hardDrop(state) {
  if (state.status !== 'playing' || !state.current) return
  let distance = 0
  while (move(state, 0, 1)) {
    distance += 1
  }
  state.score += distance * 2
  lock(state)
}

function softDrop(state) {
  if (!move(state, 0, 1)) {
    lock(state)
    return false
  }
  state.score += 1
  return true
}

function hold(state) {
  if (state.status !== 'playing' || !state.current || !state.canHold) return
  const currentType = state.current.type
  if (state.hold) {
    state.current = createPiece(state.hold)
    state.hold = currentType
  } else {
    state.hold = currentType
    spawn(state)
  }
  state.canHold = false
}

function tick(state, now) {
  if (state.status !== 'playing' || !state.current) return
  const interval = dropInterval(state.level)
  if (now - state.lastDropAt < interval) return
  state.lastDropAt = now
  if (!move(state, 0, 1)) {
    lock(state)
  }
}

function getRenderState(state) {
  return {
    cells: buildCells(state.board, state.current),
    nextCells: previewCells(state.next),
    holdCells: previewCells(state.hold),
    score: state.score,
    lines: state.lines,
    level: state.level,
    status: state.status
  }
}

module.exports = {
  COLS,
  ROWS,
  COLORS,
  createGame,
  move,
  rotate,
  hardDrop,
  softDrop,
  hold,
  tick,
  getRenderState
}
