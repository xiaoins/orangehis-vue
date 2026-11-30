<template>
  <div class="login-view">
    <div class="login-view__panel">
      <section class="login-view__intro">
        <div class="login-view__brand">
          <img src="/images/logo.png" alt="Orange 医疗系统标识" class="login-view__logo" />
          <div class="login-view__brand-text">
            <span class="login-view__brand-name">orange</span>
            <span class="login-view__brand-sub">医疗系统</span>
          </div>
        </div>

        <div class="login-view__slogan">
          <h1 class="login-view__slogan-line">智慧医疗 · 用心服务</h1>
          <h1 class="login-view__slogan-line">科技赋能 · 健康未来</h1>
          <p class="login-view__slogan-sub">一体化医院信息管理平台，助力医院高质量发展</p>
        </div>

        <img
          src="/images/login-illustration.png"
          alt=""
          class="login-view__illustration"
          aria-hidden="true"
        />
      </section>

      <section class="login-view__form-side">
        <form class="login-view__card" @submit.prevent="onSubmit">
          <h2 class="login-view__title">
            欢迎登录 <span class="login-view__title-brand">Orange</span> 医疗系统
          </h2>
          <p class="login-view__subtitle">请使用您的账号密码登录系统</p>

          <label class="login-view__field" :class="{ 'is-focus': focusField === 'username' }">
            <el-icon :size="16" class="login-view__field-icon"><User /></el-icon>
            <input
              v-model.trim="form.username"
              type="text"
              placeholder="请输入用户名"
              autocomplete="username"
              aria-label="用户名"
              @focus="focusField = 'username'"
              @blur="focusField = ''"
            />
          </label>

          <label class="login-view__field" :class="{ 'is-focus': focusField === 'password' }">
            <el-icon :size="16" class="login-view__field-icon"><Lock /></el-icon>
            <input
              v-model="form.password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="请输入密码"
              autocomplete="current-password"
              aria-label="密码"
              @focus="focusField = 'password'"
              @blur="focusField = ''"
            />
            <button
              type="button"
              class="login-view__eye"
              :aria-label="showPassword ? '隐藏密码' : '显示密码'"
              @click="showPassword = !showPassword"
            >
              <el-icon :size="16"><View v-if="showPassword" /><Hide v-else /></el-icon>
            </button>
          </label>

          <div class="login-view__captcha-row">
            <label
              class="login-view__field login-view__field--captcha"
              :class="{ 'is-focus': focusField === 'captcha' }"
            >
              <el-icon :size="16" class="login-view__field-icon"><Key /></el-icon>
              <input
                v-model.trim="form.captcha"
                type="text"
                placeholder="请输入验证码"
                maxlength="4"
                aria-label="验证码"
                @focus="focusField = 'captcha'"
                @blur="focusField = ''"
              />
            </label>
            <canvas
              ref="captchaRef"
              class="login-view__captcha-img"
              width="110"
              height="44"
              role="img"
              aria-label="验证码图片"
              @click="refreshCaptcha"
            />
            <button type="button" class="login-view__captcha-refresh" @click="refreshCaptcha">
              <el-icon :size="13"><RefreshRight /></el-icon> 换一张
            </button>
          </div>

          <div class="login-view__options">
            <el-checkbox v-model="form.remember">记住我</el-checkbox>
            <button type="button" class="login-view__link" @click="onForgotPassword">
              忘记密码？
            </button>
          </div>

          <el-button
            type="primary"
            native-type="submit"
            class="login-view__submit"
            :loading="submitting"
            size="large"
          >
            登 录
          </el-button>

          <p v-if="errorMessage" class="login-view__error" role="alert">{{ errorMessage }}</p>

          <el-divider class="login-view__divider">其他登录方式</el-divider>

          <div class="login-view__third-party">
            <button
              type="button"
              class="login-view__third-item"
              @click="onThirdParty('企业微信登录')"
            >
              <img src="/images/企业微信.svg" alt="" class="login-view__third-logo" />
              企业微信登录
            </button>
            <button type="button" class="login-view__third-item" @click="onThirdParty('扫码登录')">
              <img src="/images/扫码.svg" alt="" class="login-view__third-logo" />
              扫码登录
            </button>
          </div>
        </form>
      </section>
    </div>

    <footer class="login-view__footer">
      <p>Copyright © 2024 Orange Medical System. All Rights Reserved.</p>
      <p>橙子市人民医院 ｜ 推荐使用 Chrome 浏览器 1440*900 及以上分辨率</p>
    </footer>
  </div>
</template>

<script setup>
import { onMounted, reactive, ref } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { Hide, Key, Lock, RefreshRight, User, View } from '@element-plus/icons-vue'

