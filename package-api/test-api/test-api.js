// pages/test-api/test-api.js
const app = getApp();
const api = require('../../services/api.js');

Page({
  data: {
    testId: '1',
    testTitle: '创业者测评',
    testList: [],
    questions: [],
    submitResult: null,
    testResult: null,
    loginResult: null,
    loading: false,
    error: ''
  },

  onLoad() {
    console.log('API测试页面加载');
  },

  // 测试获取测评列表
  testGetTestList() {
    this.setData({ loading: true, error: '' });
    
    api.test.getList('entrepreneur', '')
      .then(res => {
        console.log('获取测评列表成功:', res);
        if (res.data.code === 200) {
          this.setData({
            testList: res.data.data,
            loading: false
          });
          wx.showToast({ title: '获取测评列表成功', icon: 'success' });
        } else {
          this.setData({ error: '获取测评列表失败', loading: false });
          wx.showToast({ title: '获取测评列表失败', icon: 'none' });
        }
      })
      .catch(err => {
        console.error('获取测评列表错误:', err);
        this.setData({ error: err.message, loading: false });
        wx.showToast({ title: '获取测评列表失败', icon: 'none' });
      });
  },

  // 测试获取测评题目
  testGetQuestions() {
    this.setData({ loading: true, error: '' });
    
    api.test.getQuestions(this.data.testId)
      .then(res => {
        console.log('获取测评题目成功:', res);
        if (res.data.code === 200) {
          this.setData({
            questions: res.data.data.questions,
            loading: false
          });
          wx.showToast({ title: '获取测评题目成功', icon: 'success' });
        } else {
          this.setData({ error: '获取测评题目失败', loading: false });
          wx.showToast({ title: '获取测评题目失败', icon: 'none' });
        }
      })
      .catch(err => {
        console.error('获取测评题目错误:', err);
        this.setData({ error: err.message, loading: false });
        wx.showToast({ title: '获取测评题目失败', icon: 'none' });
      });
  },

  // 测试提交测评答案
  testSubmitAnswers() {
    this.setData({ loading: true, error: '' });
    
    const answers = {
      q1: 'q1a',
      q2: 'q2b'
    };
    
    api.test.submit(this.data.testId, answers)
      .then(res => {
        console.log('提交测评答案成功:', res);
        if (res.data.code === 200) {
          this.setData({
            submitResult: res.data.data,
            loading: false
          });
          wx.showToast({ title: '提交测评答案成功', icon: 'success' });
        } else {
          this.setData({ error: '提交测评答案失败', loading: false });
          wx.showToast({ title: '提交测评答案失败', icon: 'none' });
        }
      })
      .catch(err => {
        console.error('提交测评答案错误:', err);
        this.setData({ error: err.message, loading: false });
        wx.showToast({ title: '提交测评答案失败', icon: 'none' });
      });
  },

  // 测试获取测评结果
  testGetTestResult() {
    this.setData({ loading: true, error: '' });
    
    api.test.getResult(this.data.testId)
      .then(res => {
        console.log('获取测评结果成功:', res);
        if (res.data.code === 200) {
          this.setData({
            testResult: res.data.data,
            loading: false
          });
          wx.showToast({ title: '获取测评结果成功', icon: 'success' });
        } else {
          this.setData({ error: '获取测评结果失败', loading: false });
          wx.showToast({ title: '获取测评结果失败', icon: 'none' });
        }
      })
      .catch(err => {
        console.error('获取测评结果错误:', err);
        this.setData({ error: err.message, loading: false });
        wx.showToast({ title: '获取测评结果失败', icon: 'none' });
      });
  },

  // 测试用户登录
  testLogin() {
    this.setData({ loading: true, error: '' });
    
    const userInfo = {
      nickName: '测试用户',
      avatarUrl: 'http://example.com/avatar.jpg'
    };
    
    api.user.login(userInfo)
      .then(res => {
        console.log('用户登录成功:', res);
        if (res.data.code === 200) {
          this.setData({
            loginResult: res.data.data,
            loading: false
          });
          wx.showToast({ title: '用户登录成功', icon: 'success' });
        } else {
          this.setData({ error: '用户登录失败', loading: false });
          wx.showToast({ title: '用户登录失败', icon: 'none' });
        }
      })
      .catch(err => {
        console.error('用户登录错误:', err);
        this.setData({ error: err.message, loading: false });
        wx.showToast({ title: '用户登录失败', icon: 'none' });
      });
  },

  // 清除测试结果
  clearResults() {
    this.setData({
      testList: [],
      questions: [],
      submitResult: null,
      testResult: null,
      loginResult: null,
      error: ''
    });
    wx.showToast({ title: '已清除测试结果', icon: 'success' });
  }
});