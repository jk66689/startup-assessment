// pages/profile/profile.js
const app = getApp();
const api = require('../../services/api.js');
const HISTORY_KEY = 'test_history_v1';

Page({
  data: {
    userInfo: {},
    userId: '',
    hasLogin: false,

    // 会员状态
    isVip: false,
    vipExpireDate: '',

    // 测评记录
    testHistory: [],
    completedTests: 0,
    avgScore: 0,
    totalMinutes: 0,

    loading: false
  },

  onLoad() {
    if (!app.globalData.hasLogin) {
      wx.reLaunch({ url: '/pages/login/login' });
    }
  },

  onShow() {
    if (!app.globalData.hasLogin) {
      wx.reLaunch({ url: '/pages/login/login' });
      return;
    }
    this.loadUserInfo();
    this.loadTestHistory();
  },

  loadUserInfo() {
    this.setData({
      userInfo: app.globalData.userInfo || {},
      userId: app.globalData.userId || 'guest_001',
      hasLogin: !!app.globalData.hasLogin,
      isVip: !!app.globalData.isVip,
      vipExpireDate: '2024-12-31'
    });
  },

  // 优先读取真实产生的记录，首次使用时使用原有示例数据
  loadTestHistory() {
    this.setData({ loading: true });
    let history = null;
    try {
      history = wx.getStorageSync(HISTORY_KEY);
    } catch (err) {
      history = null;
    }

    if (!Array.isArray(history) || history.length === 0) {
      history = this.getDefaultHistory();
    }

    const completedTests = history.filter(item => item.status === 'completed').length;
    const scores = history
      .filter(item => item.status === 'completed' && item.score)
      .map(item => Number(item.score));
    const avgScore = scores.length
      ? Math.round(scores.reduce((a, b) => a + b, 0) / scores.length)
      : 0;
    const totalMinutes = history.reduce((total, item) => total + (item.minutes || 0), 0);

    this.setData({
      testHistory: history,
      completedTests,
      avgScore,
      totalMinutes,
      loading: false
    });
  },

  getDefaultHistory() {
    return [
      {
        id: '1',
        title: '创业者测评',
        score: 88,
        time: '2024-01-15 14:30',
        status: 'completed',
        icon: '👤',
        color: '#FF6B6B',
        progress: 100,
        minutes: 15
      },
      {
        id: '2',
        title: '创业项目测评',
        score: 92,
        time: '2024-01-10 10:20',
        status: 'completed',
        icon: '📈',
        color: '#4ECDC4',
        progress: 100,
        minutes: 10
      },
      {
        id: '3',
        title: '创业者测评',
        score: null,
        time: '2024-01-05 16:45',
        status: 'incomplete',
        icon: '👤',
        color: '#FF6B6B',
        progress: 45,
        minutes: 7
      }
    ];
  },

  // 查看测评结果 / 继续未完成的测评
  viewResult(e) {
    const index = Number(e.currentTarget.dataset.index);
    const test = this.data.testHistory[index];
    if (!test) return;

    if (test.status === 'completed') {
      app.setSession({ score: test.score });
      wx.navigateTo({
        url: `/package-business/result/result?score=${test.score}&title=${encodeURIComponent(test.title)}`
      });
    } else {
      wx.navigateTo({
        url: `/package-business/test/test?testId=${test.id}&continue=true`
      });
    }
  },

  goToLogin() {
    wx.navigateTo({ url: '/pages/login/login' });
  },

  // 主动登录入口：与登录页复用同一套会话逻辑
  goToLoginWithApi() {
    wx.showLoading({ title: '登录中...', mask: true });
    api.user.login({ nickName: '创业者用户', avatar: '' })
      .then(res => {
        wx.hideLoading();
        const data = (res && res.data && res.data.data) || {};
        app.setSession({
          hasLogin: true,
          userId: data.userId || 'user_001',
          userInfo: { nickName: '创业者用户' }
        });
        this.loadUserInfo();
        wx.showToast({ title: '登录成功', icon: 'success' });
      })
      .catch(() => {
        wx.hideLoading();
        wx.showToast({ title: '登录失败', icon: 'none' });
      });
  },

  goToVip() {
    wx.showModal({
      title: '升级会员',
      content: '会员功能正在开发中，敬请期待！',
      showCancel: false
    });
  },

  goToTest() {
    wx.switchTab({ url: '/pages/index/index' });
  },

  goToAbout() {
    wx.showModal({
      title: '关于我们',
      content: '创业能力测评小程序\n版本：v1.0.0\n\n专注于为创业者提供专业的自我评估和项目评估服务。',
      showCancel: false
    });
  },

  goToFeedback() {
    wx.showModal({
      title: '意见反馈',
      content: '反馈功能正在开发中，敬请期待！',
      showCancel: false
    });
  },

  goToSetting() {
    wx.showModal({
      title: '设置',
      content: '设置功能正在开发中，敬请期待！',
      showCancel: false
    });
  },

  logout() {
    wx.showModal({
      title: '提示',
      content: '确定要退出登录吗？',
      success: res => {
        if (!res.confirm) return;
        app.clearSession();
        this.setData({ userInfo: {}, hasLogin: false, isVip: false });
        wx.showToast({ title: '已退出登录', icon: 'success' });
        setTimeout(() => {
          wx.reLaunch({ url: '/pages/login/login' });
        }, 600);
      }
    });
  },

  onPullDownRefresh() {
    this.loadUserInfo();
    this.loadTestHistory();
    wx.stopPullDownRefresh();
  }
});