import { useUserStore } from '@/stores/user'
import { useOrganizationStore } from '@/stores/organization'
import { normalizeError } from '@/utils/error'

const route = useRoute()
const router = useRouter()
const userStore = useUserStore()
const organizationStore = useOrganizationStore()

const form = reactive({ username: '', password: '', captcha: '', remember: false })
const focusField = ref('')
const showPassword = ref(false)
const submitting = ref(false)
const errorMessage = ref('')

const captchaRef = ref(null)
let captchaText = ''

const CAPTCHA_CHARS = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789'

function refreshCaptcha() {
  captchaText = Array.from(
    { length: 4 },
    () => CAPTCHA_CHARS[Math.floor(Math.random() * CAPTCHA_CHARS.length)],
  ).join('')

  const canvas = captchaRef.value
  if (!canvas) return
  const ctx = canvas.getContext('2d')
  ctx.clearRect(0, 0, canvas.width, canvas.height)
  ctx.fillStyle = '#f6f7f9'
  ctx.fillRect(0, 0, canvas.width, canvas.height)

  // 噪点与干扰线
  for (let i = 0; i < 24; i += 1) {
    ctx.fillStyle = `rgba(120, 126, 140, ${Math.random() * 0.35})`
    ctx.fillRect(Math.random() * canvas.width, Math.random() * canvas.height, 2, 2)
  }
  for (let i = 0; i < 3; i += 1) {
    ctx.strokeStyle = `rgba(255, 134, 24, ${0.15 + Math.random() * 0.2})`
    ctx.beginPath()
    ctx.moveTo(Math.random() * canvas.width, Math.random() * canvas.height)
    ctx.lineTo(Math.random() * canvas.width, Math.random() * canvas.height)
    ctx.stroke()
  }

  captchaText.split('').forEach((char, index) => {
    ctx.save()
    ctx.font = `600 ${20 + Math.random() * 4}px 'Courier New', monospace`
    ctx.fillStyle = ['#20242b', '#454950', '#6b7280', '#20242b'][index]
    ctx.translate(14 + index * 24, 26 + (Math.random() - 0.5) * 6)
    ctx.rotate((Math.random() - 0.5) * 0.5)
    ctx.fillText(char, 0, 0)
    ctx.restore()
  })

  // 仅 mock 开发环境输出验证码，便于演示与自动化测试；生产构建不含此逻辑
  if (import.meta.env.DEV && import.meta.env.VITE_USE_MOCK === 'true') {
    console.info(`[mock] 当前验证码：${captchaText}`)
  }
}

async function onSubmit() {
  errorMessage.value = ''

  if (!form.username) {
    errorMessage.value = '请输入用户名'
    return
  }
  if (!form.password) {
    errorMessage.value = '请输入密码'
    return
  }
  if (!form.captcha) {
    errorMessage.value = '请输入验证码'
    return
  }
  if (form.captcha.toUpperCase() !== captchaText) {
    errorMessage.value = '验证码不正确，请重新输入'
    form.captcha = ''
    refreshCaptcha()
    return
  }

  submitting.value = true
  try {
    await userStore.login({ username: form.username, password: form.password })
    // 登录成功后预加载院区/科室上下文
    organizationStore.loadContext().catch(() => {})
    ElMessage.success('登录成功，欢迎回来')
    router.replace(String(route.query.redirect || '/dashboard'))
  } catch (error) {
    errorMessage.value = normalizeError(error).message
    form.captcha = ''
    refreshCaptcha()
  } finally {
    submitting.value = false
  }
}

function onForgotPassword() {
  ElMessage.info('请联系系统管理员重置密码')
}

function onThirdParty(name) {
  ElMessage.info(`${name}暂未接入，请使用账号密码登录`)
}

onMounted(() => {
  refreshCaptcha()
  // 演示环境提示（mock 数据，不对应真实账号）
  ElMessage.info({
    message: '演示环境（mock 数据）：账号 admin，密码 123456',
    duration: 5000,
  })
})
</script>

<style scoped>
.login-view {
  min-height: 100vh;
  display: flex;
  flex-direction: column;
  background: #fdf6ec;
}

.login-view__panel {
  flex: 1;
  display: flex;
  align-items: stretch;
}

.login-view__intro {
  position: relative;
  flex: 1.15;
  display: flex;
  flex-direction: column;
  padding: 56px 0 0 64px;
  overflow: hidden;
}

.login-view__brand {
  display: flex;
  align-items: center;
  gap: 12px;
}

.login-view__logo {
  width: 56px;
  height: 56px;
  border-radius: 50%;
}

.login-view__brand-text {
  display: flex;
  flex-direction: column;
  line-height: 1.2;
}

.login-view__brand-name {
  font-size: 26px;
  font-weight: 700;
  color: var(--orange-primary);
}

