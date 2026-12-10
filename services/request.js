// services/request.js
const config = require('../config/config.js');
const fallback = require('./fallback.js');

// 同一时刻多个请求共用一个 loading，避免 hideLoading 提前关闭
let pendingCount = 0;

function showLoading(title) {
  if (pendingCount === 0) {
    wx.showLoading({ title: title || '加载中', mask: true });
  }
  pendingCount += 1;
}

function hideLoading() {
  pendingCount = Math.max(0, pendingCount - 1);
  if (pendingCount === 0) {
    wx.hideLoading();
  }
}

class RequestService {
  async request(url, options = {}) {
    const { silent = false, title = '加载中', method = 'GET', data = {}, header = {} } = options;

    // 本地优先模式：后端（localhost:3000）在开发者工具/预览环境中通常不可达，
    // 这里直接使用与服务端一致的内置数据，避免发出必然失败的网络请求与"网络请求失败"提示。
    if (config.useFallback) {
      const localData = this.fallbackFor(url, { method, data });
      if (localData !== null && localData !== undefined) {
        if (!silent) {
          showLoading(title);
          // 短暂展示 loading，让登录等场景有真实反馈
          await new Promise(resolve => setTimeout(resolve, 180));
          hideLoading();
        }
        return localData;
      }
    }

    if (!silent) showLoading(title);

    try {
      const response = await new Promise((resolve, reject) => {
        wx.request({
          url: config.baseURL + url,
          method,
          data,
          header: Object.assign({ 'Content-Type': 'application/json' }, header),
          success: resolve,
          fail: reject
        });
      });

      if (response.statusCode !== 200) {
        throw new Error(`网络请求失败（${response.statusCode}）`);
      }

      const result = response.data || {};
      if (result.code !== 200) {
        throw new Error(result.message || '请求失败');
      }
      return result.data;
    } catch (err) {
      // 网络异常时的二次兜底（useFallback 关闭或出现未覆盖的接口）
      if (config.useFallback) {
        const localData = this.fallbackFor(url, { method, data });
        if (localData !== null && localData !== undefined) {
          return localData;
        }
      }
      if (!silent) {
        wx.showToast({ title: err.message || '网络请求失败', icon: 'none' });
      }
      throw err;
    } finally {
      if (!silent) hideLoading();
    }
  }

  fallbackFor(url, options = {}) {
    const data = options.data || {};
    if (url === '/tests') {
      return fallback.getTestList(data.category, data.keyword);
    }
    let match = url.match(/^\/tests\/([^/]+)\/questions$/);
    if (match) return fallback.getQuestions(match[1]);
    match = url.match(/^\/tests\/([^/]+)\/submit$/);
    if (match) return fallback.submitAnswers(match[1], data.answers || {}, data.duration || 0);
    match = url.match(/^\/tests\/([^/]+)\/result$/);
    if (match) return fallback.getTestResult(match[1]);
    if (url === '/user/login') return fallback.login(data.userInfo || {});
    return null;
  }

  getQuestions(testId, options) {
    return this.request(`/tests/${testId}/questions`, options);
  }

  submitAnswers(testId, answers, duration, options) {
    return this.request(`/tests/${testId}/submit`, Object.assign({
      method: 'POST',
      data: { answers, duration }
    }, options || {}));
  }

  getTestList(category = 'entrepreneur', keyword = '', options) {
    return this.request('/tests', Object.assign({ data: { category, keyword } }, options || {}));
  }

  getTestResult(testId, options) {
    return this.request(`/tests/${testId}/result`, options);
  }

  login(userInfo, options) {
    return this.request('/user/login', Object.assign({
      method: 'POST',
      data: { userInfo }
    }, options || {}));
  }
}

module.exports = new RequestService();
