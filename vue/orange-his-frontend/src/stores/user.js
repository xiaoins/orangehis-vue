import { defineStore } from 'pinia'

import { loginApi, logoutApi, fetchCurrentUserApi } from '@/api/modules/auth'
import { getToken, setToken } from '@/api/request'

const USER_KEY = 'orange_his_user'

export const useUserStore = defineStore('user', {
  state: () => ({
    token: getToken(),
    profile: null,
  }),
  getters: {
    isAuthenticated: (state) => Boolean(state.token),
    displayName: (state) => state.profile?.name || '',
    roleName: (state) => state.profile?.role || '',
    permissions: (state) => state.profile?.permissions || [],
  },
  actions: {
    async login(payload) {
      const data = await loginApi(payload)
      this.token = data.token
      this.profile = data.user
      setToken(data.token)
      window.sessionStorage.setItem(USER_KEY, JSON.stringify(data.user))
      return data.user
    },
    async fetchProfile() {
      const profile = await fetchCurrentUserApi()
      this.profile = profile
      window.sessionStorage.setItem(USER_KEY, JSON.stringify(profile))
      return profile
    },
    async logout() {
      try {
        await logoutApi()
      } catch {
        // 登出失败不阻塞本地状态清理
      }
      this.reset()
    },
    reset() {
      this.token = null
      this.profile = null
      setToken(null)
      window.sessionStorage.removeItem(USER_KEY)
    },
  },
})
