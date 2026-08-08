const app = getApp()
const tetris = require('../../utils/tetris')

Page({
  data: {
    cells: [],
    nextCells: [],
    holdCells: [],
    score: 0,
    lines: 0,
    level: 1,
    highScore: 0,
    status: 'ready',
    statusText: '准备开始',
    primaryText: '开始'
  },

  game: null,
  loopTimer: null,
  softDropTimer: null,
  moveTimer: null,

  onLoad() {
    this.resetGame()
  },

  onUnload() {
    this.stopLoop()
    this.clearSoftDrop()
    this.clearMoveRepeat()
  },

  onHide() {
    if (this.game && this.game.status === 'playing') {
      this.pauseGame()
    }
  },

  resetGame() {
    this.stopLoop()
    this.game = tetris.createGame()
    this.syncView()
    this.setData({
      highScore: app.globalData.highScore || 0,
      statusText: '准备开始',
      primaryText: '开始'
    })
  },

  syncView() {
    const render = tetris.getRenderState(this.game)
    let statusText = '准备开始'
    let primaryText = '开始'
    if (render.status === 'paused') {
      statusText = '已暂停'
      primaryText = '继续'
    } else if (render.status === 'over') {
      statusText = '游戏结束'
      primaryText = '再来一局'
    }

    this.setData({
      cells: render.cells,
      nextCells: render.nextCells,
      holdCells: render.holdCells,
      score: render.score,
      lines: render.lines,
      level: render.level,
      status: render.status,
      statusText,
      primaryText
    })
  },

  startLoop() {
    this.stopLoop()
    this.game.lastDropAt = Date.now()
    this.loopTimer = setInterval(() => {
      if (!this.game || this.game.status !== 'playing') return
      tetris.tick(this.game, Date.now())
      this.syncView()
      if (this.game.status === 'over') {
        this.onGameOver()
      }
    }, 50)
  },

  stopLoop() {
    if (this.loopTimer) {
      clearInterval(this.loopTimer)
      this.loopTimer = null
    }
  },

  startPlaying() {
    this.game.status = 'playing'
    this.startLoop()
    this.syncView()
  },

  pauseGame() {
    if (!this.game || this.game.status !== 'playing') return
    this.game.status = 'paused'
    this.stopLoop()
    this.clearSoftDrop()
    this.clearMoveRepeat()
    this.syncView()
  },

  resumeGame() {
    if (!this.game || this.game.status !== 'paused') return
    this.startPlaying()
  },

  onPrimaryAction() {
    if (!this.game) return
    if (this.game.status === 'ready') {
      this.startPlaying()
      return
    }
    if (this.game.status === 'paused') {
      this.resumeGame()
      return
    }
    if (this.game.status === 'over') {
      this.resetGame()
      this.startPlaying()
    }
  },

  onPauseToggle() {
    if (!this.game) return
    if (this.game.status === 'playing') {
      this.pauseGame()
    } else if (this.game.status === 'paused') {
      this.resumeGame()
    }
  },

  onLeft() {
    this.repeatMove(-1, 0)
  },

  onRight() {
    this.repeatMove(1, 0)
  },

  repeatMove(dx, dy) {
    if (!this.game || this.game.status !== 'playing') return
    this.clearMoveRepeat()
    tetris.move(this.game, dx, dy)
    this.syncView()
    this.moveTimer = setTimeout(() => {
      this.moveTimer = setInterval(() => {
        if (!this.game || this.game.status !== 'playing') {
          this.clearMoveRepeat()
          return
        }
        tetris.move(this.game, dx, dy)
        this.syncView()
      }, 60)
    }, 180)
  },

  clearMoveRepeat() {
    if (this.moveTimer) {
      clearTimeout(this.moveTimer)
      clearInterval(this.moveTimer)
      this.moveTimer = null
    }
  },

  onRotate() {
    if (!this.game || this.game.status !== 'playing') return
    tetris.rotate(this.game, 1)
    this.syncView()
  },

  onHardDrop() {
    if (!this.game || this.game.status !== 'playing') return
    tetris.hardDrop(this.game)
    this.syncView()
    if (this.game.status === 'over') {
      this.onGameOver()
    }
  },

  onSoftDropStart() {
    if (!this.game || this.game.status !== 'playing') return
    this.clearSoftDrop()
    tetris.softDrop(this.game)
    this.syncView()
    this.softDropTimer = setInterval(() => {
      if (!this.game || this.game.status !== 'playing') {
        this.clearSoftDrop()
        return
      }
      tetris.softDrop(this.game)
      this.syncView()
      if (this.game.status === 'over') {
        this.onGameOver()
      }
    }, 50)
  },

  onSoftDropEnd() {
    this.clearSoftDrop()
  },

  onMoveEnd() {
    this.clearMoveRepeat()
  },

  clearSoftDrop() {
    if (this.softDropTimer) {
      clearInterval(this.softDropTimer)
      this.softDropTimer = null
    }
  },

  onHold() {
    if (!this.game || this.game.status !== 'playing') return
    tetris.hold(this.game)
    this.syncView()
    if (this.game.status === 'over') {
      this.onGameOver()
    }
  },

  onGameOver() {
    this.stopLoop()
    this.clearSoftDrop()
    this.clearMoveRepeat()
    const score = this.game.score
    if (score > (app.globalData.highScore || 0)) {
      app.globalData.highScore = score
      try {
        wx.setStorageSync('tetris_high_score', score)
      } catch (e) {
        // ignore storage errors
      }
      this.setData({ highScore: score })
    }
    this.syncView()
  }
})
