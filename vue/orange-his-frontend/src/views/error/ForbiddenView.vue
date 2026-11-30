<template>
  <div class="forbidden-view">
    <p class="forbidden-view__code">403</p>
    <p class="forbidden-view__text">没有权限访问该页面</p>
    <el-button type="primary" round @click="$router.replace({ name: 'dashboard' })">
      返回工作台
    </el-button>
  </div>
</template>

<style scoped>
.forbidden-view {
  height: 100vh;
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  gap: 14px;
}

.forbidden-view__code {
  font-size: 56px;
  font-weight: 700;
  color: var(--orange-primary);
}

.forbidden-view__text {
  color: var(--text-secondary);
}
</style>
