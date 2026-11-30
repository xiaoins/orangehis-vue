<template>
  <div class="splash-view" @click="skip">
    <video
      ref="videoRef"
      class="splash-view__video"
      src="/videos/logo-animation.mp4"
      muted
      playsinline
      autoplay
      @ended="goNext"
      @error="goNext"
    />
    <button type="button" class="splash-view__skip" aria-label="跳过动画" @click.stop="skip">
      跳过
    </button>
  </div>
</template>

<script setup>
import { onBeforeUnmount, onMounted, ref } from 'vue'
import { useRouter } from 'vue-router'

import { useUserStore } from '@/stores/user'

const router = useRouter()
const userStore = useUserStore()
const videoRef = ref(null)
let finished = false
let safetyTimer = null

function goNext() {
  if (finished) return
  finished = true
  window.clearTimeout(safetyTimer)
  router.replace({ name: userStore.isAuthenticated ? 'dashboard' : 'login' })
}

function skip() {
  videoRef.value?.pause()
  goNext()
}

onMounted(() => {
  // 兜底：视频异常或事件未触发时也能离开开屏页
  safetyTimer = window.setTimeout(goNext, 12000)
})

onBeforeUnmount(() => {
  window.clearTimeout(safetyTimer)
})
</script>

<style scoped>
.splash-view {
  position: fixed;
  inset: 0;
  overflow: hidden;
  background: #fff8f1;
}

.splash-view__video {
  position: absolute;
  inset: 0;
  width: 100%;
  height: 100%;
  object-fit: cover;
}

.splash-view__skip {
  position: absolute;
  z-index: 1;
  top: 24px;
  right: 28px;
  border: 1px solid var(--border-color);
  background: rgba(255, 255, 255, 0.8);
  color: var(--text-secondary);
  font-size: 13px;
  padding: 6px 16px;
  border-radius: 999px;
  cursor: pointer;
}

.splash-view__skip:hover {
  color: var(--orange-primary);
  border-color: var(--el-color-primary-light-5);
}
</style>
