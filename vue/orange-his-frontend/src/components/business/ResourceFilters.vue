<template>
  <form class="resource-filters" @submit.prevent="state.search">
    <el-input :model-value="state.keyword" :prefix-icon="Search" clearable maxlength="80" placeholder="搜索姓名、编号或业务信息" aria-label="搜索业务记录" @update:model-value="$emit('keyword', $event)" @clear="state.search" />
    <el-select :model-value="state.status" clearable placeholder="全部状态" aria-label="业务状态" @update:model-value="$emit('status', $event)" @change="state.search"><el-option v-for="item in statuses" :key="item" :label="item" :value="item" /></el-select>
    <el-button native-type="submit" type="primary" plain>查询</el-button>
    <el-button @click="state.reset">重置</el-button>
    <el-button :icon="Refresh" :loading="state.loading" @click="state.load">刷新</el-button>
    <el-button :icon="Download" :disabled="!state.rows.length || state.loading" @click="$emit('export')">导出本页</el-button>
  </form>
</template>
<script setup>
import { Download, Refresh, Search } from '@element-plus/icons-vue'
defineProps({ state: { type: Object, required: true }, statuses: { type: Array, required: true } })
defineEmits(['export', 'keyword', 'status'])
</script>
<style scoped>
.resource-filters { display: flex; gap: 10px; flex-wrap: wrap; padding: 0 22px 20px; }.resource-filters .el-input { width: 270px; }.resource-filters .el-select { width: 145px; }.resource-filters .el-button { margin-left: 0; }
@media (max-width: 768px) { .resource-filters { padding: 0 16px 16px; }.resource-filters .el-input { width: 100%; } }
</style>
