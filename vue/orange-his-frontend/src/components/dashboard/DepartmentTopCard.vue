<template>
  <section class="app-card">
    <header class="app-card__header">
      <h2 class="app-card__title">科室门诊人数TOP5</h2>
      <button type="button" class="app-card__more" @click="onMore">
        更多 <el-icon :size="12"><ArrowRight /></el-icon>
      </button>
    </header>

    <div class="app-card__body">
      <AppLoading v-if="status === 'loading'" />
      <AppError v-else-if="status === 'error'" :message="errorMessage" @retry="$emit('retry')" />
      <AppEmpty v-else-if="status === 'empty'" text="暂无科室统计数据" />
      <ul v-else class="dept-top">
        <li v-for="item in items" :key="item.rank" class="dept-top__row">
          <span class="dept-top__rank" :class="{ 'is-top': item.rank <= 3 }">{{ item.rank }}</span>
          <div class="dept-top__main">
            <div class="dept-top__line">
              <span class="dept-top__name">{{ item.departmentName }}</span>
              <span class="dept-top__count">{{ item.count }}人</span>
            </div>
            <div class="dept-top__track">
              <div
                class="dept-top__bar"
                :style="{ width: `${(item.count / maxCount) * 100}%` }"
              />
            </div>
          </div>
        </li>
      </ul>
    </div>
  </section>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowRight } from '@element-plus/icons-vue'

import AppLoading from '@/components/common/AppLoading.vue'
import AppError from '@/components/common/AppError.vue'
import AppEmpty from '@/components/common/AppEmpty.vue'

const props = defineProps({
  status: { type: String, default: 'loading' },
  data: { type: Object, default: null },
  errorMessage: { type: String, default: '' },
})

defineEmits(['retry'])
const router = useRouter()

const items = computed(() => props.data?.items || [])
const maxCount = computed(() => Math.max(...items.value.map((item) => item.count), 1))

function onMore() {
  router.push({ name: 'data-statistics' })
}
</script>

<style scoped>
.dept-top {
  display: flex;
  flex-direction: column;
  gap: 20px;
  padding-top: 4px;
}

.dept-top__row {
  display: flex;
  align-items: center;
  gap: 12px;
}

.dept-top__rank {
  width: 22px;
  text-align: center;
  font-size: 14px;
  font-weight: 600;
  color: var(--text-secondary);
}

.dept-top__rank.is-top {
  color: var(--orange-primary);
}

.dept-top__main {
  flex: 1;
  min-width: 0;
}

.dept-top__line {
  display: flex;
  justify-content: space-between;
  font-size: 13px;
  margin-bottom: 6px;
}

.dept-top__name {
  color: var(--text-primary);
}

.dept-top__count {
  color: var(--text-secondary);
  font-variant-numeric: tabular-nums;
}

.dept-top__track {
  height: 6px;
  border-radius: 3px;
  background: #f4f5f7;
  overflow: hidden;
}

.dept-top__bar {
  height: 100%;
  border-radius: 3px;
  background: var(--orange-gradient);
}
</style>
