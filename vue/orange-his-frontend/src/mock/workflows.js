export function enrichRecord(db, resource, record, fail) {
  const inOrganization = (item) => item.organizationId === record.organizationId
  if (record.patientId) {
    const patient = db.patients.find((item) => inOrganization(item) && item.id === record.patientId)
    if (!patient) fail('本院区患者不存在')
    record.patientName = patient.name
  }
  if (resource === 'prescriptions') {
    const drug = db.drugs.find((item) => inOrganization(item) && item.id === record.drugId)
    if (!drug) fail('本院区药品不存在，请重新选择')
    if (!Number.isInteger(record.quantity) || record.quantity < 1) fail('药品数量必须为正整数')
    record.drugName = drug.name
    record.amount = Math.round(Number(drug.price) * record.quantity * 100) / 100
    record.unit = drug.unit
  }
  if (resource === 'users' && db.users.some((item) => item.id !== record.id && item.username === record.username)) fail('用户名已存在', 409)
}

export function applyBusinessEffects(db, resource, action, record, payload, { insert, event, fail }) {
  const inOrganization = (item) => item.organizationId === record.organizationId
  const chargeFor = (item, amount, extra = {}) => insert('charges', { patientId: record.patientId, department: record.department, item, amount, method: '微信', sourceId: record.id, organizationId: record.organizationId, ...extra })
  if (resource === 'registrations') {
    if (action === 'create') {
      record.chargeId = chargeFor('门诊挂号费', Number(record.fee ?? 0)).id
    }
    if (action === 'start' && record.chargeId && db.charges.find((item) => inOrganization(item) && item.id === record.chargeId)?.status !== '已收费') fail('挂号费尚未缴纳，请先到门诊收费完成缴费', 409)
    if (action === 'cancel' && record.chargeId) {
      const charge = db.charges.find((item) => inOrganization(item) && item.id === record.chargeId)
      if (charge?.status === '已收费') fail('请先退还挂号费，再取消挂号', 409)
      if (charge?.status === '待收费') { charge.status = '已取消'; event(charge, '取消挂号，撤销待缴费用') }
    }
  }
  if (resource === 'charges') {
    if (action === 'pay') {
      // 临床收费与运营渠道的微信枚举不同；仅转换名称，不发起真实支付。
      const method = !record.method || record.method === '微信' ? '微信支付' : record.method
      const channel = db.channels.find((item) => inOrganization(item) && item.status === '运行中' && item.method === method)
      const payment = insert('payments', { patientId: record.patientId, amount: record.amount, method, ...(channel ? { channelId: channel.id } : {}), orderNo: record.id, chargeId: record.id, status: '已支付', organizationId: record.organizationId })
      record.paymentId = payment.id
      const invoice = insert('invoices', { patientId: record.patientId, amount: record.amount, item: record.item, orderNo: payment.orderNo, category: '门诊费用', chargeId: record.id, paymentId: payment.id, title: record.patientName, status: '待开具', organizationId: record.organizationId })
      record.invoiceId = invoice.id
    }
    if (action === 'refund') {
      if (db.prescriptions.some((item) => inOrganization(item) && item.chargeId === record.id && item.status === '已发药')) fail('已发药费用不能直接退款，需先完成药房退药流程', 409)
      const payment = db.payments.find((item) => inOrganization(item) && (item.id === record.paymentId || item.orderNo === record.id))
      if (payment) { payment.status = '已退款'; event(payment, '门诊费用退费联动') }
      const invoice = db.invoices.find((item) => inOrganization(item) && (item.id === record.invoiceId || item.chargeId === record.id))
      if (invoice) { invoice.status = '已作废'; event(invoice, '退费作废票据') }
    }
  }
  if (resource === 'payments' && action === 'refund') {
    const charge = db.charges.find((item) => inOrganization(item) && (item.id === record.chargeId || item.id === record.orderNo))
    if (charge) {
      if (charge.status !== '已收费') fail('对应收费记录当前不可退款', 409)
      if (db.prescriptions.some((item) => inOrganization(item) && item.chargeId === charge.id && item.status === '已发药')) fail('该费用已发药，不能直接退款', 409)
      charge.status = '已退费'; event(charge, '支付退款联动')
      const invoice = db.invoices.find((item) => inOrganization(item) && (item.id === charge.invoiceId || item.chargeId === charge.id))
      if (invoice) { invoice.status = '已作废'; event(invoice, '退款作废票据') }
    }
  }
  if (resource === 'admissions') {
    if (action === 'create') {
      if (db.admissions.some((item) => inOrganization(item) && item.id !== record.id && item.patientId === record.patientId && item.status === '在院')) fail('该患者已有在院记录', 409)
      const bed = record.bedId ? db.beds.find((item) => inOrganization(item) && item.id === record.bedId) : db.beds.find((item) => inOrganization(item) && item.status === '空闲' && item.department === record.department)
      if (!bed || bed.status !== '空闲' || bed.department !== record.department) fail('当前科室没有可用床位，请选择有效床位', 409)
      record.bedId = bed.id; record.bedNumber = bed.number
      bed.status = '使用中'; bed.patientId = record.patientId; bed.patientName = record.patientName
      event(bed, '办理入院，分配床位')
    }
    if (action === 'discharge') {
      if (db.orders.some((item) => inOrganization(item) && item.patientId === record.patientId && ['待执行', '执行中'].includes(item.status))) fail('仍有未完成医嘱，请先完成或停止后再出院', 409)
      const bed = db.beds.find((item) => inOrganization(item) && item.id === record.bedId)
      if (bed) { bed.status = '空闲'; bed.patientId = ''; bed.patientName = ''; event(bed, '出院释放床位') }
      // 仅复制已有演示金额；没有费用明细时保留 0，不推算临床账单或医保待遇。
      insert('settlements', { patientId: record.patientId, department: record.department, admissionId: record.id, amount: Number(record.totalFee ?? 0), deposit: Number(record.deposit ?? 0), insuranceAmount: Number(record.insuranceAmount ?? 0), method: record.method || '银行卡', organizationId: record.organizationId })
    }
  }
  if (resource === 'prescriptions') {
    if (action === 'create') record.chargeId = chargeFor(`药品费用：${record.drugName}`, record.amount).id
    if (action === 'dispense') {
      const drug = db.drugs.find((item) => inOrganization(item) && item.id === record.drugId)
      if (!drug || drug.stock < record.quantity) fail('本院区库存不足，不能发药', 409)
      if (drug.status === '停用') fail('药品已停用，不能发药', 409)
      if (drug.expiry && drug.expiry < new Date().toISOString().slice(0, 10)) fail('药品批次已过期，不能发药', 409)
      if (record.chargeId && db.charges.find((item) => inOrganization(item) && item.id === record.chargeId)?.status !== '已收费') fail('处方尚未缴费，请先到门诊收费完成缴费', 409)
      drug.stock -= record.quantity; event(drug, `处方 ${record.id} 发药，扣减 ${record.quantity}`)
    }
    if (action === 'reject') {
      const charge = db.charges.find((item) => inOrganization(item) && item.id === record.chargeId)
      if (charge?.status === '已收费') fail('此处方已缴费，请先退款再退回', 409)
      if (charge) { charge.status = '已取消'; event(charge, '处方退回，撤销待缴费用') }
    }
  }
  if (resource === 'orders' && action === 'create' && !db.admissions.some((item) => inOrganization(item) && item.patientId === record.patientId && item.status === '在院')) fail('仅可为在院患者开立住院医嘱', 409)
  if (resource === 'cards' && action === 'recharge') { record.balance = Math.round((Number(record.balance || 0) + payload.amount) * 100) / 100 }
  if (resource === 'stockMovements' && action === 'create') {
    const supply = db.supplies.find((item) => inOrganization(item) && item.id === record.supplyId)
    if (!supply) fail('本院区物资不存在')
    if (!Number.isInteger(record.quantity) || record.quantity < 1) fail('出入库数量必须为正整数')
    const delta = record.type === '出库' ? -record.quantity : record.quantity
    if (supply.quantity + delta < 0) fail('库存不足，无法出库', 409)
    supply.quantity += delta; record.supplyName = supply.name
    record.status = record.type === '出库' ? '已出库' : '已入库'
    supply.status = supply.quantity <= supply.warningStock ? '库存预警' : '正常'
    event(supply, `${record.type} ${record.quantity}${supply.unit || ''}`)
  }
  if (['channels', 'integrations'].includes(resource) && action === 'test') {
    record.lastTestAt = new Date().toISOString()
    record.testResult = '仅 Mock 连通性测试通过（未发送真实网络请求，未调用外部服务）'
    insert('interfaceLogs', {
      ...(resource === 'integrations' ? { integrationId: record.id } : { channelId: record.id }),
      requestId: `MOCK-REQ-${crypto.randomUUID()}`,
      method: resource === 'integrations' ? record.method : 'POST',
      responseCode: 200, duration: 0, message: record.testResult, status: '成功', organizationId: record.organizationId,
    })
  }
  if (resource === 'bloodRequests' && action === 'issue') {
    // 仅按人工登记字段进行 Mock 库存分配，不判断血型兼容性或实际临床适用性。
    if (!Number.isFinite(record.quantity) || record.quantity < 1) fail('申请数量无效')
    const now = new Date()
    const today = [now.getFullYear(), String(now.getMonth() + 1).padStart(2, '0'), String(now.getDate()).padStart(2, '0')].join('-')
    const stocks = db.bloodStock.filter((item) => inOrganization(item)
      && item.bloodType === record.bloodType && item.product === record.product && item.unit === record.unit
      && item.status === '可用' && Number.isFinite(item.units) && item.units > 0
      && /^\d{4}-\d{2}-\d{2}$/.test(item.expiry) && Number.isFinite(Date.parse(item.expiry))
      && new Date(item.expiry).toISOString().slice(0, 10) === item.expiry && item.expiry >= today)
      .sort((a, b) => a.expiry.localeCompare(b.expiry) || a.id.localeCompare(b.id))
    let remaining = record.quantity
    const plan = []
    for (const stock of stocks) {
      if (remaining <= 0) break
      const quantity = Math.min(stock.units, remaining)
      plan.push({ stock, quantity })
      remaining -= quantity
    }
    if (remaining > 0) fail('本院区匹配的可用血液库存不足（仅 Mock 库存核对，不作医学判断）', 409)
    // 足量后才修改工作副本；整体提交与失败回滚仍由 engine 负责。
    record.allocations = plan.map(({ stock, quantity }) => {
      stock.units -= quantity
      event(stock, `仅 Mock：申请 ${record.id} 分配批次 ${stock.batchNumber}，扣减 ${quantity}${stock.unit}；不作医学判断`)
      return { bloodStockId: stock.id, batchNumber: stock.batchNumber, quantity, unit: stock.unit, expiry: stock.expiry }
    })
    if (plan.length === 1) record.bloodStockId = plan[0].stock.id
    else delete record.bloodStockId
  }
  if (resource === 'pathwayEnrollments' && ['create', 'enroll'].includes(action)) {
    const pathway = db.pathways.find((item) => inOrganization(item) && item.id === record.pathwayId)
    if (!pathway || pathway.status !== '已启用') fail('本院区路径不存在或未启用', 409)
    record.pathwayName = pathway.name
  }
}
