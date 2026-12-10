// app.js
const SESSION_KEY = 'mp_session_v1';

const DEFAULT_EVALUATION = '你是一位很有潜力的创业者！继续加油，相信你一定能取得成功！';

App({
  globalData: {
    userInfo: { nickName: '创业者' },
    userStatus: 'normal',
    userId: 'user_001',
    hasLogin: false,
    score: '',
    evaluation: DEFAULT_EVALUATION,
    isVip: false
  },

  onLaunch() {
    this.restoreSession();
  },

  // 从本地缓存恢复登录态，避免冷启动总是回到登录页
  restoreSession() {
    try {
      const session = wx.getStorageSync(SESSION_KEY) || {};
      if (session.hasLogin) {
        this.globalData.hasLogin = true;
        this.globalData.userInfo = session.userInfo || this.globalData.userInfo;
        this.globalData.userId = session.userId || this.globalData.userId;
        this.globalData.userStatus = session.userStatus || 'normal';
        this.globalData.score = session.score === undefined ? '' : session.score;
        this.globalData.evaluation = session.evaluation || DEFAULT_EVALUATION;
        this.globalData.isVip = !!session.isVip;
      }
    } catch (err) {
      console.warn('恢复登录态失败:', err);
    }
  },

  // 统一保存登录态与测评数据
  setSession(patch = {}) {
    const data = Object.assign({}, this.globalData, patch);
    this.globalData = data;
    try {
      wx.setStorageSync(SESSION_KEY, {
        hasLogin: data.hasLogin,
        userInfo: data.userInfo,
        userId: data.userId,
        userStatus: data.userStatus,
        score: data.score,
        evaluation: data.evaluation,
        isVip: data.isVip
      });
      if (patch.score !== undefined) {
        wx.setStorageSync('last_score', patch.score);
      }
    } catch (err) {
      console.warn('保存登录态失败:', err);
    }
  },

  // 退出登录：保留测评草稿与历史，只清除会话信息
  clearSession() {
    this.globalData.hasLogin = false;
    this.globalData.userInfo = { nickName: '创业者' };
    this.globalData.userId = 'user_001';
    this.globalData.userStatus = 'normal';
    this.globalData.isVip = false;
    try {
      wx.removeStorageSync(SESSION_KEY);
    } catch (err) {
      console.warn('清除登录态失败:', err);
    }
  }
});
