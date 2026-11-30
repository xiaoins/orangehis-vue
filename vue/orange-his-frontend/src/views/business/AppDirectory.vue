<template>
  <div class="page-container app-directory">
    <section class="app-directory__intro app-card">
      <div>
        <div class="app-directory__breadcrumb">Orange HIS / 应用目录</div>
        <h2>更多应用</h2>
        <p>集中进入已开通的 22 个业务模块；入口仍按当前账号权限过滤。</p>
      </div>
      <el-tag type="warning" effect="plain" round>Mock 演示环境</el-tag>
    </section>

    <section v-for="group in groups" :key="group.id" class="app-directory__group">
      <h3>{{ group.title }}</h3>
      <div class="app-directory__grid">
        <button
          v-for="item in group.items"
          :key="item.id"
          type="button"
          class="app-directory__card"
          @click="router.push({ name: item.routeName })"
        >
          <span class="app-directory__icon"><el-icon :size="22"><component :is="item.icon" /></el-icon></span>
          <span class="app-directory__content">
            <strong>{{ item.title }}</strong>
            <small>{{ businessModules.find((module) => module.id === item.id)?.description || '业务模块' }}</small>
          </span>
          <el-icon class="app-directory__arrow" aria-hidden="true"><ArrowRight /></el-icon>
        </button>
      </div>
    </section>
  </div>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { ArrowRight } from '@element-plus/icons-vue'
import { businessModules } from '@/business'
import { usePermissionStore } from '@/stores/permission'

const router = useRouter()
const permissionStore = usePermissionStore()
const groups = computed(() => permissionStore.visibleMenus)
</script>

<style scoped>
.app-directory__intro { display: flex; align-items: center; justify-content: space-between; gap: 16px; padding: 24px; margin-bottom: 24px; }
.app-directory__breadcrumb { margin-bottom: 8px; color: var(--text-secondary); font-size: 12px; }
.app-directory__intro h2 { margin: 0; color: var(--text-primary); font-size: 22px; }
.app-directory__intro p { margin: 10px 0 0; color: var(--text-secondary); font-size: 13px; }
.app-directory__group { margin-bottom: 24px; }
.app-directory__group h3 { margin: 0 0 12px; color: var(--text-primary); font-size: 15px; }
.app-directory__grid { display: grid; grid-template-columns: repeat(auto-fit, minmax(min(260px, 100%), 1fr)); gap: 12px; }
.app-directory__card { display: flex; align-items: center; gap: 12px; min-width: 0; min-height: 86px; padding: 16px; border: 1px solid var(--border-color); border-radius: var(--card-radius); background: var(--card-background); box-shadow: var(--card-shadow); color: var(--text-regular); font: inherit; text-align: left; cursor: pointer; transition: border-color 0.2s, box-shadow 0.2s, transform 0.2s; }
.app-directory__card:hover { border-color: var(--orange-primary); box-shadow: var(--card-shadow-hover); transform: translateY(-1px); }
.app-directory__card:focus-visible { outline: 2px solid var(--orange-primary); outline-offset: 3px; }
.app-directory__icon { flex: 0 0 auto; display: grid; place-items: center; width: 44px; height: 44px; border-radius: 12px; background: var(--orange-primary-light); color: var(--orange-primary); }
.app-directory__content { flex: 1; min-width: 0; display: grid; gap: 6px; }
.app-directory__content strong { color: var(--text-primary); font-size: 14px; }
.app-directory__content small { display: -webkit-box; overflow: hidden; color: var(--text-secondary); font-size: 12px; line-height: 1.5; -webkit-box-orient: vertical; -webkit-line-clamp: 2; }
.app-directory__arrow { flex: 0 0 auto; color: var(--text-placeholder); }
@media (max-width: 640px) { .app-directory__intro { align-items: flex-start; flex-direction: column; } }
</style>
