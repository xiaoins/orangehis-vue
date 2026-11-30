<template>
  <div class="brand-logo" :class="{ 'brand-logo--collapsed': collapsed }">
    <img class="brand-logo__img" src="/images/logo.png" alt="Orange 医疗系统标识" />
    <transition name="fade">
      <div v-if="!collapsed" class="brand-logo__text">
        <span class="brand-logo__name">orange</span>
        <span class="brand-logo__sub">医疗系统</span>
      </div>
    </transition>
  </div>
</template>

<script setup>
defineProps({
  collapsed: { type: Boolean, default: false },
})
</script>

<style scoped>
.brand-logo {
  display: flex;
  align-items: center;
  gap: 10px;
  padding: 18px 16px 14px;
  overflow: hidden;
}

.brand-logo--collapsed {
  justify-content: center;
  padding: 18px 0 14px;
}

.brand-logo__img {
  width: 42px;
  height: 42px;
  border-radius: 50%;
  flex-shrink: 0;
}

.brand-logo__text {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
  white-space: nowrap;
}

.brand-logo__name {
  font-size: 20px;
  font-weight: 700;
  color: var(--orange-primary);
  letter-spacing: 0.5px;
}

.brand-logo__sub {
  font-size: 13px;
  color: var(--text-primary);
  font-weight: 500;
}

.fade-enter-active,
.fade-leave-active {
  transition: opacity 0.2s;
}

.fade-enter-from,
.fade-leave-to {
  opacity: 0;
}
</style>
