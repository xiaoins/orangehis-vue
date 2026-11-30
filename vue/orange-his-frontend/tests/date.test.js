import { describe, expect, it } from 'vitest'

import {
  formatChineseDate,
  formatDate,
  formatMonthDay,
  formatWeekday,
  recentDays,
} from '@/utils/date'

describe('date utils', () => {
  const fixed = new Date('2026-10-15T08:30:00')

  it('formatDate 输出 YYYY-MM-DD', () => {
    expect(formatDate(fixed)).toBe('2026-10-15')
  })

  it('formatMonthDay 输出 MM-DD', () => {
    expect(formatMonthDay(fixed)).toBe('10-15')
  })

  it('formatChineseDate 输出中文日期', () => {
    expect(formatChineseDate(fixed)).toBe('2026年10月15日')
  })

  it('formatWeekday 输出中文星期', () => {
    expect(formatWeekday(fixed)).toBe('星期四')
  })

  it('recentDays 返回含当天在内的连续日期', () => {
    const days = recentDays(7, fixed)
    expect(days).toHaveLength(7)
    expect(formatDate(days[6])).toBe('2026-10-15')
    expect(formatDate(days[0])).toBe('2026-10-09')
  })
})
