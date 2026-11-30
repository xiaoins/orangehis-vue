const patient = { key: 'patientId', label: '患者', type: 'patient', required: true }
const department = { key: 'department', label: '科室', type: 'select', options: ['内科', '外科', '儿科', '妇产科', '骨科', '眼科'], required: true }
const text = (key, label, required = true) => ({ key, label, type: 'text', required })
const note = (key, label, required = true) => ({ key, label, type: 'textarea', required })

export const stationModules = [
  { id: 'outpatient-doctor', description: '候诊患者、接诊记录与申请单集中处理，演示完整门诊接诊流程。', tabs: [
    { id: 'queue', label: '接诊队列', resource: 'registrations' },
    { id: 'record', label: '病历书写', resource: 'encounterNotes' },
    { id: 'prescription', label: '药品处方', resource: 'prescriptions' },
    { id: 'lab', label: '检验申请', resource: 'labOrders' },
    { id: 'pacs', label: '影像申请', resource: 'exams' },
  ] },
  { id: 'outpatient-nurse', description: '分诊叫号、体征采集与采样登记，患者状态与门诊医生站同步。', tabs: [
    { id: 'queue', label: '分诊队列', resource: 'registrations' },
    { id: 'vitals', label: '体征登记', resource: 'vitals' },
    { id: 'sampling', label: '采样管理', resource: 'labOrders' },
  ] },
  { id: 'inpatient-doctor', description: '查看在院患者，开立与停止医嘱，维护住院病程记录。', tabs: [
    { id: 'patients', label: '在院患者', resource: 'admissions' },
    { id: 'orders', label: '医嘱管理', resource: 'orders' },
    { id: 'notes', label: '病程记录', resource: 'progressNotes' },
  ] },
  { id: 'inpatient-nurse', description: '床旁护理、医嘱执行与交接班记录，保留每一次业务操作轨迹。', tabs: [
    { id: 'orders', label: '医嘱执行', resource: 'orders' },
    { id: 'records', label: '护理记录', resource: 'nursingRecords' },
    { id: 'handover', label: '交接班', resource: 'handovers' },
  ] },
]

export const stationResources = {
  encounterNotes: {
    title: '门诊病历', description: '记录内容由演示操作者录入，不自动生成诊断或治疗建议。', createLabel: '新建病历', editable: true, prefix: 'NOTE',
    fields: [patient, department, text('doctor', '接诊医生'), note('complaint', '主诉'), note('presentHistory', '现病史'), note('pastHistory', '既往史', false), note('assessment', '诊疗记录'), note('plan', '处置记录', false)],
    columns: ['id', 'patientName', 'department', 'doctor', 'complaint', 'status', 'updatedAt'], statuses: ['草稿', '已签署'], initialStatus: '草稿',
    actions: [{ id: 'sign', label: '签署病历', from: ['草稿'], to: '已签署', confirm: '签署后病历不可编辑，确认签署这份演示病历？' }],
  },
  vitals: {
    title: '体征记录', createLabel: '登记体征', editable: true, prefix: 'VITAL',
    fields: [patient, department, { key: 'temperature', label: '体温（℃）', type: 'number', min: 25, max: 45, precision: 1, required: true }, { key: 'pulse', label: '脉搏（次/分）', type: 'number', min: 0, max: 300, required: true }, text('bloodPressure', '血压（mmHg）'), { key: 'oxygen', label: '血氧饱和度（%）', type: 'number', min: 0, max: 100, required: true }, text('nurse', '记录护士'), note('remark', '备注', false)],
    columns: ['patientName', 'department', 'temperature', 'pulse', 'bloodPressure', 'oxygen', 'nurse', 'createdAt'], statuses: ['已记录'], initialStatus: '已记录', actions: [],
  },
  orders: {
    title: '住院医嘱', description: '演示医嘱流转，不用于真实临床执行。', createLabel: '开立医嘱', editable: true, prefix: 'ORD',
    fields: [patient, department, { key: 'orderType', label: '医嘱类型', type: 'select', options: ['长期医嘱', '临时医嘱'], required: true }, text('content', '医嘱内容'), text('frequency', '执行频次'), text('doctor', '开立医生'), note('remark', '注意事项', false)],
    columns: ['id', 'patientName', 'department', 'orderType', 'content', 'frequency', 'doctor', 'status'], statuses: ['草稿', '待执行', '执行中', '已完成', '已停止'], initialStatus: '草稿',
    actions: [
      { id: 'submit', label: '提交医嘱', from: ['草稿'], to: '待执行' },
      { id: 'execute', label: '开始执行', from: ['待执行'], to: '执行中', fields: [text('executor', '执行护士')] },
      { id: 'complete', label: '执行完成', from: ['执行中'], to: '已完成', fields: [note('executionNote', '执行记录')] },
      { id: 'stop', label: '停止医嘱', from: ['待执行', '执行中'], to: '已停止', fields: [note('stopReason', '停止原因')] },
    ],
  },
  progressNotes: {
    title: '住院病程', createLabel: '书写病程', editable: true, prefix: 'PROG',
    fields: [patient, department, { key: 'noteType', label: '记录类型', type: 'select', options: ['日常病程', '查房记录', '术后记录'], required: true }, text('doctor', '记录医生'), note('content', '病程内容')],
    columns: ['id', 'patientName', 'department', 'noteType', 'doctor', 'status', 'createdAt'], statuses: ['草稿', '已签署'], initialStatus: '草稿',
    actions: [{ id: 'sign', label: '签署', from: ['草稿'], to: '已签署' }],
  },
  nursingRecords: {
    title: '护理记录', createLabel: '新增护理记录', editable: true, prefix: 'NUR',
    fields: [patient, department, { key: 'shift', label: '班次', type: 'select', options: ['白班', '小夜班', '大夜班'], required: true }, text('nurse', '责任护士'), note('observation', '观察记录'), note('care', '护理措施'), note('remark', '备注', false)],
    columns: ['id', 'patientName', 'department', 'shift', 'nurse', 'status', 'createdAt'], statuses: ['草稿', '已签署'], initialStatus: '草稿',
    actions: [{ id: 'sign', label: '确认签署', from: ['草稿'], to: '已签署' }],
  },
  handovers: {
    title: '护理交接班', createLabel: '新增交班', editable: true, prefix: 'SHIFT',
    fields: [department, text('fromNurse', '交班护士'), text('toNurse', '接班护士'), { key: 'shift', label: '班次', type: 'select', options: ['白班 → 小夜班', '小夜班 → 大夜班', '大夜班 → 白班'], required: true }, note('content', '交接内容'), note('attention', '重点事项', false)],
    columns: ['id', 'department', 'fromNurse', 'toNurse', 'shift', 'status', 'createdAt'], statuses: ['待接班', '已接班'], initialStatus: '待接班',
    actions: [{ id: 'accept', label: '确认接班', from: ['待接班'], to: '已接班', confirm: '确认已核对本次演示交接内容？' }],
  },
}
