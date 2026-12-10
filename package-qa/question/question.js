// pages/question/question.js
Page({
  data: {
    userLevel: '入门',
    categoryList: [],
    testList: [],
    filters: {
      category: null,
      level: '全部'
    },
    levels: ['全部', '入门', '进阶', '资深'],
    categories: ['全部', '创业者测评', '创业项目测评'],
    loading: false,
    noData: false
  },

  onLoad() {
    this.loadUserInfo();
    this.loadCategories();
    this.loadTests();
  },

  // 加载用户信息
  loadUserInfo() {
    // TODO: 从登录接口获取
    this.setData({
      userLevel: '入门'
    });
  },

  // 加载分类
  loadCategories() {
    // TODO: 调用 /api/category/list
    const mockCategories = [
      { id: 1, name: '创业者测评' },
      { id: 2, name: '创业项目测评' }
    ];
    this.setData({ categoryList: mockCategories });
  },

  // 加载问卷列表
  loadTests() {
    this.setData({ loading: true });
    
    const mockTests = this.generateMockTests();
    let filteredTests = this.filterTestsByLevel(mockTests, this.data.userLevel);
    filteredTests = this.applyFilters(filteredTests);
    
    this.setData({
      testList: filteredTests,
      loading: false,
      noData: filteredTests.length === 0
    });
  },

  // 生成模拟问卷数据
  generateMockTests() {
    return [
      {
        id: 1,
        title: '创业者基础测评',
        category: '创业者测评',
        level: '入门',
        levelKey: 'beginner',
        questionCount: 10,
        accuracy: '85%',
        isFree: true,
        freeCount: 3,
        status: 'available'
      },
      {
        id: 2,
        title: '创业项目初评',
        category: '创业项目测评',
        level: '入门',
        levelKey: 'beginner',
        questionCount: 10,
        accuracy: '82%',
        isFree: true,
        freeCount: 2,
        status: 'available'
      },
      {
        id: 3,
        title: '创业者进阶评估',
        category: '创业者测评',
        level: '进阶',
        levelKey: 'intermediate',
        questionCount: 15,
        accuracy: '90%',
        isFree: false,
        price: 5,
        status: 'available'
      },
      {
        id: 4,
        title: '创业项目深度分析',
        category: '创业项目测评',
        level: '资深',
        levelKey: 'advanced',
        questionCount: 20,
        accuracy: '95%',
        isFree: false,
        price: 10,
        status: 'locked'
      }
    ];
  },

  // 根据用户等级过滤
  filterTestsByLevel(tests, userLevel) {
    if (userLevel === '入门') {
      return tests.filter(test => test.level === '入门');
    } else if (userLevel === '进阶') {
      return tests.filter(test => ['入门', '进阶'].includes(test.level));
    } else if (userLevel === '资深') {
      return tests.filter(test => ['入门', '进阶', '资深'].includes(test.level));
    }
    return [];
  },

  // 应用筛选条件
  applyFilters(tests) {
    let result = [...tests];
    const { category, level } = this.data.filters;
    
    if (category && category !== '全部') {
      result = result.filter(test => test.category === category);
    }
    
    if (level && level !== '全部') {
      result = result.filter(test => test.level === level);
    }
    
    return result;
  },

  // 分类筛选
  onCategoryChange(e) {
    const category = e.currentTarget.dataset.category;
    this.setData({
      'filters.category': category === '全部' ? null : category
    }, () => {
      this.loadTests();
    });
  },

  // 等级筛选
  onLevelChange(e) {
    const level = e.currentTarget.dataset.level;
    this.setData({
      'filters.level': level
    }, () => {
      this.loadTests();
    });
  },

  // 重置筛选
  resetFilters() {
    this.setData({
      filters: {
        category: null,
        level: '全部'
      }
    }, () => {
      this.loadTests();
    });
  },

  // 点击问卷卡片
  onTestClick(e) {
    const test = e.currentTarget.dataset.test;
    const userLevel = this.data.userLevel;
    
    // 校验等级权限
    if (this.checkLevelPermission(test.level, userLevel)) {
      wx.navigateTo({
        url: `/package-qa/answer/answer?id=${test.id}&title=${encodeURIComponent(test.title)}`
      });
    } else {
      wx.showModal({
        title: '等级不足',
        content: `需要${test.level}等级才能访问该测评，请先升级`,
        showCancel: false
      });
    }
  },

  // 检查等级权限
  checkLevelPermission(testLevel, userLevel) {
    const levelMap = {
      '入门': 1,
      '进阶': 2,
      '资深': 3,
      '隐藏': 4
    };
    return levelMap[userLevel] >= levelMap[testLevel];
  }
});