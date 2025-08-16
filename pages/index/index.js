// index.js
const calculator = require('../../utils/calculator.js');

Page({
  data: {
    currentTab: 'list',
    batchInput: '',
    batchResults: null,
    error: '',
    statsList: [
      {
        type: 'mean',
        title: '平均数',
        shortDesc: '一组数据的总和除以数据的个数',
        description: '算术平均数是最常用的平均数，用于表示一组数据的集中趋势。',
        formula: 'μ = (Σxi) / n',
        usage: '适用于数据分布较为对称，没有极端值的情况。'
      },
      {
        type: 'median',
        title: '中位数',
        shortDesc: '将数据排序后，位置在最中间的数值',
        description: '中位数将数据分成两等份，不受极端值影响。',
        formula: 'n为奇数: (n+1)/2 项\nn为偶数: n/2和n/2+1项的平均值',
        usage: '适用于数据有极端值或分布偏斜的情况。'
      },
      {
        type: 'quartiles',
        title: '四分位数',
        shortDesc: '将数据等分为四份的三个分割点',
        description: '四分位数将数据分成四等份，Q1、Q2(中位数)和Q3分别表示25%、50%和75%位置的数值。',
        formula: 'Q1: 下四分位数\nQ2: 中位数\nQ3: 上四分位数',
        usage: '用于了解数据的分布特征和离散程度。'
      },
      {
        type: 'harmonicMean',
        title: '调和平均数',
        shortDesc: '数据个数除以所有数据倒数之和',
        description: '调和平均数适用于求平均速率等倒数关系的平均值。',
        formula: 'H = n / (Σ(1/xi))',
        usage: '常用于计算平均速度、平均效率等。'
      },
      {
        type: 'geometricMean',
        title: '几何平均数',
        shortDesc: 'n个数据连乘积的n次方根',
        description: '几何平均数适用于处理比例、倍数、增长率等数据。',
        formula: 'G = (Πxi)^(1/n)',
        usage: '适用于计算平均增长率、平均变化率等。'
      },
      {
        type: 'rms',
        title: '平方平均数',
        shortDesc: '数据平方的算术平均数的平方根',
        description: '又称均方根，常用于测量交流电压、音频信号等。',
        formula: 'RMS = sqrt((Σxi^2) / n)',
        usage: '在物理学和工程学中广泛应用。'
      },
      {
        type: 'range',
        title: '极差',
        shortDesc: '最大值与最小值之差',
        description: '极差是最简单的离散程度度量，但只使用了两个极端值。',
        formula: 'Range = max(x) - min(x)',
        usage: '用于快速了解数据的分散程度。'
      },
      {
        type: 'iqr',
        title: '四分位差',
        shortDesc: '上四分位数与下四分位数之差',
        description: '四分位差是描述数据离散程度的稳健统计量。',
        formula: 'IQR = Q3 - Q1',
        usage: '不受极端值影响，常用于箱线图。'
      },
      {
        type: 'mad',
        title: '平均差',
        shortDesc: '各数据与平均数差的绝对值的平均',
        description: '平均差反映了数据与算术平均数的平均偏离程度。',
        formula: 'MAD = (Σ|xi - μ|) / n',
        usage: '用于评估数据的离散程度。'
      },
      {
        type: 'variance',
        title: '方差',
        shortDesc: '数据离散程度的度量',
        description: '方差是各数据与平均数差的平方的平均值。总体方差和样本方差的分母略有不同。它是最重要的离散程度度量之一。',
        formula: '总体方差：σ² = Σ(xi-μ)²/n\n样本方差：s² = Σ(xi-μ)²/(n-1)',
        usage: '用于衡量数据的离散程度，是许多高级统计方法的基础。在投资组合分析、质量控制等领域广泛应用。'
      },
      {
        type: 'std',
        title: '标准差',
        shortDesc: '方差的算术平方根',
        description: '标准差是方差的平方根，它的单位与原始数据相同，便于解释。总体标准差和样本标准差分别是相应方差的平方根。',
        formula: '总体标准差：σ = sqrt(σ²)\n样本标准差：s = sqrt(s²)',
        usage: '在正态分布中，约68%的数据落在平均数±1个标准差范围内。常用于质量控制、成绩评定、金融风险度量等。'
      },
    ]
  },

  onLoad() {
  },

  navigateToDetail(e) {
    const type = e.currentTarget.dataset.type;
    wx.navigateTo({
      url: `/pages/detail/detail?type=${type}`
    });
  },

  switchTab(e) {
    const tab = e.currentTarget.dataset.tab;
    this.setData({ currentTab: tab });
  },

  getStatTitle(type) {
    const stat = this.data.statsList.find(s => s.type === type);
    return stat ? stat.title : '';
  },

  bindBatchInput(e) {
    // 如果输入是空格，制表符或换行，则设置为空字符串
    const value = e.detail.value.trim() || '';
    this.setData({ 
      batchInput: value,
      error: '',
      batchResults: null
    });
  },

  removeFromSelection(e) {
    const type = e.currentTarget.dataset.type;
    const selectedStats = this.data.selectedStats.filter(t => t !== type);
    this.setData({ selectedStats });
    wx.setStorageSync('selectedStats', selectedStats);
  },

  calculateBatch() {
    const input = this.data.batchInput;
    if (!input.trim()) {
      this.setData({ error: '请输入数据', batchResults: null });
      return;
    }

    // 临时使用所有统计量进行计算，不影响已保存的选择
    const tempStats = this.data.statsList.map(stat => stat.type);

    const numbers = input.split(/[\s,，\n]+/)
      .filter(n => n !== '')
      .map(Number)
      .filter(n => !isNaN(n));

    if (numbers.length === 0) {
      this.setData({ error: '请输入有效的数字', batchResults: null });
      return;
    }

    try {
      const results = calculator.calculateAll(numbers);
      this.setData({ 
        batchResults: results,
        error: '' 
      });
    } catch (e) {
      this.setData({ 
        error: e.message, 
        batchResults: null 
      });
    }
  }
});
