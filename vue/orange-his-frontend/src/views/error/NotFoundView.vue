<template>
  <div class="not-found-view">
    <p class="not-found-view__code">404</p>
    <p class="not-found-view__text">页面不存在或已被移除</p>
    <el-button type="primary" round @click="$router.replace({ name: 'dashboard' })">
      返回工作台
    </el-button>
  </div>
</template>

<style scoped>
.not-found-view {
  height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
}

.not-found-view__code {
  font-size: 56px;
  font-weight: 700;
  color: var(--orange-primary);
}

.not-found-view__text {
  color: var(--text-secondary);
}
</style>
