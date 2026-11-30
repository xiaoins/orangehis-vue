/**
 * 统一 Axios 请求层：集中处理基础地址、超时、认证头、响应解析、
 * 401 登录失效跳转与请求取消。业务页面不拼接完整后端 URL。
 *
 * VITE_USE_MOCK=true 时请求分发到本地 mock 模块（动态导入，生产构建不加载）；
 * 生产环境（VITE_USE_MOCK=false）请求失败不会回退到 mock。
 */
import axios from 'axios'

import { normalizeError } from '@/utils/error'

const TOKEN_KEY = 'orange_his_token'
const USE_MOCK = import.meta.env.VITE_USE_MOCK === 'true'
const BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api'

export function getToken() {
  return window.sessionStorage.getItem(TOKEN_KEY)
}

export function setToken(token) {
  if (token) {
    window.sessionStorage.setItem(TOKEN_KEY, token)
  } else {
    window.sessionStorage.removeItem(TOKEN_KEY)
  }
}

const instance = axios.create({
  baseURL: BASE_URL,
  timeout: 15000,
})

instance.interceptors.request.use((config) => {
  const token = getToken()
  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }
  return config
})

let authExpiredHandling = false

instance.interceptors.response.use(
  (response) => response.data,
  async (error) => {
    if (error.response?.status === 401 && !authExpiredHandling) {
      authExpiredHandling = true
      setToken(null)
      window.sessionStorage.removeItem('orange_his_user')
      // 动态引入避免与 router/store 产生循环依赖
      const { default: router } = await import('@/router')
      if (router.currentRoute.value.name !== 'login') {
        router.replace({
          name: 'login',
          query: { redirect: router.currentRoute.value.fullPath },
        })
      }
      window.setTimeout(() => {
        authExpiredHandling = false
      }, 1000)
    }
    return Promise.reject(error)
  },
)

async function request(config) {
  if (USE_MOCK) {
    const { mockHandle } = await import('@/mock')
    const headers = { ...(config.headers || {}) }
    const token = getToken()
    if (token) headers.Authorization = `Bearer ${token}`
    try {
      return await mockHandle({ ...config, headers })
    } catch (error) {
      if (error.response?.status === 401) {
        setToken(null)
        window.sessionStorage.removeItem('orange_his_user')
        const { default: router } = await import('@/router')
        if (router.currentRoute.value.name !== 'login') {
          router.replace({ name: 'login' })
        }
      }
      throw error
    }
  }

  return instance.request(config)
}

export function get(url, params, config = {}) {
  return request({ ...config, method: 'GET', url, params })
}

export function post(url, data, config = {}) {
  return request({ ...config, method: 'POST', url, data })
}

export { normalizeError }
export default { get, post }
