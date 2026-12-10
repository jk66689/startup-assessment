const express = require('express');
const cors = require('cors');
const bodyParser = require('body-parser');

const app = express();
const port = 3000;

// 中间件配置
app.use(cors());
app.use(bodyParser.json());
app.use(bodyParser.urlencoded({ extended: true }));

// 模拟数据
const mockTests = [
  {
    id: '1',
    title: '创业倾向测评',
    level: 'beginner',
    questionCount: 8,
    estimatedTime: 5,
    dimension: '动力视角：创业倾向、内生动力',
    type: 'entrepreneur',
    canViewReport: false
  },
  {
    id: '2',
    title: '创业能力评估',
    level: 'intermediate',
    questionCount: 15,
    estimatedTime: 8,
    dimension: '能力视角：管理、营销、财务',
    type: 'entrepreneur',
    canViewReport: false
  },
  {
    id: '3',
    title: '创业风险评估',
    level: 'advanced',
    questionCount: 20,
    estimatedTime: 10,
    dimension: '风险视角：市场、财务、法律',
    type: 'entrepreneur',
    canViewReport: false
  }
];

const mockQuestions = {
  '1': [
    {
      id: 'q1',
      content: '我非常想创建一个新企业',
      options: [
        { id: 'q1a', content: '完全不符合', score: 1 },
        { id: 'q1b', content: '比较不符合', score: 2 },
        { id: 'q1c', content: '不确定', score: 3 },
        { id: 'q1d', content: '比较符合', score: 4 },
        { id: 'q1e', content: '完全符合', score: 5 }
      ]
    },
    {
      id: 'q2',
      content: '我对创建新企业充满了热情',
      options: [
        { id: 'q2a', content: '完全不符合', score: 1 },
        { id: 'q2b', content: '比较不符合', score: 2 },
        { id: 'q2c', content: '不确定', score: 3 },
        { id: 'q2d', content: '比较符合', score: 4 },
        { id: 'q2e', content: '完全符合', score: 5 }
      ]
    },
    {
      id: 'q3',
      content: '如果能够创建新企业我会非常高兴',
      options: [
        { id: 'q3a', content: '完全不符合', score: 1 },
        { id: 'q3b', content: '比较不符合', score: 2 },
        { id: 'q3c', content: '不确定', score: 3 },
        { id: 'q3d', content: '比较符合', score: 4 },
        { id: 'q3e', content: '完全符合', score: 5 }
      ]
    },
    {
      id: 'q4',
      content: '我觉得创建新企业一点也不难',
      options: [
        { id: 'q4a', content: '完全不符合', score: 1 },
        { id: 'q4b', content: '比较不符合', score: 2 },
        { id: 'q4c', content: '不确定', score: 3 },
        { id: 'q4d', content: '比较符合', score: 4 },
        { id: 'q4e', content: '完全符合', score: 5 }
      ]
    },
    {
      id: 'q5',
      content: '我非常确定自己能成功',
      options: [
        { id: 'q5a', content: '完全不符合', score: 1 },
        { id: 'q5b', content: '比较不符合', score: 2 },
        { id: 'q5c', content: '不确定', score: 3 },
        { id: 'q5d', content: '比较符合', score: 4 },
        { id: 'q5e', content: '完全符合', score: 5 }
      ]
    },
    {
      id: 'q6',
      content: '我会很努力地去尝试创业',
      options: [
        { id: 'q6a', content: '完全不符合', score: 1 },
        { id: 'q6b', content: '比较不符合', score: 2 },
        { id: 'q6c', content: '不确定', score: 3 },
        { id: 'q6d', content: '比较符合', score: 4 },
        { id: 'q6e', content: '完全符合', score: 5 }
      ]
    },
    {
      id: 'q7',
      content: '我非常了解创建一个新企业的过程',
      options: [
        { id: 'q7a', content: '完全不符合', score: 1 },
        { id: 'q7b', content: '比较不符合', score: 2 },
        { id: 'q7c', content: '不确定', score: 3 },
        { id: 'q7d', content: '比较符合', score: 4 },
        { id: 'q7e', content: '完全符合', score: 5 }
      ]
    },
    {
      id: 'q8',
      content: '我对自己非常有信心',
      options: [
        { id: 'q8a', content: '完全不符合', score: 1 },
        { id: 'q8b', content: '比较不符合', score: 2 },
        { id: 'q8c', content: '不确定', score: 3 },
        { id: 'q8d', content: '比较符合', score: 4 },
        { id: 'q8e', content: '完全符合', score: 5 }
      ]
    }
  ],
  '2': [
    {
      id: 'q1',
      content: '你是否具备基本的管理能力？',
      options: [
        { id: 'q1a', content: '完全没有' },
        { id: 'q1b', content: '有一点' },
        { id: 'q1c', content: '有一定能力' },
        { id: 'q1d', content: '能力很强' }
      ]
    },
    {
      id: 'q2',
      content: '你是否了解市场营销策略？',
      options: [
        { id: 'q2a', content: '完全不了解' },
        { id: 'q2b', content: '了解一点' },
        { id: 'q2c', content: '了解较多' },
        { id: 'q2d', content: '非常了解' }
      ]
    }
  ],
  '3': [
    {
      id: 'q1',
      content: '你是否了解创业过程中的法律风险？',
      options: [
        { id: 'q1a', content: '完全不了解' },
        { id: 'q1b', content: '了解一点' },
        { id: 'q1c', content: '了解较多' },
        { id: 'q1d', content: '非常了解' }
      ]
    },
    {
      id: 'q2',
      content: '你是否有应对市场变化的策略？',
      options: [
        { id: 'q2a', content: '完全没有' },
        { id: 'q2b', content: '有一点想法' },
        { id: 'q2c', content: '有基本策略' },
        { id: 'q2d', content: '有详细计划' }
      ]
    }
  ]
};

