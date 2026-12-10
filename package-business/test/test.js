// package-business/test/test.js
const app = getApp();
const api = require('../../services/api.js');
const util = require('../../utils/util.js');
const fallback = require('../../services/fallback.js');

const DRAFT_PREFIX = 'test_draft_';
const HISTORY_KEY = 'test_history_v1';

function safeDecode(value) {
  try {
    return value ? decodeURIComponent(value) : '测评';
  } catch (err) {
    return value || '测评';
  }
}

Page({
  data: {
    testId: '',
    testTitle: '',
    testInfo: null,
    questions: [],
    currentIndex: 0,
    answers: {},
    answeredCount: 0,
    progress: 0,
    loading: true,
    totalQuestions: 0,
    optionLetters: ['A', 'B', 'C', 'D', 'E', 'F'],
    submitting: false,
    startTime: 0
  },

  onLoad(options) {
    const testId = options.testId || '1';
    this.setData({
      testId,
      testTitle: safeDecode(options.title),
      startTime: Date.now()
    });
    this.loadQuestions();
  },

  onUnload() {
    if (this.advanceTimer) {
      clearTimeout(this.advanceTimer);
      this.advanceTimer = null;
    }
  },

  // 加载题目，并恢复本地草稿
  // 先用内置题库同步渲染（保留原始题目），网络请求仅作为增强覆盖
  loadQuestions() {
    this.setData({ loading: true });
    const testId = this.data.testId;
    const local = fallback.getQuestions(testId);

    if (local && Array.isArray(local.questions) && local.questions.length > 0) {
      this.applyQuestions(local);
    }

    api.test.getQuestions(testId, { silent: true })
      .then(res => {
        const remote = res && res.data && res.data.code === 200 ? res.data.data : null;
        if (remote && Array.isArray(remote.questions) && remote.questions.length > 0) {
          this.applyQuestions(remote);
        } else if (!local || !local.questions || local.questions.length === 0) {
          this.setData({ loading: false, questions: [], totalQuestions: 0 });
        }
      })
      .catch(err => {
        console.warn('网络加载题目失败，使用内置题目:', err);
        this.setData({ loading: false });
      });
  },

  // 应用题目数据并恢复草稿进度
  applyQuestions(data) {
    const rawQuestions = data.questions || [];
    const questions = rawQuestions.map((q, index) => ({
      ...q,
      content: typeof q.content === 'string' ? q.content : `问题 ${index + 1}：请回答以下问题`
    }));
    const answers = this.readDraft();

    this.setData({
      testInfo: data.testInfo || null,
      questions,
      answers,
      totalQuestions: questions.length,
      answeredCount: this.countAnswered(questions, answers),
      progress: questions.length ? Math.round((this.countAnswered(questions, answers) / questions.length) * 100) : 0,
      currentIndex: 0,
      loading: false
    });
  },

  readDraft() {
    try {
      return wx.getStorageSync(`${DRAFT_PREFIX}${this.data.testId}`) || {};
    } catch (err) {
      return {};
    }
  },

  saveDraft(answers) {
    try {
      wx.setStorageSync(`${DRAFT_PREFIX}${this.data.testId}`, answers);
    } catch (err) {
      console.warn('保存答题草稿失败:', err);
    }
  },

  countAnswered(questions, answers) {
    return questions.filter(q => answers[q.id]).length;
  },

  // 选择答案：允许反复修改，选完自动进入下一题
  onSelectAnswer(e) {
    const { questionid, optionid } = e.currentTarget.dataset;
    if (!questionid || !optionid) return;

    const answers = Object.assign({}, this.data.answers, { [questionid]: optionid });
    const answeredCount = this.countAnswered(this.data.questions, answers);
    this.setData({
      answers,
      answeredCount,
      progress: this.data.totalQuestions ? Math.round((answeredCount / this.data.totalQuestions) * 100) : 0
    });
    this.saveDraft(answers);

    if (this.advanceTimer) clearTimeout(this.advanceTimer);
    if (this.data.currentIndex < this.data.totalQuestions - 1) {
      this.advanceTimer = setTimeout(() => {
        this.nextQuestion();
        this.advanceTimer = null;
      }, 450);
    }
  },

  prevQuestion() {
    if (this.advanceTimer) {
      clearTimeout(this.advanceTimer);
      this.advanceTimer = null;
    }
    if (this.data.currentIndex > 0) {
      this.setData({ currentIndex: this.data.currentIndex - 1 });
    }
  },

  nextQuestion() {
    if (this.data.currentIndex < this.data.totalQuestions - 1) {
      this.setData({ currentIndex: this.data.currentIndex + 1 });
    }
  },

  goToQuestion(e) {
    const index = Number(e.currentTarget.dataset.index);
    if (!Number.isNaN(index) && index >= 0 && index < this.data.totalQuestions) {
      if (this.advanceTimer) {
        clearTimeout(this.advanceTimer);
        this.advanceTimer = null;
      }
      this.setData({ currentIndex: index });
    }
  },

  submitAnswers() {
    if (!this.data.totalQuestions) {
      wx.showToast({ title: '没有题目', icon: 'none' });
      return;
    }
    const unanswered = this.data.questions.filter(q => !this.data.answers[q.id]).length;
    if (unanswered > 0) {
      wx.showModal({
        title: '还有题目未完成',
        content: `还有${unanswered}道题目未完成，请补充后提交`,
        confirmText: '继续答题',
        cancelText: '强制提交',
        success: res => {
          if (res.cancel) this.doSubmit();
        }
      });
      return;
    }

    wx.showModal({
      title: '确认提交',
      content: '提交后不可修改，确认提交吗？',
      success: res => {
        if (res.confirm) this.doSubmit();
      }
    });
  },

  doSubmit() {
    if (this.data.submitting) return;
    this.setData({ submitting: true });

    const duration = Math.max(1, Math.round((Date.now() - this.data.startTime) / 1000));
    api.test.submit(this.data.testId, this.data.answers, duration, { title: '提交中...' })
      .then(res => {
        const data = (res && res.data && res.data.data) || {};
        const score = data.score || 0;

        // 保存分数和测评历史
        app.setSession({ score });
        this.saveHistory(score, duration);

        try {
          wx.removeStorageSync(`${DRAFT_PREFIX}${this.data.testId}`);
        } catch (err) {
          console.warn('清除草稿失败:', err);
        }

        wx.showToast({
          title: `提交成功！得分：${score}分`,
          icon: 'success',
          duration: 1200
        });
        setTimeout(() => {
          wx.redirectTo({
            url: `/package-business/result/result?score=${score}&title=${encodeURIComponent(this.data.testTitle)}`
          });
        }, 1000);
      })
      .catch(err => {
        console.error('提交失败:', err);
        this.setData({ submitting: false });
        wx.showToast({ title: '提交失败，请重试', icon: 'none' });
      });
  },

  saveHistory(score, duration) {
    let history = [];
    try {
      history = wx.getStorageSync(HISTORY_KEY) || [];
    } catch (err) {
      history = [];
    }
    if (!Array.isArray(history)) history = [];

    const record = {
      id: this.data.testId,
      title: this.data.testTitle,
      score,
      time: util.formatTime(new Date()).replace(/\//g, '-'),
      status: 'completed',
      icon: this.data.testId === '1' ? '👤' : '📈',
      color: '#1F883D',
      progress: 100,
      minutes: Math.max(1, Math.round(duration / 60))
    };
    const rest = history.filter(item => !(item.id === record.id && item.title === record.title));
    wx.setStorageSync(HISTORY_KEY, [record].concat(rest).slice(0, 20));
  },

  onBack() {
    wx.navigateBack();
  },

  goHome() {
    wx.switchTab({ url: '/pages/index/index' });
  },

  onShareAppMessage() {
    return {
      title: `正在参与${this.data.testTitle}`,
      path: `/package-business/test/test?testId=${this.data.testId}&title=${encodeURIComponent(this.data.testTitle)}`
    };
  }
});
