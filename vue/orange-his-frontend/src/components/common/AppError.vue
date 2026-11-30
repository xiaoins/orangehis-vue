<template>
  <div class="app-error" role="alert">
    <svg class="app-error__icon" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <circle cx="32" cy="32" r="24" stroke="#f0b8ba" stroke-width="2.5" />
      <path d="M32 20v14" stroke="#e5484d" stroke-width="3" stroke-linecap="round" />
      <circle cx="32" cy="42" r="2.2" fill="#e5484d" />
    </svg>
    <p class="app-error__text">{{ message }}</p>
    <el-button size="small" round @click="$emit('retry')">重新加载</el-button>
  </div>
</template>

<script setup>
defineProps({
  message: { type: String, default: '加载失败' },
})

defineEmits(['retry'])
</script>

<style scoped>
.app-error {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 28px 0;
}

.app-error__icon {
  width: 52px;
  height: 52px;
}

.app-error__text {
  font-size: 13px;
  color: var(--text-secondary);
}
</style>
