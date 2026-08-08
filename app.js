App({
  onLaunch() {
    try {
      const highScore = wx.getStorageSync('tetris_high_score') || 0
      this.globalData.highScore = highScore
    } catch (e) {
      this.globalData.highScore = 0
    }
  },
  globalData: {
    highScore: 0
  }
})
