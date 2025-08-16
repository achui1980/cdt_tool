/*
 * calculator.js
 * A utility for statistical calculations.
 */

function sortNumbers(numbers) {
  return [...numbers].sort((a, b) => a - b);
}

function getMean(numbers) {
  if (numbers.length === 0) return 0;
  const sum = numbers.reduce((acc, val) => acc + val, 0);
  return sum / numbers.length;
}

function getMedian(numbers) {
  if (numbers.length === 0) return 0;
  const sorted = sortNumbers(numbers);
  const mid = Math.floor(sorted.length / 2);
  if (sorted.length % 2 === 0) {
    return (sorted[mid - 1] + sorted[mid]) / 2;
  }
  return sorted[mid];
}

function getQuartiles(numbers) {
  if (numbers.length < 2) return { q1: null, q2: getMedian(numbers), q3: null };
  const sorted = sortNumbers(numbers);
  const q2 = getMedian(sorted);
  const mid = Math.floor(sorted.length / 2);
  
  let lowerHalf, upperHalf;
  if (sorted.length % 2 === 0) {
    lowerHalf = sorted.slice(0, mid);
    upperHalf = sorted.slice(mid);
  } else {
    lowerHalf = sorted.slice(0, mid);
    upperHalf = sorted.slice(mid + 1);
  }
  
  const q1 = getMedian(lowerHalf);
  const q3 = getMedian(upperHalf);
  
  return { q1, q2, q3 };
}

function getHarmonicMean(numbers) {
  if (numbers.some(n => n <= 0)) {
    throw new Error('调和平均数要求所有数据都为正数。');
  }
  const sumOfReciprocals = numbers.reduce((acc, val) => acc + 1 / val, 0);
  return numbers.length / sumOfReciprocals;
}

function getGeometricMean(numbers) {
    if (numbers.some(n => n <= 0)) {
        throw new Error('几何平均数要求所有数据都为正数。');
    }
    const product = numbers.reduce((acc, val) => acc * val, 1);
    return Math.pow(product, 1 / numbers.length);
}

function getRMS(numbers) {
  if (numbers.length === 0) return 0;
  const sumOfSquares = numbers.reduce((acc, val) => acc + val * val, 0);
  return Math.sqrt(sumOfSquares / numbers.length);
}

function getRange(numbers) {
  if (numbers.length === 0) return 0;
  const sorted = sortNumbers(numbers);
  return sorted[sorted.length - 1] - sorted[0];
}

function getInterquartileRange(numbers) {
  const { q1, q3 } = getQuartiles(numbers);
  if (q1 === null || q3 === null) return null;
  return q3 - q1;
}

function getMeanAbsoluteDeviation(numbers) {
  if (numbers.length === 0) return 0;
  const mean = getMean(numbers);
  const sumOfAbsoluteDeviations = numbers.reduce((acc, val) => acc + Math.abs(val - mean), 0);
  return sumOfAbsoluteDeviations / numbers.length;
}

function getVariance(numbers, isSample = false) {
  if (numbers.length < 2) return 0;
  const mean = getMean(numbers);
  const sumOfSquaredDeviations = numbers.reduce((acc, val) => acc + Math.pow(val - mean, 2), 0);
  const denominator = isSample ? numbers.length - 1 : numbers.length;
  return sumOfSquaredDeviations / denominator;
}

function getStandardDeviation(numbers, isSample = false) {
  return Math.sqrt(getVariance(numbers, isSample));
}

function formatResult(value, precision = 4) {
    if (typeof value !== 'number' || isNaN(value)) return value;
    return Number(value.toFixed(precision));
}

function calculateAll(numbers) {
  const quartiles = getQuartiles(numbers);
  const results = [
    {
      key: 'mean',
      label: '平均数',
      value: formatResult(getMean(numbers)),
      description: '一组数据的总和除以数据的个数。',
      formula: 'μ = (Σxi) / n'
    },
    {
      key: 'median',
      label: '中位数 (2分位数)',
      value: formatResult(quartiles.q2),
      description: '将数据排序后，位置在最中间的数值。',
      formula: 'n为奇数: (n+1)/2 项; n为偶数: n/2和n/2+1项的平均值'
    },
    {
        key: 'quartiles',
        label: '四分位数 (Q1, Q3)',
        value: `Q1: ${formatResult(quartiles.q1)}, Q3: ${formatResult(quartiles.q3)}`,
        description: '将数据排序后，分成四等份的三个分割点。Q2即中位数。',
        formula: 'Q1:下四分位数, Q3:上四分位数'
    },
    {
        key: 'harmonicMean',
        label: '调和平均数',
        value: formatResult(getHarmonicMean(numbers)),
        description: '数据个数除以所有数据倒数之和。用于计算平均速率等。',
        formula: 'H = n / (Σ(1/xi))'
    },
    {
        key: 'geometricMean',
        label: '几何平均数',
        value: formatResult(getGeometricMean(numbers)),
        description: 'n个数据连乘积的n次方根。用于计算平均增长率等。',
        formula: 'G = (Πxi)^(1/n)'
    },
    {
        key: 'rms',
        label: '平方平均数 (RMS)',
        value: formatResult(getRMS(numbers)),
        description: '数据平方的算术平均数的平方根。',
        formula: 'RMS = sqrt((Σxi^2) / n)'
    },
    {
        key: 'range',
        label: '极差',
        value: formatResult(getRange(numbers)),
        description: '数据中的最大值与最小值之差。',
        formula: 'Range = max(x) - min(x)'
    },
    {
        key: 'iqr',
        label: '四分位差 (IQR)',
        value: formatResult(getInterquartileRange(numbers)),
        description: '上四分位数(Q3)与下四分位数(Q1)的差。',
        formula: 'IQR = Q3 - Q1'
    },
    {
        key: 'mad',
        label: '平均差',
        value: formatResult(getMeanAbsoluteDeviation(numbers)),
        description: '每个数据与平均数之差的绝对值的平均数。',
        formula: 'MAD = (Σ|xi - μ|) / n'
    },
    {
        key: 'variance',
        label: '方差',
        value: `总体: ${formatResult(getVariance(numbers, false))}, 样本: ${formatResult(getVariance(numbers, true))}`,
        description: '衡量数据离散程度的度量。',
        formula: '总体 σ² = Σ(xi-μ)²/n; 样本 s² = Σ(xi-μ)²/(n-1)'
    },
    {
        key: 'std',
        label: '标准差',
        value: `总体: ${formatResult(getStandardDeviation(numbers, false))}, 样本: ${formatResult(getStandardDeviation(numbers, true))}`,
        description: '方差的算术平方根，反映数据相对于平均值的离散程度。',
        formula: 'σ = sqrt(σ²), s = sqrt(s²)'
    }
  ];
  return results;
}

module.exports = {
  calculateAll
};
