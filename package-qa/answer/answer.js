// package-qa/answer/answer.js
const app = getApp();
const LETTERS = ['A', 'B', 'C', 'D', 'E', 'F'];

function safeDecode(value) {
  try {
    return value ? decodeURIComponent(value) : '测评答题';
  } catch (err) {
    return value || '测评答题';
  }
}

Page({
  data: {
    testId: '',
    testTitle: '',
    questions: [],
    currentIndex: 0,
    currentQuestionId: '',
    currentOptions: [],
    answers: {},
    isSubmitted: false,
    progressPercent: 0,
    progress: {
      current: 0,
      total: 0
    }
  },

  onLoad(options) {
    const testId = options.id || options.testId || '1';
    this.setData({
      testId,
      testTitle: safeDecode(options.title)
    });
    this.loadLocalAnswers(testId);
    this.loadQuestions(testId);
  },

  loadQuestions(testId) {
    const mockQuestions = this.generateMockQuestions();
    this.setData({
      questions: mockQuestions,
      'progress.total': mockQuestions.length
    }, () => this.syncCurrent());
  },

  generateMockQuestions() {
    const questions = [];
    for (let i = 1; i <= 10; i++) {
      questions.push({
        id: i,
        type: i % 3 === 0 ? 'multiple' : 'single',
        question: `测试题目 ${i}：这是一个关于创业${i}方面的问题？`,
        options: [
          { id: 1, text: `选项A：测试选项A-${i}` },
          { id: 2, text: `选项B：测试选项B-${i}` },
          { id: 3, text: `选项C：测试选项C-${i}` },
          { id: 4, text: `选项D：测试选项D-${i}` }
        ]
      });
    }
    return questions;
  },

  loadLocalAnswers(testId) {
    let answers = {};
    try {
      answers = wx.getStorageSync(`test_${testId}_answers`) || {};
    } catch (err) {
      answers = {};
    }
    this.setData({
      answers,
      'progress.current': Object.keys(answers).length
    });
  },

  syncCurrent(answers) {
    const currentAnswers = answers || this.data.answers;
    const question = this.data.questions[this.data.currentIndex];
    if (!question) {
      this.setData({ currentOptions: [], currentQuestionId: '', progressPercent: 0 });
      return;
    }
    const selected = currentAnswers[question.id] || [];
    const currentOptions = question.options.map((option, index) => ({
      ...option,
      letter: LETTERS[index] || String(index + 1),
      selected: selected.indexOf(option.id) > -1
    }));
    this.setData({
      currentOptions,
      currentQuestionId: question.id,
      progressPercent: this.data.progress.total
        ? Math.round((this.data.progress.current / this.data.progress.total) * 100)
        : 0
    });
  },

  onSelectAnswer(e) {
    const { questionId, optionId, type } = e.currentTarget.dataset;
    if (!questionId || !optionId) return;

    const qid = String(questionId);
    const oid = Number(optionId);
    const newAnswers = Object.assign({}, this.data.answers);
    if (type === 'single') {
      newAnswers[qid] = [oid];
    } else {
      const current = newAnswers[qid] || [];
      newAnswers[qid] = current.indexOf(oid) > -1
        ? current.filter(id => id !== oid)
        : current.concat([oid]);
    }

    try {
      wx.setStorageSync(`test_${this.data.testId}_answers`, newAnswers);
    } catch (err) {
      console.warn('保存答案失败:', err);
    }

    this.setData({
      answers: newAnswers,
      'progress.current': Object.keys(newAnswers).length
    }, () => this.syncCurrent(newAnswers));
  },

  prevQuestion() {
    if (this.data.currentIndex > 0) {
      this.setData({ currentIndex: this.data.currentIndex - 1 }, () => this.syncCurrent());
    }
  },

  nextQuestion() {
    if (this.data.currentIndex < this.data.questions.length - 1) {
      this.setData({ currentIndex: this.data.currentIndex + 1 }, () => this.syncCurrent());
    }
  },

  checkAllAnswered() {
    const { questions, answers } = this.data;
    return questions.every(q => answers[q.id] && answers[q.id].length > 0);
  },

  onSubmit() {
    if (!this.checkAllAnswered()) {
      const unanswered = this.data.questions.length - Object.keys(this.data.answers).length;
      wx.showModal({
        title: '提示',
        content: `还有${unanswered}道题目未完成，请补充后提交`,
        showCancel: false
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
    if (this.data.isSubmitted) return;
    this.setData({ isSubmitted: true });

    const { testId, answers } = this.data;
    const answerData = {
      testId,
      answers: Object.keys(answers).map(questionId => ({
        questionId,
        optionIds: answers[questionId]
      }))
    };
    console.log('提交答案:', answerData);

    wx.showLoading({ title: '提交中...', mask: true });
    setTimeout(() => {
      wx.hideLoading();
      try {
        wx.removeStorageSync(`test_${testId}_answers`);
        wx.setStorageSync(`test_${testId}_attempted`, true);
      } catch (err) {
        console.warn('清理本地答案失败:', err);
      }

      const answeredCount = Object.keys(answers).length;
      const score = Math.min(100, 70 + answeredCount * 3);
      const level = score >= 90 ? '优秀' : score >= 80 ? '良好' : score >= 70 ? '合格' : '待提升';
      app.setSession({ score });

      wx.showToast({
        title: `提交成功！得分：${score}分（${level}）`,
        icon: 'success',
        duration: 1600
      });
      setTimeout(() => {
        wx.switchTab({ url: '/pages/index/index' });
      }, 1400);
    }, 1200);
  },

  getCurrentQuestion() {
    return this.data.questions[this.data.currentIndex] || {};
  }
});