.login-view__brand-sub {
  font-size: 15px;
  font-weight: 500;
  color: var(--text-primary);
}

.login-view__slogan {
  margin-top: 52px;
  z-index: 1;
}

.login-view__slogan-line {
  font-size: 34px;
  font-weight: 700;
  letter-spacing: 6px;
  color: var(--text-primary);
  line-height: 1.7;
}

.login-view__slogan-sub {
  margin-top: 18px;
  font-size: 15px;
  letter-spacing: 2px;
  color: var(--text-secondary);
}

.login-view__illustration {
  position: absolute;
  left: 0;
  bottom: -30px;
  width: 100%;
  max-height: 62%;
  object-fit: cover;
  object-position: top center;
  mask-image: linear-gradient(to bottom, transparent 0, #000 64px);
  -webkit-mask-image: linear-gradient(to bottom, transparent 0, #000 64px);
}

.login-view__form-side {
  flex: 1;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 40px 48px;
}

.login-view__card {
  width: min(440px, 100%);
  padding: 36px 40px 28px;
  border-radius: 16px;
  background: #fff;
  border: 1px solid #f5e9d7;
  box-shadow: 0 8px 30px rgba(190, 130, 50, 0.1);
}

.login-view__title {
  font-size: 26px;
  font-weight: 700;
  color: var(--text-primary);
}

.login-view__title-brand {
  color: var(--orange-primary);
}

.login-view__subtitle {
  margin-top: 8px;
  font-size: 14px;
  color: var(--text-secondary);
}

.login-view__field {
  display: flex;
  align-items: center;
  gap: 10px;
  height: 52px;
  min-width: 0;
  margin-top: 22px;
  padding: 0 16px;
  border: 1px solid #e8eaef;
  border-radius: 12px;
  background: #fbfcfd;
  transition:
    border-color 0.2s,
    background 0.2s;
}

.login-view__field.is-focus {
  border-color: var(--orange-primary);
  background: #fff;
}

.login-view__field-icon {
  color: var(--text-placeholder);
  flex-shrink: 0;
}

.login-view__field input {
  flex: 1;
  min-width: 0;
  border: none;
  outline: none;
  background: none;
  font-size: 14px;
  color: var(--text-primary);
  height: 100%;
}

.login-view__field input::placeholder {
  color: var(--text-placeholder);
}

.login-view__eye {
  border: none;
  background: none;
  color: var(--text-placeholder);
  cursor: pointer;
  display: flex;
  padding: 4px;
}

.login-view__captcha-row {
  display: flex;
  align-items: center;
  gap: 10px;
}

.login-view__field--captcha {
  flex: 1;
}

.login-view__captcha-img {
  margin-top: 22px;
  border-radius: 10px;
  cursor: pointer;
  flex-shrink: 0;
}

.login-view__captcha-refresh {
  margin-top: 22px;
  border: none;
  background: none;
  color: var(--orange-primary);
  font-size: 13px;
  cursor: pointer;
  display: flex;
  align-items: center;
  gap: 3px;
  white-space: nowrap;
}

.login-view__options {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-top: 18px;
}

.login-view__link {
  border: none;
  background: none;
  color: var(--orange-primary);
  font-size: 13px;
  cursor: pointer;
  padding: 0;
}

.login-view__submit {
  width: 100%;
  margin-top: 20px;
  height: 50px;
  font-size: 16px;
  letter-spacing: 8px;
  border-radius: 12px;
  background: var(--orange-gradient);
  border: none;
}

.login-view__submit:hover {
  opacity: 0.92;
}

.login-view__error {
  margin-top: 12px;
  font-size: 13px;
  color: var(--danger-color);
}

.login-view__divider {
  margin-top: 30px;
  font-size: 12px;
  color: var(--text-placeholder);
}

.login-view__divider :deep(.el-divider__text) {
  background-color: transparent;
}

.login-view__third-party {
  display: flex;
  justify-content: center;
  gap: 56px;
  margin-top: 4px;
}

.login-view__third-item {
  display: flex;
  align-items: center;
  gap: 8px;
  border: none;
  background: none;
  font-size: 13px;
  color: var(--text-regular);
  cursor: pointer;
  padding: 4px 2px;
  transition: color 0.2s ease;
}

.login-view__third-item:hover {
  color: var(--orange-primary);
}

.login-view__third-logo {
  width: 20px;
  height: 20px;
  object-fit: contain;
}

.login-view__footer {
  padding: 18px 0 22px;
  text-align: center;
  font-size: 12px;
  color: #b4a89a;
  line-height: 1.9;
}

@media (max-width: 992px) {
  .login-view__intro {
    display: none;
  }

  .login-view__form-side {
    padding: 32px 20px;
  }

  .login-view__card {
    padding: 28px 22px 24px;
  }
}
</style>
