<template>
  <el-dropdown trigger="click" placement="bottom-end" @command="onCommand">
    <div class="user-menu">
      <span class="user-menu__avatar" aria-hidden="true">{{ avatarText }}</span>
      <div class="user-menu__meta">
        <span class="user-menu__name">{{ userStore.displayName || '未登录' }}</span>
        <span class="user-menu__role">{{ userStore.roleName }}</span>
      </div>
    </div>

    <template #dropdown>
      <el-dropdown-menu>
        <el-dropdown-item command="profile">
          <el-icon><User /></el-icon>个人信息
        </el-dropdown-item>
        <el-dropdown-item command="password">
          <el-icon><Lock /></el-icon>修改密码
        </el-dropdown-item>
        <el-dropdown-item divided command="logout">
          <el-icon><SwitchButton /></el-icon>退出登录
        </el-dropdown-item>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
</template>

<script setup>
import { computed } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage, ElMessageBox } from 'element-plus'
import { Lock, SwitchButton, User } from '@element-plus/icons-vue'

import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()

const avatarText = computed(() => userStore.displayName.slice(0, 1) || '?')

async function onCommand(command) {
  if (command === 'logout') {
    try {
      await ElMessageBox.confirm('确定要退出登录吗？', '退出登录', {
        confirmButtonText: '退出',
        cancelButtonText: '取消',
        type: 'warning',
      })
    } catch {
      return
    }
    await userStore.logout()
    router.replace({ name: 'login' })
    return
  }
  // 个人信息/密码管理依赖后端能力，暂未开放
  ElMessage.info('该功能依赖后端能力，暂未开放')
}
</script>

<style scoped>
.user-menu {
  display: flex;
  align-items: center;
  gap: 8px;
  cursor: pointer;
  padding: 4px 6px;
  border-radius: 10px;
}

.user-menu:hover {
  background: var(--page-background);
}

.user-menu__avatar {
  width: 38px;
  height: 38px;
  border-radius: 50%;
  background: var(--orange-gradient);
  color: #fff;
  font-size: 16px;
  display: flex;
  align-items: center;
  justify-content: center;
  flex-shrink: 0;
}

.user-menu__meta {
  display: flex;
  flex-direction: column;
  line-height: 1.25;
}

.user-menu__name {
  font-size: 13.5px;
  font-weight: 500;
  color: var(--text-primary);
}

.user-menu__role {
  font-size: 12px;
  color: var(--text-secondary);
}

@media (max-width: 768px) {
  .user-menu__meta {
    display: none;
  }
}
</style>
