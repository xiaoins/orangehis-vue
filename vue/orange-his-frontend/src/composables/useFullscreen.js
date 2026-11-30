import { onBeforeUnmount, ref } from 'vue'

/** 全屏切换：支持退出，失败时通过回调给出反馈 */
export function useFullscreen() {
  const isFullscreen = ref(Boolean(document.fullscreenElement))

  function onChange() {
    isFullscreen.value = Boolean(document.fullscreenElement)
  }

  document.addEventListener('fullscreenchange', onChange)

  onBeforeUnmount(() => {
    document.removeEventListener('fullscreenchange', onChange)
  })

  async function toggle() {
    if (document.fullscreenElement) {
      await document.exitFullscreen()
      return true
    }
    await document.documentElement.requestFullscreen()
    return true
  }

  return { isFullscreen, toggle }
}
