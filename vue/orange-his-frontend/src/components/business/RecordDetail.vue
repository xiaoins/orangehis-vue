<script setup>
import { computed } from 'vue'
import { Clock, Document } from '@element-plus/icons-vue'
import { PERMISSION_LABELS } from '@/constants/permissions'

const props = defineProps({
  modelValue: Boolean,
  title: { type: String, default: '记录详情' },
  fields: { type: Array, default: () => [] },
  value: { type: Object, default: () => ({}) },
})
const emit = defineEmits(['update:modelValue'])
const record = computed(() => props.value || {})
const history = computed(() => Array.isArray(record.value.history) ? record.value.history : [])
const recordNumber = computed(() => record.value.recordNo ?? record.value.code ?? record.value.id ?? '未提供编号')
const status = computed(() => record.value.status || '未提供状态')
const statusTone = computed(() => {
  if (/取消|作废|失败|停用|异常|驳回/.test(status.value)) return 'danger'
  if (/待|处理中|进行中|草稿/.test(status.value)) return 'warning'
  if (/完成|通过|正常|启用|已/.test(status.value)) return 'success'
  return 'info'
})
function permissionLabels(value) {
  if (!Array.isArray(value) || !value.length) return '未配置权限'
  return value.map((code) => PERMISSION_LABELS[code] || `未识别权限（${code}）`).join('、')
}
function fieldValue(field) {
  const value = record.value[field.key]
  if (field.key === 'patientId' || field.type === 'patient') {
    return record.value.patientName || (value == null || value === '' ? '未关联患者' : '患者姓名未提供')
  }
  if (field.key === 'permissionCodes' || field.type === 'permissions') return permissionLabels(value)
  if (value == null || value === '') return '未填写'
  if (field.type === 'number' || typeof value === 'number') {
    const number = Number(value)
    if (!Number.isFinite(number)) return '数值无效'
    const money = /金额|费用|单价|总价|余额|收入|支出/.test(field.label)
    const precision = Number.isInteger(field.precision)
      ? Math.min(20, Math.max(0, field.precision)) : money ? 2 : undefined
    return number.toLocaleString('zh-CN', {
      minimumFractionDigits: precision ?? 0,
      maximumFractionDigits: precision ?? 20,
    })
  }
  if (typeof value === 'boolean') return value ? '是' : '否'
  if (Array.isArray(value)) return value.length ? value.join('、') : '无'
  return typeof value === 'object' ? JSON.stringify(value, null, 2) : String(value)
}
</script>

<template>
  <el-drawer
:model-value="modelValue" :title="title" size="min(620px,100vw)" destroy-on-close
    @update:model-value="emit('update:modelValue', $event)">
    <div class="record-detail">
      <el-alert
title="演示数据，仅用于功能体验，不作为真实诊疗或结算依据。"
        type="warning" :closable="false" show-icon class="demo-notice" />
      <section class="record-summary" aria-label="记录概况">
        <div class="record-number">
          <span class="summary-label"><el-icon aria-hidden="true"><Document /></el-icon>记录编号</span>
          <strong>{{ recordNumber }}</strong>
        </div>
        <div class="record-status">
          <span class="summary-label">当前状态</span>
          <el-tag :type="statusTone" effect="light">{{ status }}</el-tag>
        </div>
      </section>

      <section aria-label="字段详情">
        <h3 class="section-title">记录信息</h3>
        <el-descriptions v-if="fields.length" :column="1" border class="record-fields">
          <el-descriptions-item v-for="field in fields" :key="field.key" :label="field.label">
            <span class="field-value">{{ fieldValue(field) }}</span>
          </el-descriptions-item>
        </el-descriptions>
        <el-empty v-else description="该记录没有额外字段信息" :image-size="72" />
      </section>

      <section class="history-section" aria-label="操作历史">
        <h3 class="section-title"><el-icon aria-hidden="true"><Clock /></el-icon>操作历史</h3>
        <el-timeline v-if="history.length">
          <el-timeline-item
v-for="(entry, index) in history" :key="`${entry.time}-${index}`"
            :timestamp="entry.time || '时间未提供'" placement="top" color="var(--orange-primary)">
            <div class="history-entry">
              <p class="history-action">{{ entry.action || '操作内容未提供' }}</p>
              <p class="history-operator">操作人：{{ entry.operator || '未记录' }}</p>
            </div>
          </el-timeline-item>
        </el-timeline>
        <p v-else class="history-empty">暂无操作历史。</p>
      </section>
    </div>
    <template #footer>
      <el-button @click="emit('update:modelValue', false)">关闭详情</el-button>
    </template>
  </el-drawer>
</template>

<style scoped>
.record-detail {
  min-width: 0;
  color: var(--text-regular);
  container-type: inline-size;
}
.demo-notice { margin-bottom: 20px; }
.record-summary {
  display: flex;
  align-items: flex-start;
  justify-content: space-between;
  flex-wrap: wrap;
  gap: 18px;
  padding: 18px;
  border: 1px solid var(--border-color);
  border-left: 3px solid var(--orange-primary);
  border-radius: var(--card-radius);
  background: var(--card-background);
  box-shadow: var(--card-shadow);
}
.record-number { flex: 1; min-width: 0; }
.record-number strong { font-size: 17px; color: var(--text-primary); overflow-wrap: anywhere; }
.summary-label {
  display: flex;
  align-items: center;
  gap: 6px;
  margin-bottom: 8px;
  font-size: 12px;
  color: var(--text-secondary);
}
.record-status { max-width: 100%; }
.record-status :deep(.el-tag) { height: auto; min-height: 24px; white-space: normal; overflow-wrap: anywhere; }
.section-title {
  display: flex;
  align-items: center;
  gap: 8px;
  margin: 24px 0 14px;
  font-size: 15px;
  font-weight: 600;
  color: var(--text-primary);
}
.record-fields :deep(.el-descriptions__table) { table-layout: fixed; }
.record-fields :deep(.el-descriptions__label) { width: 128px; color: var(--text-secondary); }
.record-fields :deep(.el-descriptions__cell) { vertical-align: top; overflow-wrap: anywhere; }
.field-value { white-space: pre-wrap; overflow-wrap: anywhere; line-height: 1.8; }
.history-section :deep(.el-timeline) { padding-left: 4px; }
.history-section :deep(.el-timeline-item__timestamp) { line-height: 1.6; overflow-wrap: anywhere; }
.history-entry {
  padding: 12px 14px;
  border: 1px solid var(--border-color);
  border-radius: var(--el-border-radius-base);
  background: var(--page-background);
}
.history-action, .history-operator { margin: 0; white-space: pre-wrap; overflow-wrap: anywhere; line-height: 1.7; }
.history-action { color: var(--text-primary); }
.history-operator { margin-top: 4px; font-size: 12px; color: var(--text-secondary); }
.history-empty { color: var(--text-secondary); font-size: 13px; }
@container (max-width: 380px) {
  .record-fields :deep(.el-descriptions__label) { width: 90px; }
  .record-summary { padding: 14px; }
}
</style>
