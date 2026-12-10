// services/api.js
const request = require('./request.js');

// 统一包装成 { data: { code, data, message } }，保持页面原有调用方式
function wrap(promise, message = 'success') {
  return promise.then(data => ({
    data: {
      code: 200,
      data,
      message
    }
  }));
}

const api = {
  test: {
    getList(category = 'entrepreneur', keyword = '', options) {
      return wrap(request.getTestList(category, keyword, options));
    },

    getQuestions(testId, options) {
      return wrap(request.getQuestions(testId, options));
    },

    getResult(testId, options) {
      return wrap(request.getTestResult(testId, options));
    },

    submit(testId, answers, duration = 0, options) {
      return wrap(request.submitAnswers(testId, answers, duration, options));
    }
  },

  user: {
    login(userInfo, options) {
      return wrap(request.login(userInfo, options), '登录成功');
    }
  }
};

module.exports = api;
