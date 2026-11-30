import { defineStore } from 'pinia'

import { fetchAccessibleOrganizationsApi } from '@/api/modules/organization'
import { fetchAccessibleDepartmentsApi } from '@/api/modules/department'

/**
 * 当前工作上下文：医院/院区 + 科室。
 * 选项必须来自后端授权数据；切换后触发受影响数据重新加载。
 */
export const useOrganizationStore = defineStore('organization', {
  state: () => ({
    organizations: [],
    departments: [],
    currentOrgId: '',
    currentDeptId: '',
    loaded: false,
  }),
  getters: {
    currentOrgName: (state) =>
      state.organizations.find((item) => item.id === state.currentOrgId)?.name || '',
    currentDeptName: (state) =>
      state.departments.find((item) => item.id === state.currentDeptId)?.name || '',
    scope: (state) => ({
      organizationId: state.currentOrgId,
      departmentId: state.currentDeptId,
    }),
  },
  actions: {
    async loadContext() {
      const [orgData, deptData] = await Promise.all([
        fetchAccessibleOrganizationsApi(),
        fetchAccessibleDepartmentsApi(),
      ])
      this.organizations = orgData.items || []
      this.departments = deptData.items || []
      if (!this.currentOrgId && this.organizations.length > 0) {
        this.currentOrgId = this.organizations[0].id
      }
      if (!this.currentDeptId && this.departments.length > 0) {
        this.currentDeptId = this.departments[0].id
      }
      this.loaded = true
    },
    setOrganization(id) {
      if (id && id !== this.currentOrgId) {
        this.currentOrgId = id
      }
    },
    setDepartment(id) {
      if (id && id !== this.currentDeptId) {
        this.currentDeptId = id
      }
    },
  },
})
