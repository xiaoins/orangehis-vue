<template>
  <div class="page-container business-view">
    <section class="business-view__intro">
      <div class="business-view__identity"><span class="business-view__icon"><el-icon :size="26"><component :is="module.icon" /></el-icon></span><div><div class="business-view__breadcrumb">Orange HIS / {{ groupTitle }}</div><h2>{{ module.title }}</h2></div></div>
      <div class="business-view__demo"><el-tag type="warning" effect="plain" round>Mock 演示环境</el-tag><span>更改保存在本机浏览器 · 非真实医疗数据</span></div>
    </section>
    <p class="business-view__description">{{ module.description }}</p>
    <AnalyticsOverview v-if="module.id === 'data-statistics'" />
    <div class="business-view__workspace" :class="{ 'has-queue': isStation }">
      <PatientQueue v-if="isStation" :key="module.id" ref="queue" :inpatient="module.id.startsWith('inpatient')" :selected-id="selected?.patientId || ''" @select="selected = $event" />
      <div class="business-view__content">
        <div v-if="selected && isStation" class="business-view__patient app-card"><div><strong>{{ selected.patientName }}</strong><span>{{ selected.department }} · {{ selected.id }}</span></div><el-button text type="primary" @click="selected = null">清除患者筛选</el-button></div>
        <nav class="business-view__tabs" aria-label="业务页签"><button v-for="tab in module.tabs" :key="tab.id" type="button" :class="{ active: tab.id === activeTab.id }" :aria-current="tab.id === activeTab.id ? 'page' : undefined" @click="changeTab(tab.id)">{{ tab.label }}</button></nav>
        <ResourcePanel :key="module.id + activeTab.id" :resource="activeTab.resource" :patient-id="isStation ? selected?.patientId || '' : ''" :patient-name="selected?.patientName || ''" @changed="queue?.reload()" />
      </div>
    </div>
    <p class="business-view__disclaimer">仅供产品演示与流程验证，不用于诊断、治疗、真实资金结算或对外服务调用。</p>
  </div>
</template>
<script setup>
import { computed, ref, watch } from 'vue'
import { useRoute, useRouter } from 'vue-router'
import { businessModules } from '@/business'
import { MENU_GROUPS } from '@/constants/dashboard'
import { useOrganizationStore } from '@/stores/organization'
import ResourcePanel from '@/components/business/ResourcePanel.vue'
import PatientQueue from '@/components/business/PatientQueue.vue'
import AnalyticsOverview from '@/components/business/AnalyticsOverview.vue'
import '@/assets/styles/business.css'
const route = useRoute(), router = useRouter()
const organization = useOrganizationStore()
const selected = ref(null), queue = ref(null)
const module = computed(() => businessModules.find((item) => item.id === route.name))
const groupTitle = computed(() => MENU_GROUPS.find((group) => group.items.some((item) => item.id === module.value.id))?.title)
const activeTab = computed(() => module.value.tabs.find((tab) => tab.id === route.query.tab) || module.value.tabs[0])
const isStation = computed(() => /-(doctor|nurse)$/.test(module.value.id))
function changeTab(tab) { const query = { ...route.query, tab }; delete query.action; delete query.keyword; router.replace({ query }) }
watch(() => route.name, () => { selected.value = null })
watch(() => [organization.currentOrgId, organization.currentDeptId], () => { selected.value = null })
</script>
