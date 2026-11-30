/**
 * Mock 数据（仅开发环境使用，VITE_USE_MOCK=true 时生效）。
 * 所有姓名/数值均为示例数据，不对应真实患者或真实医疗机构；
 * 结构尽量与需求文档第 13 章的建议契约保持一致。
 */
import { formatDate, formatMonthDay, recentDays } from '@/utils/date'
import { ALL_PERMISSION_CODES } from '@/constants/permissions'

function todayAt(time) {
  const [hour, minute] = time.split(':').map(Number)
  const d = new Date()
  d.setHours(hour, minute, 0, 0)
  return d
}

function iso(date) {
  return date.toISOString()
}

export function createMockDb() {
  const now = new Date()
  const businessDate = formatDate(now)

  const trendSeeds = {
    '7d': [720, 980, 860, 1450, 1050, 830, 735],
    '30d': null,
    '90d': null,
  }

  function buildTrend(range) {
    const count = range === '7d' ? 7 : range === '30d' ? 30 : 90
    const seeds = trendSeeds[range]
    const days = recentDays(count)
    return {
      range,
      unit: 'person',
      updatedAt: iso(now),
      points: days.map((day, index) => ({
        date: formatDate(day),
        value: seeds
          ? seeds[index]
          : 600 + Math.round(Math.abs(Math.sin(index * 1.7)) * 800),
      })),
    }
  }

  return {
    user: {
      id: 'u-demo-001',
      username: 'admin',
      name: '张医生',
      role: '管理员',
      avatar: '',
      permissions: [...ALL_PERMISSION_CODES],
    },

    organizations: [
      { id: 'org-main', name: '橙子市人民医院' },
      { id: 'org-east', name: '橙子市人民医院东院区' },
    ],

    departments: [
      { id: 'dept-info', name: '信息科' },
      { id: 'dept-outpatient', name: '门诊部' },
      { id: 'dept-internal', name: '内科' },
      { id: 'dept-surgery', name: '外科' },
    ],

    summary: {
      businessDate,
      updatedAt: iso(now),
      scope: { organizationId: 'org-main', departmentId: 'dept-info' },
      items: [
        {
          key: 'outpatientCount',
          label: '今日门诊人数',
          value: 1235,
          unit: '人',
          comparison: { direction: 'up', percentage: 12.5, label: '较昨日' },
        },
        {
          key: 'inpatientCount',
          label: '当前住院人数',
          value: 568,
          unit: '人',
          comparison: { direction: 'up', percentage: 8.3, label: '较昨日' },
        },
        {
          key: 'bedOccupancyRate',
          label: '床位使用率',
          value: 78.6,
          unit: '%',
          comparison: { direction: 'up', percentage: 6.2, label: '较昨日' },
        },
        {
          key: 'surgeryCount',
          label: '今日手术台次',
          value: 32,
          unit: '台',
          comparison: { direction: 'up', percentage: 14.2, label: '较昨日' },
        },
        {
          key: 'labCount',
          label: '今日检验人数',
          value: 1089,
          unit: '人',
          comparison: { direction: 'down', percentage: 3.1, label: '较昨日' },
        },
        {
          key: 'todayRevenue',
          label: '今日收入（元）',
          value: 128560.0,
          unit: '元',
          comparison: { direction: 'up', percentage: 15.6, label: '较昨日' },
        },
      ],
    },

    trends: {
      '7d': buildTrend('7d'),
      '30d': buildTrend('30d'),
      '90d': buildTrend('90d'),
    },

    departmentTop: {
      businessDate,
      updatedAt: iso(now),
      items: [
        { rank: 1, departmentName: '内科', count: 328 },
        { rank: 2, departmentName: '儿科', count: 286 },
        { rank: 3, departmentName: '外科', count: 217 },
        { rank: 4, departmentName: '妇产科', count: 156 },
        { rank: 5, departmentName: '眼科', count: 112 },
      ],
    },

    bedOccupancy: {
      updatedAt: iso(now),
      total: 720,
      items: [
        { status: 'used', label: '已使用', count: 565 },
        { status: 'idle', label: '空闲中', count: 128 },
        { status: 'maintenance', label: '维修中', count: 27 },
      ],
    },

    surgeriesToday: {
      businessDate,
      updatedAt: iso(now),
      items: [
        { id: 'op-01', name: '胆囊切除术', patientName: '李*明', department: '普外科', timeRange: '08:30-10:30', status: 'IN_PROGRESS' },
        { id: 'op-02', name: '阑尾切除术', patientName: '王*华', department: '普外科', timeRange: '10:45-11:30', status: 'SCHEDULED' },
        { id: 'op-03', name: '膝关节置换术', patientName: '张*强', department: '骨科', timeRange: '13:30-15:30', status: 'SCHEDULED' },
        { id: 'op-04', name: '白内障超声乳化术', patientName: '刘*英', department: '眼科', timeRange: '15:45-16:30', status: 'SCHEDULED' },
      ],
    },

    criticalAlerts: {
      updatedAt: iso(now),
      items: [
        { id: 'ca-01', level: 'CRITICAL', patientName: '李*明', gender: '男', age: 58, item: '血钾', result: '2.6', unit: 'mmol/L', department: '内分泌科', time: formatMonthDay(todayAt('09:15')), status: 'PENDING' },
        { id: 'ca-02', level: 'CRITICAL', patientName: '王*华', gender: '女', age: 67, item: '血红蛋白', result: '62', unit: 'g/L', department: '血液科', time: formatMonthDay(todayAt('08:42')), status: 'PENDING' },
        { id: 'ca-03', level: 'CRITICAL', patientName: '张*强', gender: '男', age: 45, item: '肌钙蛋白 I', result: '1.23', unit: 'ng/mL', department: '心内科', time: formatMonthDay(todayAt('08:21')), status: 'PENDING' },
        { id: 'ca-04', level: 'CRITICAL', patientName: '刘*英', gender: '女', age: 72, item: '血小板', result: '18', unit: '×10⁹/L', department: '血液科', time: formatMonthDay(todayAt('07:55')), status: 'PENDING' },
      ],
    },

    messages: {
      updatedAt: iso(now),
      items: [
        { id: 'msg-01', type: 'update', title: '新版本更新通知', summary: `系统将于 ${businessDate} 22:00-24:00 进行升级维护`, time: formatMonthDay(todayAt('10:30')), read: false },
        { id: 'msg-02', type: 'policy', title: '医保政策更新提醒', summary: '关于医保目录调整的通知', time: formatMonthDay(todayAt('09:15')), read: false },
        { id: 'msg-03', type: 'incident', title: '接口服务异常通知', summary: '部分医保接口出现延迟，正在处理', time: formatMonthDay(todayAt('08:45')), read: false },
        { id: 'msg-04', type: 'backup', title: '数据备份完成', summary: '昨日数据备份已完成', time: formatMonthDay(todayAt('02:10')), read: true },
        { id: 'msg-05', type: 'log', title: 'HIS系统操作日志', summary: '昨日系统操作日志已生成', time: formatMonthDay(todayAt('00:10')), read: true },
      ],
    },

    unreadCount: { count: 12 },
  }
}
