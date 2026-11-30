import { describe, expect, it } from 'vitest'

import { formatMoney, formatNumber, formatPercent } from '@/utils/format'

describe('formatNumber', () => {
  it('千分位格式化', () => {
    expect(formatNumber(1235)).toBe('1,235')
    expect(formatNumber(128560)).toBe('128,560')
  })

  it('非法值显示占位符', () => {
    expect(formatNumber(null)).toBe('--')
    expect(formatNumber(undefined)).toBe('--')
    expect(formatNumber('abc')).toBe('--')
  })
})

describe('formatMoney', () => {
  it('默认保留两位小数', () => {
    expect(formatMoney(128560)).toBe('128,560.00')
  })

  it('非法值显示占位符', () => {
    expect(formatMoney(null)).toBe('--')
  })
})

describe('formatPercent', () => {
  it('保留一位小数并附加百分号', () => {
    expect(formatPercent(78.6)).toBe('78.6%')
  })

  it('非法值显示占位符', () => {
    expect(formatPercent(undefined)).toBe('--')
  })
})
