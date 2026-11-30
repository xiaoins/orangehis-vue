<template>
  <div class="app-loading" role="status" aria-label="数据加载中">
    <div v-for="i in rows" :key="i" class="app-loading__bar" :style="{ width: barWidth(i) }" />
  </div>
</template>

<script setup>
defineProps({
  rows: { type: Number, default: 4 },
})

const widths = ['92%', '76%', '84%', '60%', '70%', '48%']

function barWidth(index) {
  return widths[(index - 1) % widths.length]
}
</script>

<style scoped>
.app-loading {
  display: flex;
  flex-direction: column;
  gap: 14px;
  padding: 12px 0;
}

.app-loading__bar {
  height: 14px;
  border-radius: 7px;
  background: linear-gradient(90deg, #f2f4f7 25%, #fafbfc 50%, #f2f4f7 75%);
  background-size: 200% 100%;
  animation: shimmer 1.4s infinite;
}

@keyframes shimmer {
  0% {
    background-position: 200% 0;
  }
  100% {
    background-position: -200% 0;
  }
}
</style>
