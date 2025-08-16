// pages/detail/detail.js
const calculator = require('../../utils/calculator.js');

Page({
  data: {
    statInfo: null,
    inputData: '',
    result: null,
    error: ''
  },

  onLoad(options) {
    const pages = getCurrentPages();
    const prevPage = pages[pages.length - 2];
    const statInfo = prevPage.data.statsList.find(
      stat => stat.type === options.type
    );
    
    this.setData({
      statInfo
    });
  },

  bindInput(e) {
    this.setData({
      inputData: e.detail.value
    });
  },

  calculate() {
    const input = this.data.inputData;
    if (!input.trim()) {
      this.setData({ error: '请输入数据', result: null });
      return;
    }

    const numbers = input.split(/[\s,，\n]+/)
      .filter(n => n !== '')
      .map(Number)
      .filter(n => !isNaN(n));

    if (numbers.length === 0) {
      this.setData({ error: '请输入有效的数字', result: null });
      return;
    }

    try {
      const results = calculator.calculateAll(numbers);
      const result = results.find(r => r.key === this.data.statInfo.type);
      this.setData({ 
        result: result ? result.value : null, 
        error: '' 
      });
    } catch (e) {
      this.setData({ error: e.message, result: null });
    }
  }
});
