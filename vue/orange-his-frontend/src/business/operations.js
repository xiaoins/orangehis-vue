import { ALL_PERMISSION_CODES } from '../constants/permissions.js'

const departments = ['内科', '外科', '儿科', '妇产科', '眼科', '口腔科', '急诊科', '康复科']
const roles = ['管理员', '门诊医生', '财务人员', '后勤人员']
const methods = ['微信支付', '支付宝', '银行卡', '现金']
const supplyIds = Array.from({ length: 8 }, (_, index) => `SUP${String(index + 1).padStart(4, '0')}`)
const channelIds = ['CH0001', 'CH0002', 'CH0003', 'CH0004']
const integrationIds = Array.from({ length: 6 }, (_, index) => `INT${String(index + 1).padStart(4, '0')}`)

function runningActions() {
  return [
    { id: 'enable', label: '启用', from: ['已停用'], to: '运行中' },
    { id: 'disable', label: '停用', from: ['运行中'], to: '已停用', confirm: '确认停用此演示配置？' },
    { id: 'test', label: '模拟测试', from: ['运行中'], to: '运行中', confirm: '仅生成 Mock 测试结果，不发送真实网络或支付请求。' },
  ]
}

function accountActions() {
  return [
    { id: 'enable', label: '启用', from: ['已停用'], to: '正常' },
    { id: 'disable', label: '停用', from: ['正常'], to: '已停用', confirm: '确认停用此演示配置？不会改变当前登录会话权限。' },
  ]
}

export const operationsModules = [
  {
    id: 'e-invoice',
    description: '按患者管理示例电子票据，支持开具与作废；不生成真实税务票据。',
    tabs: [{ id: 'invoices', label: '电子票据', resource: 'invoices' }],
  },
  {
    id: 'health-card',
    description: '管理患者演示健康卡及余额，支持挂失、恢复和模拟充值。',
    tabs: [{ id: 'cards', label: '健康卡', resource: 'cards' }],
  },
  {
    id: 'payment-api',
    description: '查看示例支付流水与渠道配置；退款、测试均为 Mock，不联调真实支付。',
    tabs: [
      { id: 'payments', label: '支付流水', resource: 'payments' },
      { id: 'channels', label: '支付渠道', resource: 'channels' },
    ],
  },
  {
    id: 'data-statistics',
    description: '按科室、业务日期和统计时段汇总门诊、收入与住院示例数据。',
    tabs: [{ id: 'reports', label: '科室报表', resource: 'reports' }],
  },
  {
    id: 'api-integration',
    description: '管理演示接口配置、模拟连通测试及调用日志，不连接院外系统。',
    tabs: [
      { id: 'integrations', label: '接口配置', resource: 'integrations' },
      { id: 'logs', label: '调用日志', resource: 'interfaceLogs' },
    ],
  },
  {
    id: 'logistics',
    description: '登记后勤报修，按派单、开始处理、完成的顺序记录处理人和处理说明。',
    tabs: [{ id: 'workOrders', label: '后勤工单', resource: 'workOrders' }],
  },
  {
    id: 'warehouse',
    description: '管理供应品库存与预警值，通过出入库流水联动数量。',
    tabs: [
      { id: 'supplies', label: '供应品库存', resource: 'supplies' },
      { id: 'stockMovements', label: '出入库流水', resource: 'stockMovements' },
    ],
  },
  {
    id: 'system-manage',
    description: '用户、角色、科室和医生均为演示配置；修改角色权限不会改变当前 user-profile 的 admin 身份与权限。',
    tabs: [
      { id: 'users', label: '用户管理', resource: 'users' },
      { id: 'roles', label: '角色权限', resource: 'roles' },
      { id: 'departments', label: '科室管理', resource: 'departments' },
      { id: 'doctors', label: '医生管理', resource: 'doctors' },
      { id: 'logs', label: '操作日志', resource: 'auditLogs' },
    ],
  },
]

