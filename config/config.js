// config/config.js
/**
 * 环境配置
 * useFallback：服务端不可达时使用与后端一致的内置数据，保证小程序可独立体验
 */
const env = {
  development: {
    baseURL: 'http://localhost:3000/api',
    useMock: false,
    useFallback: true,
    mockDelay: 0
  },
  production: {
    baseURL: 'http://localhost:3000/api',
    useMock: false,
    useFallback: true,
    mockDelay: 0
  }
};

let platform = 'unknown';
try {
  platform = wx.getSystemInfoSync().platform || 'unknown';
} catch (err) {
  platform = 'unknown';
}
const currentEnv = platform === 'devtools' ? 'development' : 'production';

module.exports = env[currentEnv];
