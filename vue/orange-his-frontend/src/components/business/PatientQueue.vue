<template>
  <aside class="patient-queue app-card">
    <header><h2>{{ inpatient ? '在院患者' : '门诊患者' }}</h2><el-tag size="small" type="info">{{ state.total }}</el-tag></header>
    <el-input v-model="state.keyword" clearable placeholder="姓名 / 单据编号" aria-label="工作站患者检索" @keyup.enter="state.search" @clear="state.search"><template #append><el-button :icon="Search" @click="state.search" /></template></el-input>
    <el-button class="patient-queue__all" text type="primary" @click="$emit('select', null)">查看全部患者</el-button>
    <AppError v-if="state.errorMessage" :message="state.errorMessage" @retry="state.load" />
    <div v-else v-loading="state.loading" class="patient-queue__list">
      <button v-for="row in state.rows" :key="row.id" type="button" class="patient-queue__item" :class="{ 'is-selected': selectedId === row.patientId }" @click="$emit('select', row)">
        <span class="patient-queue__avatar">{{ row.patientName?.slice(0, 1) }}</span>
        <span class="patient-queue__info"><strong>{{ row.patientName }}</strong><small>{{ row.department }} · {{ row.bedId || row.period }}</small><small>{{ row.id }}</small></span>
        <i :class="statusTone(row.status)" :title="row.status" />
      </button>
      <AppEmpty v-if="!state.loading && !state.rows.length" text="暂无患者" />
    </div>
    <el-pagination v-model:current-page="state.page" :page-size="10" :total="state.total" layout="prev, next" small @current-change="state.load" />
    <p class="patient-queue__hint">选择患者后，右侧记录与新增表单自动关联该患者。</p>
  </aside>
</template>
<script setup>
import { reactive } from 'vue'
import { Search } from '@element-plus/icons-vue'
import { useBusinessRecords } from '@/composables/useBusinessRecords'
import { statusTone } from '@/business'
import AppEmpty from '@/components/common/AppEmpty.vue'
import AppError from '@/components/common/AppError.vue'
const props = defineProps({ inpatient: Boolean, selectedId: { type: String, default: '' } })
defineEmits(['select'])
const state = reactive(useBusinessRecords(() => props.inpatient ? 'admissions' : 'registrations', () => '', () => props.inpatient ? '在院' : ''))
defineExpose({ reload: state.load })
</script>
<style scoped>
.patient-queue { align-self: start; padding: 16px 12px; min-width: 0; }.patient-queue header { display: flex; align-items: center; justify-content: space-between; margin: 2px 3px 16px; }.patient-queue h2 { font-size: 15px; }.patient-queue__all { margin-top: 8px; }.patient-queue__list { min-height: 100px; max-height: 630px; overflow-y: auto; }
.patient-queue__item { width: 100%; display: flex; align-items: center; text-align: left; gap: 10px; border: 1px solid transparent; background: transparent; border-radius: 10px; padding: 13px 8px; cursor: pointer; }.patient-queue__item:hover,.patient-queue__item.is-selected { background: var(--orange-primary-light); border-color: var(--el-color-primary-light-7); }.patient-queue__avatar { background: var(--page-background); color: var(--orange-primary); width: 34px; height: 34px; display: grid; place-items: center; border-radius: 10px; }.patient-queue__info { display: flex; flex-direction: column; gap: 5px; flex: 1; }.patient-queue__info strong { font-size: 14px; }.patient-queue__info small { color: var(--text-secondary); font-size: 11px; }.patient-queue__item i { width: 6px; height: 6px; border-radius: 50%; background: var(--warning-color); }.patient-queue__item i.success { background: var(--success-color); }.patient-queue__item i.danger { background: var(--danger-color); }.patient-queue__hint { font-size: 11px; color: var(--text-secondary); line-height: 1.7; padding-top: 12px; }
</style>