const mockResults = {
  '1': {
    basicResult: {
      conclusion: '具备良好创业基础',
      recommendation: '建议进一步规划创业方向'
    },
    fullReport: {
      dimensions: [
        { name: '创业动力', score: 85, description: '你具有较强的创业内驱力' },
        { name: '资本准备', score: 70, description: '物质和心理资本准备较充分' },
        { name: '经验积累', score: 65, description: '行业经验有待提升' }
      ],
      suggestions: [
        '建议参加创业基础培训课程',
        '寻找有经验的创业导师指导',
        '制定详细的商业计划书'
      ],
      interpretation: '根据测评结果分析，你具备基本的创业条件，但在某些方面还需要进一步提升。建议你在正式创业前，充分了解行业动态，制定详细的创业计划，并寻求专业人士的指导。'
    }
  },
  '2': {
    basicResult: {
      conclusion: '创业能力较强',
      recommendation: '可以考虑启动创业项目'
    },
    fullReport: {
      dimensions: [
        { name: '管理能力', score: 80, description: '具备基本的团队管理能力' },
        { name: '营销能力', score: 75, description: '了解基本的市场营销策略' },
        { name: '财务能力', score: 70, description: '具备基本的财务管理知识' }
      ],
      suggestions: [
        '建议加强财务知识学习',
        '建立完善的团队管理体系',
        '制定详细的市场营销计划'
      ],
      interpretation: '根据测评结果分析，你具备较强的创业能力，已经掌握了基本的管理、营销和财务知识。建议你在创业过程中，注重团队建设，制定科学的发展战略，不断提升自己的综合能力。'
    }
  },
  '3': {
    basicResult: {
      conclusion: '风险意识较强',
      recommendation: '建议制定风险应对方案'
    },
    fullReport: {
      dimensions: [
        { name: '市场风险', score: 85, description: '对市场风险有清晰认识' },
        { name: '财务风险', score: 75, description: '了解基本的财务风险控制方法' },
        { name: '法律风险', score: 70, description: '具备基本的法律风险意识' }
      ],
      suggestions: [
        '建议咨询专业律师，了解相关法律法规',
        '制定详细的风险应对方案',
        '建立风险预警机制'
      ],
      interpretation: '根据测评结果分析，你具备较强的风险意识，能够识别和应对创业过程中的各种风险。建议你在创业过程中，建立完善的风险控制体系，定期评估风险状况，及时调整发展策略。'
    }
  }
};