export const operationsResources = {
  invoices: {
    title: '电子票据',
    description: '示例金额与票据号仅用于演示。待开具票据可开具，已开具票据需填写原因后作废。',
    createLabel: '登记票据',
    editable: false,
    prefix: 'INV',
    fields: [
      { key: 'patientId', label: '患者', type: 'patient', required: true },
      { key: 'orderNo', label: '关联订单号', type: 'text', required: true },
      { key: 'title', label: '票据抬头', type: 'text', required: true },
      { key: 'category', label: '费用类型', type: 'select', options: ['门诊费用', '住院费用', '体检费用'], required: true, default: '门诊费用' },
      { key: 'amount', label: '金额（元，示例）', type: 'number', min: 0.01, required: true },
    ],
    columns: ['id', 'patientName', 'orderNo', 'title', 'category', 'amount', 'status', 'createdAt'],
    statuses: ['待开具', '已开具', '已作废'],
    initialStatus: '待开具',
    actions: [
      { id: 'issue', label: '开具', from: ['待开具'], to: '已开具', confirm: '确认开具此示例票据？不会调用真实税务服务。' },
      {
        id: 'void', label: '作废', from: ['已开具'], to: '已作废', confirm: '确认作废此示例票据？',
        fields: [{ key: 'reason', label: '作废原因', type: 'textarea', required: true }],
      },
    ],
  },
  cards: {
    title: '健康卡',
    description: '示例卡余额不得为负；开卡后仅通过模拟充值调整余额，不连接真实账户。',
    createLabel: '开立健康卡',
    editable: false,
    prefix: 'CARD',
    fields: [
      { key: 'patientId', label: '患者', type: 'patient', required: true },
      { key: 'cardNo', label: '演示卡号', type: 'text', required: true },
      { key: 'balance', label: '开户余额（元，示例）', type: 'number', required: true, min: 0, default: 0 },
    ],
    columns: ['id', 'patientName', 'cardNo', 'balance', 'status', 'createdAt'],
    statuses: ['正常', '已挂失'],
    initialStatus: '正常',
    actions: [
      { id: 'loss', label: '挂失', from: ['正常'], to: '已挂失', confirm: '确认挂失该演示健康卡？挂失后不可充值。' },
      { id: 'restore', label: '恢复', from: ['已挂失'], to: '正常' },
      {
        id: 'recharge', label: '模拟充值', from: ['正常'], to: '正常', confirm: '仅增加演示余额，不进行真实扣款。',
        fields: [{ key: 'amount', label: '充值金额（元，示例）', type: 'number', min: 1, required: true }],
      },
    ],
  },
  payments: {
    title: '支付流水',
    description: '流水只读，金额与交易号均为示例；仅已支付记录可模拟全额退款。',
    editable: false,
    prefix: 'PAY',
    fields: [
      { key: 'patientId', label: '患者', type: 'patient', required: true },
      { key: 'orderNo', label: '订单号', type: 'text', required: true },
      { key: 'amount', label: '金额（元，示例）', type: 'number', min: 0.01, required: true },
      { key: 'method', label: '支付方式', type: 'select', options: [...methods], required: true },
      { key: 'channelId', label: '渠道编号', type: 'select', options: [...channelIds], required: true },
    ],
    columns: ['id', 'patientName', 'orderNo', 'amount', 'method', 'channelId', 'status', 'createdAt'],
    statuses: ['已支付', '已退款', '支付失败'],
    initialStatus: '已支付',
    actions: [{
      id: 'refund', label: '模拟退款', from: ['已支付'], to: '已退款', confirm: '确认模拟全额退款？不会发起真实支付请求。',
      fields: [{ key: 'reason', label: '退款原因', type: 'textarea', required: true }],
    }],
  },
  channels: {
    title: '支付渠道',
    description: '配置仅保存在 Mock 数据中；地址与超时用于演示，不发送真实请求，不保存支付密钥。',
    createLabel: '新增渠道',
    editable: true,
    prefix: 'CH',
    fields: [
      { key: 'name', label: '渠道名称', type: 'text', required: true },
      { key: 'method', label: '支付方式', type: 'select', options: [...methods], required: true },
      { key: 'endpoint', label: '演示服务地址', type: 'text', required: true },
      { key: 'timeout', label: '超时（秒）', type: 'number', min: 1, max: 60, default: 10, required: true },
      { key: 'description', label: '渠道说明', type: 'textarea' },
    ],
    columns: ['id', 'name', 'method', 'endpoint', 'timeout', 'status'],
    statuses: ['运行中', '已停用'],
    initialStatus: '已停用',
    actions: runningActions(),
  },
  reports: {
    title: '科室业务报表',
    description: '报表只读。每行是一个科室在当天一个时段的示例业务量，收入仅为演示金额。',
    editable: false,
    prefix: 'RPT',
    fields: [
      { key: 'businessDate', label: '业务日期', type: 'date', required: true },
      { key: 'period', label: '统计时段', type: 'select', options: ['上午', '下午'], required: true },
      { key: 'department', label: '科室', type: 'select', options: [...departments], required: true },
      { key: 'outpatientCount', label: '门诊人次', type: 'number', min: 0, required: true },
      { key: 'revenue', label: '收入（元，示例）', type: 'number', min: 0, required: true },
      { key: 'inpatientCount', label: '入院人次', type: 'number', min: 0, required: true },
    ],
    columns: ['id', 'businessDate', 'period', 'department', 'outpatientCount', 'revenue', 'inpatientCount', 'status'],
    statuses: ['已汇总'],
    initialStatus: '已汇总',
    actions: [],
  },
  integrations: {
    title: '综合接口',
    description: '演示接口配置与启停；模拟测试只生成本地测试结果，不连接真实医疗或支付系统。',
    createLabel: '新增接口',
    editable: true,
    prefix: 'INT',
    fields: [
      { key: 'name', label: '接口名称', type: 'text', required: true },
      { key: 'system', label: '对接系统', type: 'select', options: ['医保', '检验', '影像', '电子病历', '健康卡', '财务'], required: true },
      { key: 'endpoint', label: '演示服务地址', type: 'text', required: true },
      { key: 'method', label: '请求方式', type: 'select', options: ['GET', 'POST'], required: true, default: 'POST' },
      { key: 'timeout', label: '超时（秒）', type: 'number', min: 1, max: 60, default: 15, required: true },
      { key: 'description', label: '接口用途', type: 'textarea', required: true },
    ],
    columns: ['id', 'name', 'system', 'method', 'endpoint', 'timeout', 'status'],
    statuses: ['运行中', '已停用'],
    initialStatus: '已停用',
    actions: runningActions(),
  },
  interfaceLogs: {
    title: '接口调用日志',
    description: '只读的模拟接口调用结果，不包含真实请求体、凭证或患者隐私。',
    editable: false,
    prefix: 'ILOG',
    fields: [
      { key: 'integrationId', label: '接口编号', type: 'select', options: [...integrationIds], required: true },
      { key: 'requestId', label: '请求编号', type: 'text', required: true },
      { key: 'method', label: '请求方式', type: 'select', options: ['GET', 'POST'], required: true },
      { key: 'responseCode', label: '模拟响应码', type: 'number', min: 100, max: 599, required: true },
      { key: 'duration', label: '耗时（毫秒）', type: 'number', min: 0, required: true },
      { key: 'message', label: '结果说明', type: 'textarea', required: true },
    ],
    columns: ['id', 'integrationId', 'requestId', 'responseCode', 'duration', 'message', 'status', 'createdAt'],
    statuses: ['成功', '失败'],
    initialStatus: '成功',
    actions: [],
  },
  workOrders: {
    title: '后勤工单',
    description: '登记报修后依次派单、开始处理、完成。处理人和处理说明通过业务动作保存到记录。',
    createLabel: '登记报修',
    editable: false,
    prefix: 'WO',
    fields: [
      { key: 'title', label: '报修事项', type: 'text', required: true },
      { key: 'department', label: '报修科室', type: 'select', options: [...departments], required: true },
      { key: 'category', label: '工单类型', type: 'select', options: ['设备维修', '水电维修', '环境保洁', '物资配送'], required: true },
      { key: 'priority', label: '紧急程度', type: 'select', options: ['普通', '紧急'], default: '普通', required: true },
      { key: 'location', label: '报修位置', type: 'text', required: true },
      { key: 'description', label: '问题描述', type: 'textarea', required: true },
    ],
    columns: ['id', 'title', 'department', 'category', 'priority', 'location', 'status', 'createdAt'],
    statuses: ['待派单', '待处理', '处理中', '已完成'],
    initialStatus: '待派单',
    actions: [
      {
        id: 'dispatch', label: '派单', from: ['待派单'], to: '待处理',
        fields: [{ key: 'assignee', label: '处理人', type: 'text', required: true }],
      },
      {
        id: 'processing', label: '开始处理', from: ['待处理'], to: '处理中',
        fields: [{ key: 'processingNote', label: '处理说明', type: 'textarea', required: true }],
      },
      {
        id: 'complete', label: '完成', from: ['处理中'], to: '已完成', confirm: '确认工单已处理完成？',
        fields: [{ key: 'processingNote', label: '处理说明', type: 'textarea', required: true }],
      },
    ],
  },
  supplies: {
    title: '供应品库存',
    description: '维护名称、规格、单位及预警数量；库存数量为当前结存，日常增减请登记出入库流水。',
    createLabel: '新增供应品',
    editable: true,
    prefix: 'SUP',
    fields: [
      { key: 'name', label: '供应品名称', type: 'text', required: true },
      { key: 'specification', label: '规格', type: 'text', required: true },
      { key: 'unit', label: '单位', type: 'select', options: ['个', '盒', '箱', '包', '瓶', '卷'], required: true },
      { key: 'quantity', label: '当前结存数量', type: 'number', min: 0, required: true, default: 0 },
      { key: 'warningStock', label: '库存预警阈值', type: 'number', min: 0, required: true, default: 20 },
    ],
    columns: ['id', 'name', 'specification', 'unit', 'quantity', 'warningStock', 'status'],
    statuses: ['正常', '库存预警'],
    initialStatus: '正常',
    actions: [],
  },
  stockMovements: {
    title: '出入库流水',
    description: '按供应品编号登记入库或出库，数量必须大于零；记录保存后由 Mock 引擎更新库存，流水不可编辑。',
    createLabel: '登记出入库',
    editable: false,
    prefix: 'STK',
    fields: [
      { key: 'type', label: '出入库类型', type: 'select', options: ['入库', '出库'], required: true, default: '入库' },
      { key: 'supplyId', label: '供应品编号', type: 'select', options: [...supplyIds], required: true },
      { key: 'quantity', label: '数量（按供应品单位）', type: 'number', min: 1, required: true },
      { key: 'department', label: '领用／经办科室', type: 'select', options: [...departments], required: true },
      { key: 'businessDate', label: '业务日期', type: 'date', required: true },
      { key: 'remark', label: '出入库说明', type: 'textarea', required: true },
    ],
    columns: ['id', 'type', 'supplyId', 'quantity', 'department', 'businessDate', 'remark', 'status'],
    statuses: ['已入库', '已出库'],
    initialStatus: '已入库',
    actions: [],
  },
  users: {
    title: '用户管理',
    description: '仅维护演示用户，不设置真实密码；角色和科室调整不改变当前 user-profile 的 admin 身份与权限。',
    createLabel: '新增演示用户',
    editable: true,
    prefix: 'USR',
    fields: [
      { key: 'username', label: '用户名', type: 'text', required: true },
      { key: 'displayName', label: '显示姓名', type: 'text', required: true },
      { key: 'role', label: '演示角色', type: 'select', options: [...roles], required: true },
      { key: 'department', label: '所属科室', type: 'select', options: [...departments], required: true },
    ],
    columns: ['id', 'username', 'displayName', 'role', 'department', 'status', 'createdAt'],
    statuses: ['正常', '已停用'],
    initialStatus: '正常',
    actions: accountActions(),
  },
  roles: {
    title: '角色权限',
    description: '权限码为演示配置，支持勾选全部现有权限；修改不会覆盖当前 admin 会话或真实鉴权。',
    createLabel: '新增演示角色',
    editable: true,
    prefix: 'ROLE',
    fields: [
      { key: 'name', label: '角色名称', type: 'text', required: true },
      { key: 'description', label: '职责说明', type: 'textarea', required: true },
      { key: 'permissionCodes', label: '演示权限', type: 'permissions', options: [...ALL_PERMISSION_CODES], default: [] },
    ],
    columns: ['id', 'name', 'description', 'permissionCodes', 'status'],
    statuses: ['正常', '已停用'],
    initialStatus: '正常',
    actions: accountActions(),
  },
  departments: {
    title: '科室管理',
    description: '维护演示科室编码、负责人、院内分机与位置，不同步真实组织架构。',
    createLabel: '新增科室',
    editable: true,
    prefix: 'DEPT',
    fields: [
      { key: 'name', label: '科室名称', type: 'text', required: true },
      { key: 'code', label: '科室编码', type: 'text', required: true },
      { key: 'director', label: '负责人', type: 'text', required: true },
      { key: 'phone', label: '院内分机（示例）', type: 'text', required: true },
      { key: 'location', label: '科室位置', type: 'text', required: true },
    ],
    columns: ['id', 'name', 'code', 'director', 'phone', 'location', 'status'],
    statuses: ['正常', '已停用'],
    initialStatus: '正常',
    actions: accountActions(),
  },
  doctors: {
    title: '医生管理',
    description: '维护脱敏的演示医生名录、所属科室、职称和专长，不关联真实执业身份。',
    createLabel: '新增医生',
    editable: true,
    prefix: 'DOC',
    fields: [
      { key: 'name', label: '医生姓名', type: 'text', required: true },
      { key: 'department', label: '所属科室', type: 'select', options: [...departments], required: true },
      { key: 'title', label: '职称', type: 'select', options: ['主任医师', '副主任医师', '主治医师', '住院医师'], required: true },
      { key: 'specialty', label: '诊疗专长', type: 'textarea', required: true },
    ],
    columns: ['id', 'name', 'department', 'title', 'specialty', 'status'],
    statuses: ['正常', '已停用'],
    initialStatus: '正常',
    actions: accountActions(),
  },
  auditLogs: {
    title: '操作日志',
    description: '只读演示审计记录，不允许新建、编辑或执行状态动作，不记录密码和凭证。',
    editable: false,
    prefix: 'AUD',
    fields: [
      { key: 'operator', label: '操作账号', type: 'text', required: true },
      { key: 'module', label: '业务模块', type: 'text', required: true },
      { key: 'action', label: '操作', type: 'text', required: true },
      { key: 'targetId', label: '目标记录', type: 'text', required: true },
      { key: 'detail', label: '操作说明', type: 'textarea', required: true },
    ],
    columns: ['id', 'operator', 'module', 'action', 'targetId', 'detail', 'status', 'createdAt'],
    statuses: ['成功', '失败'],
    initialStatus: '成功',
    actions: [],
  },
}
