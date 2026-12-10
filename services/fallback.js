// services/fallback.js
// 与 server/index.js 保持一致的本地兜底数据，服务端不可用时保证核心流程可体验

const tests = [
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
  },
  {
    id: '4',
    title: '创业项目潜力测评',
    level: 'beginner',
    questionCount: 6,
    estimatedTime: 4,
    dimension: '项目视角：商业模式、市场机会',
    type: 'project',
    canViewReport: false
  },
  {
    id: '5',
    title: '创业项目可行性评估',
    level: 'intermediate',
    questionCount: 8,
    estimatedTime: 6,
    dimension: '项目视角：团队、资源、盈利能力',
    type: 'project',
    canViewReport: false
  }
];

const option5 = (prefix, words) => words.map((word, index) => ({
  id: `${prefix}${String.fromCharCode(97 + index)}`,
  content: word,
  score: index + 1
}));

const option4 = (prefix, words) => words.map((word, index) => ({
  id: `${prefix}${String.fromCharCode(97 + index)}`,
  content: word
}));

const statements = [
  '我非常想创建一个新企业',
  '我对创建新企业充满了热情',
  '如果能够创建新企业我会非常高兴',
  '我觉得创建新企业一点也不难',
  '我非常确定自己能成功',
  '我会很努力地去尝试创业',
  '我非常了解创建一个新企业的过程',
  '我对自己非常有信心'
];

const questions = {
  '1': statements.map((content, index) => ({
    id: `q${index + 1}`,
    content,
    options: option5(`q${index + 1}`, ['完全不符合', '比较不符合', '不确定', '比较符合', '完全符合'])
  })),
  '2': [
    {
      id: 'q1',
      content: '你是否具备基本的管理能力？',
      options: option4('q1', ['完全没有', '有一点', '有一定能力', '能力很强'])
    },
    {
      id: 'q2',
      content: '你是否了解市场营销策略？',
      options: option4('q2', ['完全不了解', '了解一点', '了解较多', '非常了解'])
    }
  ],
  '3': [
    {
      id: 'q1',
      content: '你是否了解创业过程中的法律风险？',
      options: option4('q1', ['完全不了解', '了解一点', '了解较多', '非常了解'])
    },
    {
      id: 'q2',
      content: '你是否有应对市场变化的策略？',
      options: option4('q2', ['完全没有', '有一点想法', '有基本策略', '有详细计划'])
    }
  ],
  '4': [
    {
      id: 'q1',
      content: '你的项目是否解决了明确的用户痛点？',
      options: option5('q1', ['完全不符合', '比较不符合', '不确定', '比较符合', '完全符合'])
    },
    {
      id: 'q2',
      content: '你是否清楚项目的目标用户群体？',
      options: option5('q2', ['完全不符合', '比较不符合', '不确定', '比较符合', '完全符合'])
    }
  ],
  '5': [
    {
      id: 'q1',
      content: '你的项目是否具备清晰的盈利模式？',
      options: option4('q1', ['完全没有', '有一点', '比较清晰', '非常清晰'])
    },
    {
      id: 'q2',
      content: '你的团队是否具备执行项目所需的核心能力？',
      options: option4('q2', ['完全不具备', '部分具备', '基本具备', '完全具备'])
    }
  ]
};

const results = {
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
      suggestions: ['建议参加创业基础培训课程', '寻找有经验的创业导师指导', '制定详细的商业计划书'],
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
      suggestions: ['建议加强财务知识学习', '建立完善的团队管理体系', '制定详细的市场营销计划'],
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
      suggestions: ['建议咨询专业律师，了解相关法律法规', '制定详细的风险应对方案', '建立风险预警机制'],
      interpretation: '根据测评结果分析，你具备较强的风险意识，能够识别和应对创业过程中的各种风险。建议你在创业过程中，建立完善的风险控制体系，定期评估风险状况，及时调整发展策略。'
    }
  },
  '4': {
    basicResult: {
      conclusion: '项目潜力良好',
      recommendation: '建议进一步验证市场需求'
    },
    fullReport: {
      dimensions: [
        { name: '用户痛点', score: 82, description: '对项目解决的问题有较清晰认知' },
        { name: '市场机会', score: 74, description: '市场空间具备一定潜力' },
        { name: '商业模式', score: 68, description: '商业模式仍需在实践中打磨' }
      ],
      suggestions: ['深入访谈目标用户，验证真实需求', '用小范围试点检验商业模式', '持续关注竞争对手与行业趋势'],
      interpretation: '根据测评结果分析，你的创业项目具备良好的发展潜力，但在商业模式与用户验证方面仍有提升空间。建议在正式投入前，通过 MVP 快速验证市场反馈，并据此迭代优化方案。'
    }
  },
  '5': {
    basicResult: {
      conclusion: '项目具备可行性',
      recommendation: '建议完善团队与资源规划'
    },
    fullReport: {
      dimensions: [
        { name: '盈利能力', score: 76, description: '盈利路径基本清晰' },
        { name: '团队能力', score: 80, description: '团队具备较强的执行基础' },
        { name: '资源整合', score: 70, description: '关键资源仍需进一步整合' }
      ],
      suggestions: ['细化财务模型与现金流规划', '补齐团队关键岗位能力', '梳理并锁定核心合作资源'],
      interpretation: '根据测评结果分析，你的创业项目整体具备可行性，团队与盈利模式表现较好。建议在执行阶段重点关注资源配置与现金流管理，确保项目稳步推进。'
    }
  }
};

function getTestList(category = 'entrepreneur', keyword = '') {
  let list = tests;
  if (category && category !== 'all') {
    list = list.filter(test => test.type === category);
  }
  if (keyword) {
    const key = String(keyword).toLowerCase();
    list = list.filter(test => test.title.toLowerCase().indexOf(key) > -1);
  }
  return list;
}

function getQuestions(testId) {
  const testInfo = tests.find(test => test.id === String(testId));
  if (!testInfo) return null;
  return { testInfo, questions: questions[testId] || [] };
}

function getLevel(score) {
  if (score >= 36 && score <= 40) return 'A';
  if (score >= 31 && score <= 35) return 'B';
  if (score >= 26 && score <= 30) return 'C';
  return 'D';
}

function submitAnswers(testId, answers = {}, duration = 0) {
  let score = 0;
  if (String(testId) === '1') {
    (questions['1'] || []).forEach(question => {
      const answer = answers[question.id];
      const option = (question.options || []).find(item => item.id === answer);
      if (option && option.score) score += option.score;
    });
  }
  return {
    testId,
    answers,
    duration,
    score,
    level: getLevel(score),
    submittedAt: new Date().toISOString()
  };
}

function getTestResult(testId) {
  const testInfo = tests.find(test => test.id === String(testId));
  const result = results[testId];
  if (!testInfo || !result) return null;
  const score = 35;
  return {
    testInfo,
    basicResult: Object.assign({}, result.basicResult, { score, level: getLevel(score) }),
    fullReport: result.fullReport,
    hasShared: false
  };
}

function login(userInfo) {
  return {
    userId: 'user_' + Date.now(),
    userInfo,
    token: 'mock_token_' + Date.now()
  };
}

module.exports = {
  getTestList,
  getQuestions,
  submitAnswers,
  getTestResult,
  login
};
