const app = getApp()

Page({
  data: {
    highScore: 0
  },

  onShow() {
    this.setData({
      highScore: app.globalData.highScore || 0
    })
  },

  startGame() {
    wx.navigateTo({
      url: '/pages/game/game'
    })
  }
})
