<template>
  <div class="context-switcher">
    <span class="context-switcher__label">科室：</span>
    <el-select
      :model-value="organizationStore.currentDeptId"
      class="context-switcher__select"
      aria-label="切换工作科室"
      @change="organizationStore.setDepartment"
    >
      <el-option
        v-for="dept in organizationStore.departments"
        :key="dept.id"
        :label="dept.name"
        :value="dept.id"
      />
    </el-select>
  </div>
</template>

<script setup>
import { useOrganizationStore } from '@/stores/organization'

const organizationStore = useOrganizationStore()
</script>

<style scoped>
.context-switcher {
  display: flex;
  align-items: center;
  white-space: nowrap;
}

.context-switcher__label {
  font-size: 13px;
  color: var(--text-secondary);
}

.context-switcher__select {
  width: 110px;
}

.context-switcher__select :deep(.el-select__wrapper) {
  box-shadow: none;
  background: transparent;
  min-height: 32px;
  padding: 0 8px;
}

.context-switcher__select :deep(.el-select__wrapper.is-hovering) {
  box-shadow: 0 0 0 1px var(--el-color-primary-light-7);
}
</style>
