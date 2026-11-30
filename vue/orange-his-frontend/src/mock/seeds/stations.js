export function createStationSeeds() {
  const departments = ['内科', '外科', '儿科', '妇产科', '骨科', '眼科']
  const names = ['李*明', '王*华', '张*强', '刘*英', '陈*兰', '赵*芳']
  function records(prefix, count, make) {
    return Array.from({ length: count }, (_, i) => ({ id: `${prefix}${String(i + 1).padStart(4, '0')}`, patientId: `P${String(i + 1).padStart(4, '0')}`, patientName: names[i % names.length], department: departments[i % departments.length], createdAt: new Date(Date.now() - i * 3600000).toISOString(), ...make(i) }))
  }
  return {
    encounterNotes: records('NOTE', 12, (i) => ({ doctor: ['张医生', '李医生', '王医生'][i % 3], complaint: '复诊咨询（演示记录）', presentHistory: '患者复诊，核对既往就诊信息。本内容仅用于界面演示。', pastHistory: '详见历史记录，示例数据。', assessment: '已记录本次沟通内容，待医生确认。', plan: '由接诊医生人工记录处置内容。', status: i % 3 === 0 ? '草稿' : '已签署' })),
    vitals: records('VITAL', 16, (i) => ({ temperature: Number((36.2 + (i % 8) / 10).toFixed(1)), pulse: 68 + i, bloodPressure: `${115 + i}/${72 + (i % 10)}`, oxygen: 96 + (i % 4), nurse: ['周护士', '林护士'][i % 2], remark: '演示采集记录', status: '已记录' })),
    orders: records('ORD', 18, (i) => ({ orderType: i % 2 ? '长期医嘱' : '临时医嘱', content: ['观察并记录体征（演示）', '复核检验申请（演示）', '记录出入量（演示）'][i % 3], frequency: i % 2 ? '按班次' : '单次', doctor: '张医生', remark: '仅演示工作流，不作为临床医嘱', status: ['草稿', '待执行', '执行中', '已完成', '已停止'][i % 5] })),
    progressNotes: records('PROG', 10, (i) => ({ noteType: ['日常病程', '查房记录', '术后记录'][i % 3], doctor: '王医生', content: '演示病程记录：已进行当日查房沟通，具体内容由医师人工录入。', status: i % 3 ? '已签署' : '草稿' })),
    nursingRecords: records('NUR', 14, (i) => ({ shift: ['白班', '小夜班', '大夜班'][i % 3], nurse: '周护士', observation: '演示观察记录：已核对患者身份与当班护理任务。', care: '演示护理措施：完成信息核对与交班记录。', remark: '模拟记录，不对应真实患者', status: i % 2 ? '已签署' : '草稿' })),
    handovers: records('SHIFT', 6, (i) => ({ fromNurse: '周护士', toNurse: '林护士', shift: ['白班 → 小夜班', '小夜班 → 大夜班', '大夜班 → 白班'][i % 3], content: '核对本班任务与未完成项目，关注待执行医嘱。', attention: '演示交班，请在详情中核对操作时间。', status: i % 2 ? '已接班' : '待接班' })),
  }
}
