import { describe, expect, it } from 'vitest'
import { mount } from '@vue/test-utils'
import ElementPlus from 'element-plus'

import KpiCard from '@/components/dashboard/KpiCard.vue'

const baseItem = {
  key: 'outpatientCount',
  label: '今日门诊人数',
  value: 1235,
  unit: '人',
  comparison: { direction: 'up', percentage: 12.5, label: '较昨日' },
}

function mountCard(item) {
  return mount(KpiCard, {
    props: { item },
    global: { plugins: [ElementPlus] },
  })
}

describe('KpiCard', () => {
  it('展示标签、千分位数值与同比信息', () => {
    const wrapper = mountCard(baseItem)
    expect(wrapper.text()).toContain('今日门诊人数')
    expect(wrapper.text()).toContain('1,235')
    expect(wrapper.text()).toContain('较昨日')
    expect(wrapper.text()).toContain('12.5%')
  })

  it('金额指标按两位小数格式化', () => {
    const wrapper = mountCard({ ...baseItem, key: 'todayRevenue', label: '今日收入（元）', value: 128560 })
    expect(wrapper.text()).toContain('128,560.00')
  })

  it('床位使用率渲染进度环', () => {
    const wrapper = mountCard({ ...baseItem, key: 'bedOccupancyRate', label: '床位使用率', value: 78.6 })
    expect(wrapper.text()).toContain('78.6%')
    expect(wrapper.find('.kpi-card__ring').exists()).toBe(true)
  })

  it('无对比数据时显示“暂无对比”', () => {
    const wrapper = mountCard({ ...baseItem, comparison: null })
    expect(wrapper.text()).toContain('暂无对比')
  })
})
