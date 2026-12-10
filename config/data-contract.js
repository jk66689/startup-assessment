// config/data-contract.js

/**
 * 问卷列表数据契约
 * @typedef {Object} Questionnaire
 * @property {string} id - 问卷ID
 * @property {string} title - 问卷标题
 * @property {'beginner'|'intermediate'|'advanced'|'hidden'} level - 难度等级
 * @property {number} questionCount - 题目数量
 * @property {number} estimatedTime - 预计时间（分钟）
 * @property {string} dimension - 测评维度
 * @property {string} type - 问卷类型
 * @property {boolean} canViewReport - 是否可查看报告
 */

/**
 * 题目数据契约
 * @typedef {Object} Question
 * @property {string} id - 题目ID
 * @property {string} content - 题目内容
 * @property {Array<{id: string, content: string}>} options - 选项列表
 */

/**
 * 测评结果数据契约
 * @typedef {Object} TestResult
 * @property {Object} basicResult - 基础结果
 * @property {string} basicResult.conclusion - 结论
 * @property {string} basicResult.recommendation - 建议
 * @property {Object} fullReport - 详细报告
 * @property {Array} fullReport.dimensions - 维度分析
 * @property {Array<string>} fullReport.suggestions - 发展建议
 * @property {string} fullReport.interpretation - 详细解读
 */

// 导出契约类型（用于JSDoc类型检查）
module.exports = {
  Questionnaire: {},
  Question: {},
  TestResult: {}
};