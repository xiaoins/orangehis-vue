// 全部为虚构、脱敏的演示资料；不依赖 Vue 或 Mock engine。
const departments = ['内科', '普外科', '骨科', '儿科', '妇科', '心内科']
const nursingLevels = ['特级护理', '一级护理', '二级护理', '三级护理']
const paymentMethods = ['微信', '支付宝', '银行卡', '现金', '医保']
const maskedNames = [
  '李*明', '王*芳', '张*华', '刘*宁', '陈*兰', '杨*安',
  '赵*文', '黄*玲', '周*平', '吴*乐', '徐*琴', '孙*康',
  '胡*军', '朱*萍', '高*杰', '林*欣', '何*蓉', '郭*健',
  '马*辉', '罗*梅', '梁*宇', '宋*悦', '郑*英', '谢*成',
]
const pad = (value, length = 2) => String(value).padStart(length, '0')
const idFor = (prefix, index) => `${prefix}${pad(index + 1, 4)}`
const money = (value) => Math.round(value * 100) / 100
const patientLink = (patient) => ({ patientId: patient.id, patientName: patient.name })

export function createClinicalSeeds() {
  // 用本地年月日而非 UTC，避免北京时间凌晨生成前一天的种子。
  const now = new Date()
  const today = `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
  const record = (prefix, index, status, data) => {
    const time = `${today}T07:${pad(Math.floor(index / 60))}:${pad(index % 60)}`
    return {
      ...data,
      id: idFor(prefix, index),
      status,
      createdAt: time,
      updatedAt: time,
      version: 1,
      history: [{ time, action: '初始化虚构演示记录', operator: '演示系统' }],
    }
  }

  const patients = maskedNames.map((name, index) => record('P', index, index < 22 ? '正常' : '停用', {
    name,
    gender: index % 6 === 4 || index % 2 === 1 ? '女' : '男',
    age: index % 6 === 3 ? 3 + (index % 12) : 22 + ((index * 7) % 58),
    phone: `138****${pad(index + 1, 4)}`,
    department: departments[index % departments.length],
    ...(index >= 22 ? { reason: '演示重复档案停用' } : {}),
  }))

  const schedules = Array.from({ length: 18 }, (_, index) => {
    const department = departments[index % departments.length]
    return record('SCH', index, index < 12 ? '已发布' : index < 15 ? '未发布' : '已停诊', {
      doctor: `${department}门诊医师组`,
      department,
      date: today,
      period: ['上午', '下午', '夜间'][Math.floor(index / 6)],
      capacity: 20 + (index % 5) * 5,
      fee: 25 + (index % 6) * 5,
      ...(index >= 15 ? { reason: '演示临时排班调整' } : {}),
    })
  })

  const registrations = Array.from({ length: 18 }, (_, index) => {
    const schedule = schedules[index % 12]
    const status = index < 6 ? '待候诊' : index < 9 ? '就诊中' : index < 16 ? '已完成' : '已取消'
    return record('REG', index, status, {
      ...patientLink(patients[index]),
      scheduleId: schedule.id,
      department: schedule.department,
      doctor: schedule.doctor,
      date: today,
      period: schedule.period,
      category: index % 3 === 0 ? '专家门诊' : '普通门诊',
      fee: schedule.fee,
      remark: '虚构挂号记录，仅演示就诊流程',
      ...(status === '已取消' ? { reason: '演示患者调整就诊安排' } : {}),
    })
  })

  const chargeItems = ['门诊诊查费', '血常规检验费', '超声检查费', '心电图检查费', '换药服务费', '护理服务费']
  const chargeAmounts = [25, 32.5, 120, 35, 48.8, 20]
  const charges = Array.from({ length: 18 }, (_, index) => {
    const status = index < 8 ? '待收费' : index < 16 ? '已收费' : '已退费'
    return record('CHG', index, status, {
      ...patientLink(patients[index]),
      registrationId: registrations[index].id,
      item: chargeItems[index % chargeItems.length],
      amount: chargeAmounts[index % chargeAmounts.length],
      method: paymentMethods[index % paymentMethods.length],
      remark: '演示收费项目，不代表真实检查、处方或支付',
      ...(status === '已退费' ? { reason: '演示未执行项目全额退费' } : {}),
    })
  })

  const admissions = Array.from({ length: 12 }, (_, index) => {
    const patient = patients[index]
    const inHospital = index < 8
    // 每科四张床；前八例在院，后四例已出院且不再持有床位引用。
    const bedIndex = (index % 6) * 4 + Math.floor(index / 6)
    return record('ADM', index, inHospital ? '在院' : '已出院', {
      ...patientLink(patient),
      department: patient.department,
      doctor: `${patient.department}住院医师组`,
      bedId: inHospital ? idFor('BED', bedIndex) : '',
      nursingLevel: nursingLevels[index % nursingLevels.length],
      admissionDate: today,
      deposit: 1000 + (index % 3) * 500,
      remark: '虚构住院流程资料，不含诊疗结论',
      ...(!inHospital ? { dischargeDate: today, dischargeRemark: '演示出院流程已登记' } : {}),
    })
  })

  // beds.admissionId / patientId 与在院 admissions.bedId / patientId 双向一致。
  const occupiedBeds = new Map(admissions.filter((entry) => entry.status === '在院').map((entry) => [entry.bedId, entry]))
  const beds = Array.from({ length: 24 }, (_, index) => {
    const admission = occupiedBeds.get(idFor('BED', index))
    const departmentIndex = Math.floor(index / 4)
    const slot = index % 4
    const status = admission ? '使用中' : slot === 3 && departmentIndex % 2 === 0 ? '维护中' : '空闲'
    return record('BED', index, status, {
      number: `${departmentIndex + 1}-${pad(slot + 1)}`,
      department: departments[departmentIndex],
      room: `${departmentIndex + 1}0${Math.floor(slot / 2) + 1}病房`,
      patientId: admission?.patientId ?? '',
      patientName: admission?.patientName ?? '',
      admissionId: admission?.id ?? '',
      nursingLevel: admission?.nursingLevel ?? '',
      ...(status === '维护中' ? { reason: '演示床单元设备例行维护' } : {}),
    })
  })

  // 一次住院对应一张结算单，避免为凑分页而重复登记同一次住院结算。
  const settlements = admissions.map((admission, index) => {
    const amount = 5800 + index * 420.5
    const status = admission.status === '在院' ? '待结算' : index === 10 ? '已撤销' : '已结算'
    return record('SET', index, status, {
      patientId: admission.patientId,
      patientName: admission.patientName,
      admissionId: admission.id,
      department: admission.department,
      amount,
      deposit: admission.deposit,
      insuranceAmount: money(amount * 0.6),
      method: paymentMethods[index % paymentMethods.length],
      remark: '虚构费用数据，仅用于结算流程展示',
      ...(status === '已撤销' ? { reason: '演示费用明细需重新核对' } : {}),
    })
  })

  const claimStatuses = ['待送审', '审核中', '已退回', '待结算', '已结算', '已撤销']
  const claims = Array.from({ length: 18 }, (_, index) => {
    const status = claimStatuses[index % claimStatuses.length]
    return record('CLM', index, status, {
      ...patientLink(patients[index]),
      department: patients[index].department,
      insuranceType: ['职工基本医保', '城乡居民医保', '异地医保'][index % 3],
      businessType: ['普通门诊', '门诊慢特病', '住院'][Math.floor(index / 6)],
      date: today,
      amount: money(180 + index * 125.5),
      materialNote: '虚构申报材料占位，不包含真实医保凭证',
      ...(status === '已退回' ? { reason: '演示费用清单材料待补充' } : {}),
      ...(status === '已撤销' ? { reason: '演示申报资料登记有误' } : {}),
    })
  })

  const procedures = ['内镜下息肉切除术', '腹腔镜胆囊切除术', '骨折内固定术', '疝修补术', '宫腔镜手术', '起搏器植入术']
  const surgeryRooms = ['手术一室', '手术二室', '手术三室', '手术四室', '手术五室', '手术六室']
  const surgeries = Array.from({ length: 18 }, (_, index) => {
    const departmentIndex = index % 6
    const status = index < 2 ? '待排程' : index < 4 ? '已排程' : index < 6 ? '已核查' : index < 9 ? '进行中' : index < 16 ? '已完成' : '已取消'
    return record('SUR', index, status, {
      ...patientLink(patients[index]),
      department: patients[index].department,
      procedure: procedures[departmentIndex],
      doctor: `${patients[index].department}手术医师组`,
      anesthetist: `麻醉医师${departmentIndex + 1}组`,
      operatingRoom: surgeryRooms[departmentIndex],
      date: today,
      // 同一手术室使用不同时间段；仅为排程演示，不自动安排临床手术。
      time: ['14:00', '10:00', '08:00'][Math.floor(index / 6)],
      duration: 60,
      remark: '完全虚构的手术排程，术式仅作界面示例，不表示诊疗建议',
      ...(['已核查', '进行中', '已完成'].includes(status) ? {
        checkOperator: '演示核查岗',
        checkNote: '流程占位：已登记人工核查，不包含或推断临床结论',
      } : {}),
      ...(status === '已取消' ? { reason: '演示手术安排调整' } : {}),
    })
  })

  // 仅关联已完成的就诊、已出院登记或已完成手术；一份病案对应一个来源业务。
  const archiveSources = [
    ...registrations.filter((entry) => entry.status === '已完成').map((entry) => ({ entry, recordType: '门诊病案' })),
    ...admissions.filter((entry) => entry.status === '已出院').map((entry) => ({ entry, recordType: '住院病案' })),
    ...surgeries.filter((entry) => entry.status === '已完成').map((entry) => ({ entry, recordType: '手术病案' })),
  ]
  const archiveStatuses = ['待质控', '待归档', '已归档', '已退回', '借阅中']
  const archives = archiveSources.map(({ entry, recordType }, index) => {
    const status = archiveStatuses[index % archiveStatuses.length]
    const stored = status === '已归档' || status === '借阅中'
    return record('ARC', index, status, {
      patientId: entry.patientId,
      patientName: entry.patientName,
      department: entry.department,
      recordType,
      sourceId: entry.id,
      date: today,
      pages: 12 + index * 3,
      archiveLocation: stored ? `演示档案柜${pad(Math.floor(index / 6) + 1)}-${pad(index % 6 + 1)}` : '',
      remark: '仅含虚构病案流转元数据，无病历正文、诊断或临床结论',
      ...(status === '已退回' ? { reason: '演示资料目录待补充' } : {}),
      ...(status === '借阅中' ? {
        borrower: '演示病案质控岗',
        borrowPurpose: '虚构资料流程检查',
        dueDate: today,
      } : {}),
    })
  })

  return { registrations, patients, charges, schedules, admissions, beds, settlements, claims, surgeries, archives }
}
