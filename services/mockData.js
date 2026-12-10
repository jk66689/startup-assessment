// services/api-mock.js

/**
 * 模拟数据服务
 * 注意：这里的数据结构必须和真实API返回的一致
 */

// 模拟问卷数据（与真实API返回的结构完全一致）
const mockTests = [
  {
    id: '1',
    title: '创业者入门测评',
    level: 'beginner',
    questionCount: 10,
    estimatedTime: 5,
    dimension: '动力视角：创业倾向、内生动力',
    type: 'entrepreneur',
    canViewReport: false
  },
  // ... 更多模拟数据
];

// 模拟题目数据
const mockQuestions = {
  '1': [
    {
      id: 'q1',
      content: '你是否有创业的想法？',
      options: [
        { id: 'q1a', content: '完全没有' },
        { id: 'q1b', content: '偶尔想过' },
        { id: 'q1c', content: '认真考虑过' },
        { id: 'q1d', content: '正在准备中' }
      ]
    },
    // ... 更多题目
  ]
};

// 模拟结果数据
const mockResults = {
  '1': {
    basicResult: {
      conclusion: '具备良好创业基础',
      recommendation: '建议进一步规划'
    },
    fullReport: {
      dimensions: [
        { name: '创业动力', score: 85, description: '你具有较强的创业内驱力' },
        { name: '资本准备', score: 70, description: '物质和心理资本准备较充分' }
      ],
      suggestions: [
        '建议参加创业基础培训课程',
        '寻找有经验的创业导师指导'
      ],
      interpretation: '根据测评结果分析...'
    }
  }
};

// 模拟数据获取方法
module.exports = {
  getTestList: (category = 'all') => {
    if (category === 'all') return mockTests;
    return mockTests.filter(test => test.type === category);
  },

  getTestQuestions: (testId) => {
    return {
      testInfo: mockTests.find(t => t.id === testId),
      questions: mockQuestions[testId] || []
    };
  },

  getTestResult: (testId) => {
    return {
      testInfo: mockTests.find(t => t.id === testId),
      basicResult: mockResults[testId]?.basicResult || {},
      fullReport: mockResults[testId]?.fullReport || {},
      hasShared: false
    };
  }
};