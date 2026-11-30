<template>
  <div class="app-empty">
    <svg class="app-empty__icon" viewBox="0 0 64 64" fill="none" aria-hidden="true">
      <rect x="10" y="14" width="44" height="36" rx="6" stroke="#d4d7de" stroke-width="2.5" />
      <path d="M10 26h44" stroke="#d4d7de" stroke-width="2.5" />
      <circle cx="18" cy="20" r="1.8" fill="#d4d7de" />
      <circle cx="25" cy="20" r="1.8" fill="#d4d7de" />
      <path d="M24 40h16" stroke="#e3e6ec" stroke-width="2.5" stroke-linecap="round" />
    </svg>
    <p class="app-empty__text">{{ text }}</p>
  </div>
</template>

<script setup>
defineProps({
  text: { type: String, default: '暂无数据' },
})
</script>

<style scoped>
.app-empty {
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 10px;
  padding: 28px 0;
}

.app-empty__icon {
  width: 56px;
  height: 56px;
}

.app-empty__text {
  font-size: 13px;
  color: var(--text-secondary);
}
</style>
