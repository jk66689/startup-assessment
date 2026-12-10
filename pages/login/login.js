// pages/login/login.js
const app = getApp();
const api = require('../../services/api.js');

function getLoginCode() {
  return new Promise((resolve, reject) => {
    wx.login({
      success(res) {
        if (res.code) {
          resolve(res.code);
        } else {
          reject(new Error('微信登录凭证获取失败'));
        }
      },
      fail: reject
    });
  });
}

Page({
  data: {
    wechatLoading: false,
    error: ''
  },

  onLoad() {
    // 已登录时不再停留在本页，避免每次冷启动都看到登录页
    if (app.globalData.hasLogin) {
      wx.switchTab({ url: '/pages/index/index' });
    }
  },

  // 合规的微信登录：wx.login 换取 code，不再使用已废弃的 getUserInfo 按钮
  handleWechatLogin() {
    if (this.data.wechatLoading) return;
    this.setData({ wechatLoading: true, error: '' });

    const nickName = (app.globalData.userInfo && app.globalData.userInfo.nickName) || '微信用户';

    getLoginCode()
      .then(code => api.user.login({ code, userInfo: { nickName, avatarUrl: '' } }, { title: '登录中...' }))
      .then(res => {
        const data = (res && res.data && res.data.data) || {};
        this.finishLogin({
          userId: data.userId || ('user_' + Date.now()),
          nickName,
          message: '登录成功'
        });
      })
      .catch(err => {
        console.warn('在线登录失败，使用本地体验模式:', err);
        // 服务端不可用时仍可体验小程序核心流程
        this.finishLogin({
          userId: 'user_' + Date.now(),
          nickName,
          message: '已进入体验模式'
        });
      });
  },

  finishLogin({ userId, nickName, message }) {
    app.setSession({
      hasLogin: true,
      userStatus: 'normal',
      userId,
      userInfo: { nickName }
    });
    this.setData({ wechatLoading: false });

    wx.showToast({ title: message, icon: 'success', duration: 1200 });
    setTimeout(() => {
      wx.switchTab({ url: '/pages/index/index' });
    }, 900);
  }
});
