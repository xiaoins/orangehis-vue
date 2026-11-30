import { ALL_PERMISSION_CODES } from '../../constants/permissions.js'

export function createOperationsSeeds() {
  const now = new Date()
  const timestamp = now.toISOString()
  const businessDate = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-')
  const departmentNames = ['内科', '外科', '儿科', '妇产科', '眼科', '口腔科', '急诊科', '康复科']
  const patientNames = ['李*明', '王*华', '张*强', '刘*英', '陈*兰', '赵*芳']
  const staffNames = ['张*强', '李*华', '王*宁', '陈*洁', '刘*敏', '周*芳', '赵*军', '吴*平', '孙*玲', '林*欣', '何*宇', '郑*梅']
  const roleNames = ['管理员', '门诊医生', '财务人员', '后勤人员']
  const methods = ['微信支付', '支付宝', '银行卡', '现金']
  const pad = (value) => String(value).padStart(4, '0')
  const money = (value) => Number(value.toFixed(2))
  const amountAt = (index) => money(38.5 + index * 27.35 + (index % 3) * 100)
  const orderNoAt = (index) => `DEMO-ORDER-${pad(index + 1)}`
  const patient = (index) => ({
    patientId: `P${pad(index + 1)}`,
    patientName: patientNames[index % patientNames.length],
  })
  const records = (prefix, count, make) => Array.from({ length: count }, (_, index) => ({
    id: `${prefix}${pad(index + 1)}`,
    createdAt: timestamp,
    updatedAt: timestamp,
    version: 1,
    history: [],
    ...make(index),
  }))

  const invoices = records('INV', 18, (index) => {
    const status = index % 6 === 3 ? '已作废' : index % 3 === 0 || index % 6 === 4 ? '待开具' : '已开具'
    return {
      ...patient(index),
      orderNo: orderNoAt(index),
      title: `${patientNames[index % patientNames.length]}（个人）`,
      category: ['门诊费用', '住院费用', '体检费用'][index % 3],
      amount: amountAt(index),
      status,
      ...(status === '已作废' ? { reason: '关联订单已模拟全额退款，作废原示例票据。' } : {}),
    }
  })

  const cards = records('CARD', 16, (index) => ({
    ...patient(index + 8),
    cardNo: `DEMO-CARD-${pad(index + 1)}`,
    balance: index === 0 ? 0 : money(25 + index * 18.5),
    status: index % 5 === 4 ? '已挂失' : '正常',
  }))

  const payments = records('PAY', 18, (index) => {
    const status = ['已支付', '已支付', '已支付', '已退款', '支付失败', '已支付'][index % 6]
    return {
      ...patient(index),
      orderNo: orderNoAt(index),
      amount: amountAt(index),
      method: methods[index % methods.length],
      channelId: `CH${pad(index % methods.length + 1)}`,
      status,
      ...(status === '已退款' ? { reason: '患者取消本次示例订单，已模拟全额退款。' } : {}),
    }
  })

  const channels = records('CH', 4, (index) => ({
    name: `${methods[index]}演示渠道`,
    method: methods[index],
    endpoint: `https://payment.example.invalid/mock/${['wechat', 'alipay', 'bank', 'cash'][index]}`,
    timeout: [10, 10, 15, 5][index],
    description: `${methods[index]}本地演示配置，无真实商户、密钥或资金交互。`,
    status: index === 3 ? '已停用' : '运行中',
  }))

  const reports = records('RPT', 16, (index) => ({
    businessDate,
    period: index < departmentNames.length ? '上午' : '下午',
    department: departmentNames[index % departmentNames.length],
    outpatientCount: 35 + (index % 8) * 12 + (index >= 8 ? 9 : 0),
    revenue: money(2680.5 + (index % 8) * 635.25 + (index >= 8 ? 320.75 : 0)),
    inpatientCount: [8, 12, 4, 7, 2, 0, 9, 3][index % 8] + (index >= 8 ? 1 : 0),
    status: '已汇总',
  }))

  const integrationDefinitions = [
    { name: '医保结算回执', system: '医保', path: 'insurance', method: 'POST', description: '模拟结算回执状态查询与校验，不上传医保数据。' },
    { name: '检验报告查询', system: '检验', path: 'lis', method: 'GET', description: '模拟查询检验报告目录，不包含真实检验结果。' },
    { name: '影像检查登记', system: '影像', path: 'pacs', method: 'POST', description: '模拟影像检查登记回执，不发送影像文件。' },
    { name: '病历归档回执', system: '电子病历', path: 'emr', method: 'POST', description: '模拟病历归档状态，不交换真实病历。' },
    { name: '健康卡状态查询', system: '健康卡', path: 'card', method: 'GET', description: '模拟健康卡状态，不连接实体卡服务。' },
    { name: '财务日结汇总', system: '财务', path: 'finance', method: 'POST', description: '模拟财务汇总回执，全部金额为示例。' },
  ]
  const integrations = records('INT', 6, (index) => {
    const definition = integrationDefinitions[index]
    return {
      name: definition.name,
      system: definition.system,
      endpoint: `https://hospital.example.invalid/mock/${definition.path}`,
      method: definition.method,
      timeout: [15, 10, 20, 15, 10, 30][index],
      description: definition.description,
      status: index === 5 ? '已停用' : '运行中',
    }
  })

  const interfaceLogs = records('ILOG', 18, (index) => {
    const failed = index % 5 === 4
    const integration = integrations[index % integrations.length]
    return {
      integrationId: integration.id,
      requestId: `MOCK-REQ-${pad(index + 1)}`,
      method: integration.method,
      responseCode: failed ? 504 : 200,
      duration: failed ? integration.timeout * 1000 : 42 + index * 13,
      message: failed ? '模拟请求超时；未向外部系统发送请求。' : '模拟回执校验通过；未向外部系统发送请求。',
      status: failed ? '失败' : '成功',
    }
  })

  const workDefinitions = [
    { title: '候诊区照明维修', category: '水电维修', description: '候诊区两盏照明灯闪烁，需检查灯具和接线。', processing: '已关闭对应照明回路，正在检查灯具接线。', resolution: '已更换灯具并复测照明，现场已恢复。' },
    { title: '诊室空调检修', category: '设备维修', description: '诊室空调出风异常，需检查滤网与风机。', processing: '已到场检查滤网与风机，正在清洁调试。', resolution: '已清洁滤网并调试风机，出风正常。' },
    { title: '病区地面保洁', category: '环境保洁', description: '病区走廊需安排清洁并设置临时提示牌。', processing: '已放置提示牌，正在分区清洁走廊。', resolution: '已完成清洁并确认地面干燥，提示牌已收回。' },
    { title: '诊室耗材配送', category: '物资配送', description: '诊室申请配送日常清洁用品，需核对领取清单。', processing: '已核对领用清单，正在配送至科室。', resolution: '用品已送达并完成交接确认。' },
  ]
  const workOrders = records('WO', 16, (index) => {
    const definition = workDefinitions[index % workDefinitions.length]
    const stage = (index + Math.floor(index / workDefinitions.length)) % 4
    return {
      title: definition.title,
      department: departmentNames[index % departmentNames.length],
      category: definition.category,
      priority: index % 5 === 0 ? '紧急' : '普通',
      location: `${index % 2 ? '住院楼' : '门诊楼'}${index % 4 + 1}层${index + 101}室`,
      description: definition.description,
      status: ['待派单', '待处理', '处理中', '已完成'][stage],
      ...(stage >= 1 ? { assignee: ['周*平', '林*军', '吴*安'][index % 3] } : {}),
      ...(stage >= 2 ? { processingNote: stage === 3 ? definition.resolution : definition.processing } : {}),
    }
  })

  const supplyDefinitions = [
    { name: '一次性检查手套', specification: 'M 码，100 只／盒', unit: '盒', quantity: 180, warningStock: 40, outgoing: 20 },
    { name: '医用口罩', specification: '50 只／盒', unit: '盒', quantity: 45, warningStock: 50, outgoing: 15 },
    { name: '打印纸', specification: 'A4，500 张／包', unit: '包', quantity: 12, warningStock: 20, outgoing: 8 },
    { name: '手部清洁液', specification: '500 毫升／瓶', unit: '瓶', quantity: 96, warningStock: 30, outgoing: 24 },
    { name: '医疗废物收集袋', specification: '中号，50 只／包', unit: '包', quantity: 18, warningStock: 20, outgoing: 12 },
    { name: '热敏打印纸', specification: '80 毫米×60 毫米', unit: '卷', quantity: 75, warningStock: 25, outgoing: 25 },
    { name: '清洁抹布', specification: '30 厘米×30 厘米', unit: '包', quantity: 6, warningStock: 10, outgoing: 4 },
    { name: '患者腕带', specification: '成人款，100 条／盒', unit: '盒', quantity: 160, warningStock: 40, outgoing: 40 },
  ]
  const supplies = records('SUP', 8, (index) => {
    const { name, specification, unit, quantity, warningStock } = supplyDefinitions[index]
    return { name, specification, unit, quantity, warningStock, status: quantity <= warningStock ? '库存预警' : '正常' }
  })

  // 供应品 quantity 已是下面流水过账后的结存；初始化时不得再次应用这些流水。
  const stockMovements = records('STK', 16, (index) => {
    const supplyIndex = Math.floor(index / 2)
    const definition = supplyDefinitions[supplyIndex]
    const incoming = index % 2 === 0
    return {
      type: incoming ? '入库' : '出库',
      supplyId: `SUP${pad(supplyIndex + 1)}`,
      quantity: incoming ? definition.quantity + definition.outgoing : definition.outgoing,
      department: departmentNames[supplyIndex],
      businessDate,
      remark: incoming ? `${definition.name}演示采购验收入库` : `${departmentNames[supplyIndex]}领用${definition.name}`,
      status: incoming ? '已入库' : '已出库',
    }
  })

  const users = records('USR', 16, (index) => ({
    username: index === 0 ? 'admin' : `demo_user_${pad(index + 1)}`,
    displayName: staffNames[index % staffNames.length],
    role: roleNames[index % roleNames.length],
    department: departmentNames[index % departmentNames.length],
    status: index === 11 || index === 15 ? '已停用' : '正常',
  }))

  const rolePermissions = [
    [...ALL_PERMISSION_CODES],
    ['dashboard:view', 'patient:read', 'outpatient-doctor:view', 'order:manage', 'medical-record:write', 'lab:apply', 'pacs:apply', 'prescription:write'],
    ['dashboard:view', 'patient:read', 'charge:manage', 'e-invoice:view', 'health-card:view', 'payment:view', 'statistics:view'],
    ['dashboard:view', 'logistics:view', 'warehouse:view'],
  ]
  const roles = records('ROLE', 4, (index) => ({
    name: roleNames[index],
    description: [
      '维护演示系统配置与全部业务权限；不覆盖当前登录会话。',
      '查看患者、记录门诊病历并开立医嘱和检查申请。',
      '处理示例收费、票据、健康卡、支付和财务统计。',
      '处理后勤报修与供应品出入库。',
    ][index],
    permissionCodes: rolePermissions[index].filter((code) => ALL_PERMISSION_CODES.includes(code)),
    status: '正常',
  }))

  const departments = records('DEPT', 8, (index) => ({
    name: departmentNames[index],
    code: ['NK', 'WK', 'EK', 'FCK', 'YK', 'KQK', 'JZK', 'KFK'][index],
    director: staffNames[index],
    phone: String(8101 + index),
    location: `${index === 6 ? '急诊楼' : '门诊楼'}${Math.floor(index / 2) + 1}层${index % 2 ? '西区' : '东区'}`,
    status: '正常',
  }))

  const doctors = records('DOC', 12, (index) => ({
    name: staffNames[index],
    department: departmentNames[index % departmentNames.length],
    title: ['主任医师', '副主任医师', '主治医师', '住院医师'][Math.floor(index / 3)],
    specialty: ['内科常见病随访', '普外科围术期随访', '儿童生长发育随访', '妇产科健康咨询', '眼科常规检查', '口腔健康检查', '急诊接诊与分诊', '运动功能康复评估'][index % departmentNames.length],
    status: index === 11 ? '已停用' : '正常',
  }))

  const auditDefinitions = [
    { module: '电子票据', action: '开具', targetId: 'INV0002', detail: '已开具示例票据，未调用真实税务接口。', status: '成功' },
    { module: '电子票据', action: '作废', targetId: 'INV0004', detail: '关联订单模拟退款后，按原因作废示例票据。', status: '成功' },
    { module: '健康卡', action: '挂失', targetId: 'CARD0005', detail: '健康卡由正常变为已挂失。', status: '成功' },
    { module: '健康卡', action: '模拟充值', targetId: 'CARD0005', detail: '健康卡已挂失，拒绝模拟充值，余额未改变。', status: '失败' },
    { module: '支付接口', action: '模拟退款', targetId: 'PAY0004', detail: '示例支付流水已模拟全额退款，无真实资金交互。', status: '成功' },
    { module: '支付接口', action: '停用渠道', targetId: 'CH0004', detail: '现金演示渠道已停用，历史流水保留。', status: '成功' },
    { module: '综合接口', action: '模拟测试', targetId: 'INT0001', detail: '本地生成测试通过结果，运行状态保持运行中。', status: '成功' },
    { module: '综合接口', action: '停用接口', targetId: 'INT0006', detail: '演示接口已停用，原调用日志保留。', status: '成功' },
    { module: '后勤管理', action: '派单', targetId: 'WO0002', detail: '工单已分派处理人，进入待处理状态。', status: '成功' },
    { module: '后勤管理', action: '开始处理', targetId: 'WO0003', detail: '已填写现场处理说明，进入处理中状态。', status: '成功' },
    { module: '后勤管理', action: '完成', targetId: 'WO0004', detail: '已记录处理说明并确认工单完成。', status: '成功' },
    { module: '库房系统', action: '入库', targetId: 'STK0001', detail: 'SUP0001 入库 200 盒，已过账至库存。', status: '成功' },
    { module: '库房系统', action: '出库', targetId: 'STK0002', detail: 'SUP0001 出库 20 盒，结存 180 盒。', status: '成功' },
    { module: '系统管理', action: '修改演示用户', targetId: 'USR0002', detail: '保存用户角色与科室，不影响当前 admin 会话。', status: '成功' },
    { module: '系统管理', action: '保存演示权限', targetId: 'ROLE0003', detail: '财务角色演示权限已保存，不覆盖真实鉴权。', status: '成功' },
    { module: '系统管理', action: '停用医生', targetId: 'DOC0012', detail: '医生名录设为已停用，历史业务记录保留。', status: '成功' },
  ]
  const auditLogs = records('AUD', 16, (index) => ({
    operator: 'admin',
    ...auditDefinitions[index],
  }))

  return {
    invoices,
    cards,
    payments,
    channels,
    reports,
    integrations,
    interfaceLogs,
    workOrders,
    supplies,
    stockMovements,
    users,
    roles,
    departments,
    doctors,
    auditLogs,
  }
}
