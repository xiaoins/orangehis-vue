<template>
  <el-dropdown trigger="click" placement="bottom-start">
    <div class="global-search">
      <el-icon :size="15" class="global-search__icon">
        <Search />
      </el-icon>
      <input
        v-model="keyword"
        class="global-search__input"
        type="text"
        maxlength="30"
        placeholder="搜索患者、功能、菜单"
        aria-label="全局搜索"
      />
    </div>

    <template #dropdown>
      <el-dropdown-menu class="global-search__panel">
        <div class="global-search__tabs">
          <button
            v-for="tab in tabs"
            :key="tab.id"
            type="button"
            class="global-search__tab"
            :class="{ 'is-active': activeTab === tab.id }"
            @click.stop="activeTab = tab.id"
          >
            {{ tab.title }}
          </button>
        </div>

        <template v-if="activeTab === 'menu'">
          <el-dropdown-item
            v-for="item in filteredMenus"
            :key="item.id"
            @click="goMenu(item)"
          >
            {{ item.title }}
          </el-dropdown-item>
          <el-dropdown-item v-if="filteredMenus.length === 0" disabled>
            没有匹配的功能菜单
          </el-dropdown-item>
        </template>

        <template v-else>
          <el-dropdown-item v-if="patientHint" disabled>{{ patientHint }}</el-dropdown-item>
          <el-dropdown-item v-for="patient in patients" :key="patient.id" @click="goPatient(patient)">{{ patient.name }} · {{ patient.id }}</el-dropdown-item>
        </template>
      </el-dropdown-menu>
    </template>
  </el-dropdown>
</template>

<script setup>
import { computed, onBeforeUnmount, ref, watch } from 'vue'
import { useRouter } from 'vue-router'
import { Search } from '@element-plus/icons-vue'
import { usePermissionStore } from '@/stores/permission'
import { useOrganizationStore } from '@/stores/organization'
import { searchPatientsApi } from '@/api/modules/patient'

const router = useRouter()
const keyword = ref('')
const activeTab = ref('menu')

const tabs = [
  { id: 'menu', title: '功能菜单' },
  { id: 'patient', title: '患者' },
]

const permissionStore = usePermissionStore()
const organization = useOrganizationStore()
const allMenuItems = computed(() => permissionStore.visibleMenus.flatMap((group) => group.items))
const patients = ref([]), patientHint = ref('输入至少 2 个字符搜索患者')
let timer, sequence = 0
const filteredMenus = computed(() => {
  const key = keyword.value.trim()
  return allMenuItems.value.filter((item) => !key || item.title.includes(key)).slice(0, 8)
})
watch([keyword, activeTab], () => {
  clearTimeout(timer)
  const current = ++sequence
  patients.value = []
  if (activeTab.value !== 'patient') return
  if (!permissionStore.hasPermission('patient:read')) { patientHint.value = '没有患者查询权限'; return }
  if (keyword.value.trim().length < 2) { patientHint.value = '输入至少 2 个字符搜索患者'; return }
  patientHint.value = '搜索中…'
  timer = setTimeout(async () => {
    try {
      const data = await searchPatientsApi(keyword.value.trim(), undefined, organization.scope)
      if (current === sequence) { patients.value = data.items; patientHint.value = data.items.length ? '' : '没有匹配的患者' }
    } catch { if (current === sequence) patientHint.value = '查询失败，请重新输入后重试' }
  }, 300)
})
onBeforeUnmount(() => { clearTimeout(timer); sequence++ })
function goMenu(item) { keyword.value = ''; router.push({ name: item.routeName }) }
function goPatient(patient) { keyword.value = ''; router.push({ name: 'outpatient', query: { tab: 'patients', keyword: patient.id } }) }
</script>

<style scoped>
.global-search {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 320px;
  height: 40px;
  padding: 0 14px;
  background: var(--page-background);
  border-radius: 999px;
  border: 1px solid transparent;
  transition: border-color 0.2s;
}

.global-search:focus-within {
  border-color: var(--el-color-primary-light-5);
  background: #fff;
}

.global-search__icon {
  color: var(--text-placeholder);
  flex-shrink: 0;
}

.global-search__input {
  flex: 1;
  border: none;
  outline: none;
  background: none;
  font-size: 13px;
  color: var(--text-primary);
}

.global-search__input::placeholder {
  color: var(--text-placeholder);
}

.global-search__tabs {
  display: flex;
  gap: 6px;
  padding: 4px 12px 8px;
}

.global-search__tab {
  border: none;
  background: #f4f5f7;
  color: var(--text-secondary);
  font-size: 12px;
  padding: 3px 10px;
  border-radius: 999px;
  cursor: pointer;
}

.global-search__tab.is-active {
  background: var(--orange-primary-light);
  color: var(--orange-primary);
}

@media (max-width: 1200px) {
  .global-search {
    width: 220px;
  }
}

@media (max-width: 768px) {
  .global-search {
    width: 150px;
  }
}
</style>
