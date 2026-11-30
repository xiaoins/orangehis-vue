export function createTechnicalSeeds() {
  const now = new Date()
  const timestamp = now.toISOString()
  const dateAfter = (days) => {
    const date = new Date(now)
    date.setUTCDate(date.getUTCDate() + days)
    return date.toISOString().slice(0, 10)
  }
  const idFor = (prefix, index) => `${prefix}${String(index + 1).padStart(4, '0')}`
  const patientNames = [
    '李*明', '王*华', '张*强', '刘*芳', '陈*军', '杨*丽',
    '赵*平', '黄*英', '周*杰', '吴*兰', '徐*伟', '孙*霞',
    '胡*涛', '朱*琴', '高*峰', '林*梅', '何*勇', '郭*敏',
    '马*宁', '罗*玲', '梁*超', '宋*燕', '郑*成', '谢*萍',
  ]
  const patientFor = (index) => ({
    patientId: idFor('P', index % patientNames.length),
    patientName: patientNames[index % patientNames.length],
  })
  const departments = ['内科', '普外科', '骨科', '心内科', '呼吸内科', '康复科']
  const doctors = ['李医生', '王医生', '张医生', '陈医生', '周医生', '刘医生']
  const record = (prefix, index, status, fields) => ({
    ...fields,
    id: idFor(prefix, index),
    status,
    createdAt: timestamp,
    updatedAt: timestamp,
    version: 1,
    history: [{ time: timestamp, action: '初始化演示记录', operator: 'Mock' }],
  })

  const drugDefinitions = [
    { name: '阿莫西林胶囊', specification: '0.25g×24粒', category: '西药', stock: 360, unit: '盒', price: 12.8, warningStock: 40, expiryDays: 365, location: '西药库 A-01' },
    { name: '对乙酰氨基酚片', specification: '0.5g×12片', category: '西药', stock: 240, unit: '盒', price: 8.5, warningStock: 30, expiryDays: 240, location: '西药库 A-02' },
    { name: '氯化钠注射液', specification: '0.9% 250ml', category: '基础输液', stock: 18, unit: '袋', price: 4.2, warningStock: 30, expiryDays: 180, location: '输液库 B-01' },
    { name: '葡萄糖注射液', specification: '5% 250ml', category: '基础输液', stock: 8, unit: '袋', price: 4.8, warningStock: 20, expiryDays: 28, location: '输液库 B-02' },
    { name: '碘伏消毒液', specification: '100ml/瓶', category: '外用药', stock: 6, unit: '瓶', price: 9.6, warningStock: 15, expiryDays: 12, location: '外用库 C-01' },
    { name: '复方丹参片', specification: '60片/瓶', category: '中成药', stock: 180, unit: '瓶', price: 16.5, warningStock: 30, expiryDays: 300, location: '中成药库 D-01' },
    { name: '氯雷他定片', specification: '10mg×6片', category: '西药', stock: 95, unit: '盒', price: 18.6, warningStock: 20, expiryDays: 210, location: '西药库 A-03' },
    { name: '维生素C片', specification: '0.1g×100片', category: '西药', stock: 54, unit: '瓶', price: 6.2, warningStock: 15, expiryDays: 120, location: '西药库 A-04' },
  ]
  const drugs = drugDefinitions.map(({ expiryDays, ...drug }, index) => record(
    'DRUG', index, index === 7 ? '停用' : '在用', { ...drug, expiry: dateAfter(expiryDays) },
  ))

  const prescriptionStatuses = ['待审核', '待发药', '已发药', '已退回']
  const prescriptions = Array.from({ length: 18 }, (_, index) => {
    const drug = drugs[index % drugs.length]
    const quantity = 1 + (index % 3)
    const status = prescriptionStatuses[index % prescriptionStatuses.length]
    return record('RX', index, status, {
      ...patientFor(index),
      drugId: drug.id,
      drugName: drug.name,
      quantity,
      unit: drug.unit,
      usage: '人工填写演示占位：未提供剂量、频次或用药建议，不可作为实际处方使用。',
      department: departments[index % departments.length],
      doctor: doctors[index % doctors.length],
      amount: Number((quantity * drug.price).toFixed(2)),
      ...(status === '已退回' ? { rejectReason: '演示退回：请补充人工录入信息后重新申请。' } : {}),
    })
  })

  const examDefinitions = [
    { examName: '胸部CT', bodyPart: '胸部', room: 'CT一室' },
    { examName: '腹部超声', bodyPart: '腹部', room: '超声二室' },
    { examName: '头颅MRI', bodyPart: '头颅', room: '磁共振一室' },
    { examName: '胸部DR', bodyPart: '胸部', room: 'DR一室' },
  ]
  const examStatuses = ['待预约', '已预约', '待报告', '待审核', '已发布']
  const exams = Array.from({ length: 12 }, (_, index) => {
    const status = examStatuses[index % examStatuses.length]
    return record('EXAM', index, status, {
      ...patientFor(index + 4),
      ...examDefinitions[index % examDefinitions.length],
      department: departments[index % departments.length],
      doctor: doctors[index % doctors.length],
      examDate: status === '待预约' ? '' : dateAfter(status === '已预约' ? 1 : 0),
      findings: ['待审核', '已发布'].includes(status)
        ? '人工报告录入演示占位。此记录不包含影像所见、诊断或任何临床结论，不可用于临床决策。'
        : '',
    })
  })

  const labDefinitions = [
    { testName: '血常规', specimen: '全血' },
    { testName: '尿常规', specimen: '尿液' },
    { testName: '肝功能', specimen: '血清' },
    { testName: '凝血功能', specimen: '血浆' },
    { testName: '肾功能', specimen: '血清' },
    { testName: '电解质', specimen: '血清' },
  ]
  const labStatuses = ['待采样', '待检验', '待审核', '已发布']
  const labOrders = Array.from({ length: 18 }, (_, index) => {
    const status = labStatuses[index % labStatuses.length]
    return record('LAB', index, status, {
      ...patientFor(index + 2),
      ...labDefinitions[index % labDefinitions.length],
      department: departments[index % departments.length],
      doctor: doctors[index % doctors.length],
      priority: index % 5 === 0 ? '加急' : '常规',
      result: ['待审核', '已发布'].includes(status)
        ? '人工结果录入演示占位。未提供真实检验数值或临床结论，不可用于临床决策。'
        : '',
    })
  })

  const bloodTypes = ['A', 'B', 'AB', 'O']
  const bloodProducts = ['悬浮红细胞', '冰冻血浆']
  const stockQuantities = [24, 18, 16, 12, 3, 4, 20, 8]
  const bloodStock = bloodTypes.flatMap((bloodType, typeIndex) => bloodProducts.map((product, productIndex) => {
    const index = typeIndex * bloodProducts.length + productIndex
    const status = index === 7 ? '已冻结' : '可用'
    return record('BS', index, status, {
      bloodType,
      product,
      batchNumber: `MOCK-${dateAfter(0).replaceAll('-', '')}-${String(index + 1).padStart(2, '0')}`,
      units: stockQuantities[index],
      unit: productIndex === 0 ? 'U' : '袋',
      warningStock: 5,
      expiry: dateAfter(productIndex === 0 ? 5 + typeIndex * 6 : 120 + typeIndex * 30),
      location: productIndex === 0 ? `红细胞库 R-${typeIndex + 1}` : `血浆库 F-${typeIndex + 1}`,
      source: '模拟供血登记（非真实血液库存）',
      ...(status === '已冻结' ? { freezeReason: '演示冻结：库存批次信息待人工复核。' } : {}),
    })
  }))
  const bloodRequestStatuses = ['待审核', '待审核', '待发血', '已发血', '已退回', '待发血']
  const requestStockIndices = [0, 3, 4, 6, 1, 2]
  const bloodRequests = bloodRequestStatuses.map((status, index) => {
    const stock = bloodStock[requestStockIndices[index]]
    const reviewed = ['待发血', '已发血'].includes(status)
    return record('BR', index, status, {
      ...patientFor(index + 8),
      bloodType: stock.bloodType,
      product: stock.product,
      quantity: index % 2 === 0 ? 1 : 2,
      unit: stock.unit,
      department: departments[index % departments.length],
      doctor: doctors[index % doctors.length],
      requestedDate: dateAfter(0),
      purpose: '用血申请流程演示；实际需求和医学判断须由有资质人员线下完成。',
      ...(reviewed ? {
        checker: '演示核对员',
        crossmatchRecord: '人工核对流程演示占位，未提供真实配血结果，不表示兼容性判断。',
      } : {}),
      ...(status === '已发血' ? {
        bloodStockId: stock.id,
        bloodBagNumbers: `${stock.batchNumber}-B01、${stock.batchNumber}-B02（模拟编号）`,
        issuer: '演示发放员',
        receiver: '演示领取员',
      } : {}),
      ...(status === '已退回' ? { rejectReason: '演示退回：申请资料待补充人工核对信息。' } : {}),
    })
  })

  const pathwayDefinitions = [
    { name: '内科常规入院流程', department: '内科', days: 7, pathwayVersion: '1.2' },
    { name: '普外科围术期流程', department: '普外科', days: 5, pathwayVersion: '2.0' },
    { name: '骨科住院协同流程', department: '骨科', days: 10, pathwayVersion: '1.1' },
    { name: '心内科检查协同流程', department: '心内科', days: 6, pathwayVersion: '1.3' },
    { name: '呼吸内科随访流程', department: '呼吸内科', days: 8, pathwayVersion: '1.0' },
    { name: '康复科阶段评估流程', department: '康复科', days: 14, pathwayVersion: '2.1' },
  ]
  const pathways = pathwayDefinitions.map((pathway, index) => record('PATH', index, index < 4 ? '已启用' : '已停用', {
    ...pathway,
    content: '流程演示节点：入径登记、资料核对、任务进度登记、变异记录、完成或退出。具体临床内容由专业人员维护，本模板不提供治疗建议。',
  }))
  const enrollmentStatuses = ['待入径', '在径', '在径', '在径', '已完成', '已退出']
  const pathwayEnrollments = Array.from({ length: 12 }, (_, index) => {
    const pathway = pathways[index % 4]
    const status = enrollmentStatuses[index % enrollmentStatuses.length]
    const currentDay = status === '待入径' ? 0 : status === '已完成' ? pathway.days : 1 + (index % (pathway.days - 1))
    const progress = status === '已完成' ? 100 : Math.floor((currentDay / pathway.days) * 100)
    return record('PE', index, status, {
      ...patientFor(index + 12),
      pathwayId: pathway.id,
      pathwayName: pathway.name,
      pathwayVersion: pathway.pathwayVersion,
      department: pathway.department,
      startDate: dateAfter(-currentDay),
      plannedDays: pathway.days,
      currentDay,
      progress,
      variation: status === '在径' ? '流程进度模拟记录，待操作人员人工核对；不反映治疗效果。' : '',
      ...(status === '已退出' ? { exitReason: '演示退出：患者流程安排调整，人工登记退出原因。' } : {}),
    })
  })

  return { prescriptions, drugs, exams, labOrders, bloodRequests, bloodStock, pathways, pathwayEnrollments }
}
