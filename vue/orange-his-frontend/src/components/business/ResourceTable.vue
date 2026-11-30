<template>
  <el-table v-loading="loading" :data="rows" row-key="id" stripe class="resource-table" @row-dblclick="$emit('detail', $event)">
    <el-table-column v-for="column in columns" :key="column.key" :prop="column.key" :label="column.label" :min-width="column.key === 'id' ? 165 : column.type === 'textarea' ? 210 : 115" show-overflow-tooltip>
      <template #default="{ row }">
        <el-tag v-if="column.key === 'status'" :type="statusTone(row.status)" round>{{ row.status }}</el-tag>
        <el-progress v-else-if="column.key === 'progress'" :percentage="Number(row.progress)" :stroke-width="6" />
        <span v-else>{{ display(row[column.key], column) }}</span>
      </template>
    </el-table-column>
    <el-table-column label="操作" fixed="right" :width="220">
      <template #default="{ row }">
        <el-button link type="primary" @click="$emit('detail', row)">详情</el-button>
        <el-button v-if="canEdit(row)" link type="primary" @click="$emit('edit', row)">编辑</el-button>
        <el-button v-for="action in actions(row).slice(0, 2)" :key="action.id" link :type="/cancel|stop|reject|void|refund/.test(action.id) ? 'danger' : 'primary'" :disabled="saving" @click="$emit('action', row, action)">{{ action.label }}</el-button>
        <el-dropdown v-if="actions(row).length > 2" trigger="click" @command="$emit('action', row, $event)"><el-button link type="primary">更多</el-button><template #dropdown><el-dropdown-menu><el-dropdown-item v-for="action in actions(row).slice(2)" :key="action.id" :command="action">{{ action.label }}</el-dropdown-item></el-dropdown-menu></template></el-dropdown>
      </template>
    </el-table-column>
    <template #empty><AppEmpty text="暂无符合条件的记录，请调整筛选或新增演示数据" /></template>
  </el-table>
</template>
<script setup>
import AppEmpty from '@/components/common/AppEmpty.vue'
import { statusTone } from '@/business'
defineProps({ rows: { type: Array, required: true }, columns: { type: Array, required: true }, loading: Boolean, saving: Boolean, canEdit: { type: Function, required: true }, actions: { type: Function, required: true }, display: { type: Function, required: true } })
defineEmits(['detail', 'edit', 'action'])
</script>
<style scoped>
.resource-table { --el-table-header-bg-color: var(--page-background); --el-table-header-text-color: var(--text-secondary); --el-table-row-hover-bg-color: var(--orange-primary-light); font-size: 13px; }
.resource-table :deep(.el-table__cell) { padding: 13px 0; }
</style>
