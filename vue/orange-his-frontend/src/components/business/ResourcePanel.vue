<template>
  <div class="resource-panel">
    <StatStrip :items="view.stats" :loading="state.loading && !state.loaded" />
    <section class="app-card">
      <header class="resource-panel__header"><div><h2>{{ view.schema.title }}</h2><p>{{ view.schema.description }}</p></div><el-button v-if="view.canCreate" type="primary" @click="editor.openCreate">{{ view.schema.createLabel }}</el-button></header>
      <ResourceFilters :state="state" :statuses="view.schema.statuses" @keyword="state.keyword = $event" @status="state.status = $event" @export="view.exportPage" />
      <AppError v-if="state.errorMessage" :message="state.errorMessage" @retry="state.load" />
      <template v-else>
        <DomainCards v-if="!state.loading" :resource="resource" :records="state.rows" @open="editor.openDetail" />
        <ResourceTable :rows="state.rows" :columns="view.columns" :loading="state.loading" :saving="editor.saving" :can-edit="view.canEdit" :actions="view.actions" :display="view.display" @detail="editor.openDetail" @edit="editor.openEdit" @action="editor.openAction" />
        <footer><span>共 {{ state.total }} 条 · {{ state.updatedTime }} 更新</span><el-pagination v-model:current-page="state.page" v-model:page-size="state.pageSize" :page-sizes="[10,20,50]" :total="state.total" layout="prev, pager, next, sizes" background @current-change="state.load" @size-change="state.search" /></footer>
      </template>
    </section>
    <RecordEditor v-model="editor.editorOpen" :title="editor.editorTitle" :fields="editor.editorFields" :value="editor.editorValue" :saving="editor.saving" :error-message="editor.saveError" @submit="editor.save" />
    <RecordDetail v-model="editor.detailOpen" :title="view.schema.title + '详情'" :fields="view.detailFields" :value="editor.detail" />
  </div>
</template>
<script setup>
import { reactive, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { useBusinessRecords } from '@/composables/useBusinessRecords'
import { useBusinessEditor } from '@/composables/useBusinessEditor'
import { useBusinessPresentation } from '@/composables/useBusinessPresentation'
import AppError from '@/components/common/AppError.vue'
import RecordEditor from './RecordEditor.vue'
import RecordDetail from './RecordDetail.vue'
import ResourceFilters from './ResourceFilters.vue'
import ResourceTable from './ResourceTable.vue'
import DomainCards from './DomainCards.vue'
import StatStrip from './StatStrip.vue'
const props = defineProps({ resource: { type: String, required: true }, patientId: { type: String, default: '' }, patientName: { type: String, default: '' } })
const emit = defineEmits(['changed'])
const route = useRoute(), router = useRouter()
const state = reactive(useBusinessRecords(() => props.resource, () => props.patientId))
const presentation = useBusinessPresentation(props, state)
const view = reactive(presentation)
const editor = reactive(useBusinessEditor(props, presentation.schema, async () => { emit('changed'); await state.load() }))
watch(() => route.query.action, (action) => { if (action === 'create' && view.canCreate) { editor.openCreate(); const query = { ...route.query }; delete query.action; router.replace({ query }) } }, { immediate: true })
watch(() => route.query.keyword, (value) => { state.keyword = String(value || ''); state.search() }, { immediate: true })
defineExpose({ reload: state.load })
</script>
<style scoped>
.resource-panel { display: flex; flex-direction: column; gap: 18px; min-width: 0; }.resource-panel > section { overflow: hidden; }
.resource-panel__header { display: flex; justify-content: space-between; align-items: center; gap: 16px; padding: 22px; }.resource-panel__header h2 { font-size: 17px; }.resource-panel__header p { color: var(--text-secondary); font-size: 12px; line-height: 1.8; margin-top: 6px; max-width: 720px; }
footer { display: flex; justify-content: space-between; align-items: center; gap: 14px; padding: 18px 22px; flex-wrap: wrap; }footer > span { font-size: 12px; color: var(--text-secondary); }
@media (max-width: 768px) { .resource-panel__header { flex-direction: column; align-items: flex-start; padding: 16px; }footer { padding: 14px; }footer :deep(.el-pagination__sizes) { display: none; } }
</style>
