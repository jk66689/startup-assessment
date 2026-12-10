// utils/mock.js
class MockData {
  // 生成测试数据
  static generateQuestions(count, type = 'single') {
    const questions = [];
    for (let i = 1; i <= count; i++) {
      questions.push({
        id: i,
        type: i % 3 === 0 ? 'multiple' : 'single',
        question: `测试题目 ${i}：请评估您在创业方面的${i}能力表现？`,
        options: [
          { id: 1, text: '完全不符合' },
          { id: 2, text: '不太符合' },
          { id: 3, text: '一般' },
          { id: 4, text: '比较符合' },
          { id: 5, text: '完全符合' }
        ],
        dimension: this.getDimensionByIndex(i)
      });
    }
    return questions;
  }

  static getDimensionByIndex(index) {
    const dimensions = ['动力视角', '资本视角', '能力视角'];
    return dimensions[index % 3];
  }

  // 生成测评结果
  static generateResult(testId) {
    return {
      testId,
      score: Math.floor(Math.random() * 30) + 70,
      level: this.getLevelByScore(Math.floor(Math.random() * 30) + 70),
      analysis: {
        strengths: [
          '具备较强的创业意愿和动力',
          '拥有基础商业认知能力',
          '对市场机会有一定敏感度'
        ],
        weaknesses: [
          '资源整合能力有待提升',
          '风险应对经验不足',
          '战略规划能力需要加强'
        ],
        suggestions: [
          '建议参加创业基础培训课程',
          '多与成功创业者交流学习',
          '从小型项目开始实践积累经验'
        ]
      }
    };
  }

  static getLevelByScore(score) {
    if (score >= 90) return '优秀';
    if (score >= 80) return '良好';
    if (score >= 70) return '合格';
    return '待提升';
  }
}

module.exports = MockData;