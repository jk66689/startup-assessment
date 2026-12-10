// pages/index/index.js
const app = getApp();
const api = require('../../services/api.js');
const fallback = require('../../services/fallback.js');

Page({
  data: {
    categories: [
      { id: 'entrepreneur', name: '创业者测评', icon: 'user' },
      { id: 'project', name: '创业项目测评', icon: 'trend' }
    ],
    currentCategory: 'entrepreneur',
    searchKeyword: '',
    questionnaires: [],
    selectedQuestionnaire: '',
    selectedQuestionnaireData: null,
    loading: false,
    noData: false,
    hasLogin: true,
    isDrawerOpen: false
  },

  onLoad() {
    if (!app.globalData.hasLogin) {
      wx.reLaunch({ url: '/pages/login/login' });
      return;
    }
    this.setData({ hasLogin: true });
    // 先用与后端一致的内置数据同步渲染，避免无服务端 / 预览环境出现空列表
    this.applyList(fallback.getTestList('entrepreneur', ''));
    this.loadQuestionnaires();
  },

  onShow() {
    if (!app.globalData.hasLogin) {
      wx.reLaunch({ url: '/pages/login/login' });
    }
  },

  // 点击分类（顶部胶囊入口）
  onCategoryTap(e) {
    const category = e.currentTarget.dataset.category;
    if (!category || category === this.data.currentCategory) return;
    this.setData({
      selectedQuestionnaire: '',
      selectedQuestionnaireData: null,
      isDrawerOpen: false
    });
    // 切换分类时先用本地数据即时填充
    this.applyList(fallback.getTestList(category, this.data.searchKeyword));
    this.loadQuestionnaires(category, this.data.searchKeyword);
  },

  // 进入测评详情（保留原有入口，直接跳答题页）
  onQuestionnaireTap(e) {
    const { id, title } = e.currentTarget.dataset;
    wx.navigateTo({
      url: `/package-business/test/test?testId=${id}&title=${encodeURIComponent(title || '测评')}`
    });
  },

  onPullDownRefresh() {
    this.loadQuestionnaires(this.data.currentCategory, this.data.searchKeyword, () => {
      wx.stopPullDownRefresh();
    });
  },

  onShareAppMessage() {
    return {
      title: '创业能力测评 - 专业评估',
      path: '/pages/index/index'
    };
  },

  goToLogin() {
    wx.navigateTo({ url: '/pages/login/login' });
  },

  viewMore() {
    wx.showToast({ title: '查看更多推荐测评', icon: 'none' });
  },

  viewHot() {
    wx.showToast({ title: '查看更多热门测评', icon: 'none' });
  },

  goToHome() {
    wx.switchTab({ url: '/pages/index/index' });
  },

  goToTest() {
    wx.navigateTo({
      url: `/package-business/test/test?testId=${this.data.selectedQuestionnaire || '1'}`
    });
  },

  goToProfile() {
    wx.switchTab({ url: '/pages/profile/profile' });
  },

  onSearchInput(e) {
    this.setData({ searchKeyword: e.detail.value });
  },

  onSearchConfirm() {
    this.loadQuestionnaires(this.data.currentCategory, this.data.searchKeyword);
  },

  clearSearch() {
    this.setData({ searchKeyword: '' });
    this.loadQuestionnaires(this.data.currentCategory, '');
  },

  onRetry() {
    this.loadQuestionnaires(this.data.currentCategory, this.data.searchKeyword);
  },

  // 统一应用测评列表数据，处理选中项与空状态
  applyList(list) {
    const questionnaires = Array.isArray(list) ? list : [];
    const stillValid = questionnaires.some(item => item.id === this.data.selectedQuestionnaire);
    const first = questionnaires.length > 0 ? questionnaires[0] : null;
    const selectedData = stillValid ? this.data.selectedQuestionnaireData : first;

    this.setData({
      questionnaires,
      selectedQuestionnaire: selectedData ? selectedData.id : '',
      selectedQuestionnaireData: selectedData,
      noData: questionnaires.length === 0,
      loading: false
    });
  },

  // 加载测评列表：本地数据优先，网络成功时再以服务端数据覆盖
  loadQuestionnaires(category = 'entrepreneur', keyword = '', done) {
    this.setData({ loading: true, currentCategory: category });

    api.test.getList(category, keyword, { silent: true })
      .then(res => {
        const remote = res && res.data && res.data.code === 200 ? res.data.data : null;
        const list = Array.isArray(remote) && remote.length > 0
          ? remote
          : fallback.getTestList(category, keyword);
        this.applyList(list);
      })
      .catch(err => {
        console.warn('加载测评列表失败，使用本地数据:', err);
        this.applyList(fallback.getTestList(category, keyword));
      })
      .then(() => {
        if (typeof done === 'function') done();
      });
  },

  // 切换抽屉菜单
  toggleDrawer() {
    this.setData({ isDrawerOpen: !this.data.isDrawerOpen });
  },

  // 点击左侧菜单
  onMenuTap(e) {
    const id = e.currentTarget.dataset.id;
    const selectedData = this.data.questionnaires.find(item => item.id === id);
    if (!selectedData) return;

    this.setData({
      selectedQuestionnaire: id,
      selectedQuestionnaireData: selectedData,
      isDrawerOpen: false
    });
  },

  // 开始测评
  onStartTest() {
    if (this.data.navigating) return;
    const selected = this.data.selectedQuestionnaireData;
    if (!selected) return;

    this.setData({ navigating: true });
    wx.showToast({ title: '即将进入测评', icon: 'none' });

    setTimeout(() => {
      wx.navigateTo({
        url: `/package-business/test/test?testId=${selected.id}&title=${encodeURIComponent(selected.title || '测评')}`
      });
      setTimeout(() => this.setData({ navigating: false }), 800);
    }, 400);
  }
});
