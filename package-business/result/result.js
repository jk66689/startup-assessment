// package-business/result/result.js
const app = getApp();

function toNumber(value) {
  const num = Number(value);
  return Number.isNaN(num) || value === '' || value === undefined || value === null ? null : num;
}

Page({
  data: {
    score: '',
    tier: ''
  },

  onLoad(options) {
    const score = toNumber(options && options.score) !== null
      ? toNumber(options.score)
      : toNumber(app.globalData.score);

    this.setData({
      score: score === null ? '—' : score,
      tier: score === null ? '暂无' : this.calculateTier(score)
    });

    if (score !== null) {
      app.setSession({ score });
    }
  },

  // 计算分数挡位
  calculateTier(score) {
    if (score >= 36 && score <= 40) return '优秀';
    if (score >= 31 && score <= 35) return '良好';
    if (score >= 26 && score <= 30) return '一般';
    return '待提高';
  },

  onShareAppMessage() {
    return {
      title: '快来看看我的测评结果！',
      path: `/package-business/result/result?score=${encodeURIComponent(this.data.score)}`
    };
  },

  goBack() {
    wx.navigateBack();
  },

  goHome() {
    wx.switchTab({ url: '/pages/index/index' });
  },

  // 一元获取详细报告
  onGetReport() {
    wx.showLoading({ title: '支付中...', mask: true });

    setTimeout(() => {
      wx.hideLoading();
      wx.showToast({ title: '支付成功', icon: 'success', duration: 1200 });
      setTimeout(() => {
        app.setSession({ hasReport: true });
        wx.navigateTo({ url: '/package-business/detail/detail' });
      }, 900);
    }, 1200);
  },

  // 退出报告
  onExitReport() {
    wx.showModal({
      title: '退出测评报告',
      content: '确定要退出测评报告吗？',
      success: res => {
        if (res.confirm) {
          wx.switchTab({ url: '/pages/index/index' });
        }
      }
    });
  }
});