// API路由
app.get('/api/tests', (req, res) => {
  const { category = 'entrepreneur', keyword = '' } = req.query;
  let filteredTests = mockTests;
  
  if (category !== 'all') {
    filteredTests = filteredTests.filter(test => test.type === category);
  }
  
  if (keyword) {
    filteredTests = filteredTests.filter(test => 
      test.title.toLowerCase().includes(keyword.toLowerCase())
    );
  }
  
  res.json({
    code: 200,
    data: filteredTests,
    message: 'success'
  });
});

app.get('/api/tests/:testId/questions', (req, res) => {
  const { testId } = req.params;
  const testInfo = mockTests.find(test => test.id === testId);
  const questions = mockQuestions[testId] || [];
  
  if (!testInfo) {
    return res.json({
      code: 404,
      data: null,
      message: '测评不存在'
    });
  }
  
  res.json({
    code: 200,
    data: {
      testInfo,
      questions
    },
    message: 'success'
  });
});

app.post('/api/tests/:testId/submit', (req, res) => {
  const { testId } = req.params;
  const { answers, duration } = req.body;
  
  // 计算分数
  let score = 0;
  if (testId === '1') {
    // 创业倾向测评的评分逻辑
    const questions = mockQuestions['1'];
    for (const question of questions) {
      const answer = answers[question.id];
      if (answer) {
        const option = question.options.find(opt => opt.id === answer);
        if (option && option.score) {
          score += option.score;
        }
      }
    }
  }
  
  // 确定挡位
  let level = 'D';
  if (score >= 36 && score <= 40) {
    level = 'A';
  } else if (score >= 31 && score <= 35) {
    level = 'B';
  } else if (score >= 26 && score <= 30) {
    level = 'C';
  }
  
  // 模拟提交答案的处理
  res.json({
    code: 200,
    data: {
      testId,
      answers,
      duration,
      score,
      level,
      submittedAt: new Date().toISOString()
    },
    message: 'success'
  });
});

app.get('/api/tests/:testId/result', (req, res) => {
  const { testId } = req.params;
  const testInfo = mockTests.find(test => test.id === testId);
  const result = mockResults[testId];
  
  if (!testInfo || !result) {
    return res.json({
      code: 404,
      data: null,
      message: '测评结果不存在'
    });
  }
  
  // 模拟分数和挡位
  const score = 35; // 模拟分数
  let level = 'D';
  if (score >= 36 && score <= 40) {
    level = 'A';
  } else if (score >= 31 && score <= 35) {
    level = 'B';
  } else if (score >= 26 && score <= 30) {
    level = 'C';
  }
  
  res.json({
    code: 200,
    data: {
      testInfo,
      basicResult: {
        ...result.basicResult,
        score,
        level
      },
      fullReport: result.fullReport,
      hasShared: false
    },
    message: 'success'
  });
});

app.post('/api/user/login', (req, res) => {
  const { userInfo } = req.body;
  
  // 模拟登录处理
  res.json({
    code: 200,
    data: {
      userId: 'user_' + Date.now(),
      userInfo,
      token: 'mock_token_' + Date.now()
    },
    message: '登录成功'
  });
});

// 启动服务器
app.listen(port, () => {
  console.log(`后端服务运行在 http://localhost:${port}`);
  console.log('API文档:');
  console.log('GET  /api/tests - 获取测评列表');
  console.log('GET  /api/tests/:testId/questions - 获取测评题目');
  console.log('POST /api/tests/:testId/submit - 提交测评答案');
  console.log('GET  /api/tests/:testId/result - 获取测评结果');
  console.log('POST /api/user/login - 用户登录');
});
