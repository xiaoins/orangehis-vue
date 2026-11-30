<template>
  <div class="page-container dashboard-view">
    <section class="dashboard-view__welcome app-card">
      <div>
        <h2 class="dashboard-view__hello">
          {{ greeting }}，{{ userStore.displayName || '同事' }}
          <span aria-hidden="true">👋</span>
        </h2>
        <p class="dashboard-view__hello-sub">欢迎使用 Orange 医疗系统</p>
      </div>
      <div class="dashboard-view__date">
        <span>{{ todayText }}</span>
        <span class="dashboard-view__weekday">{{ weekdayText }}</span>
      </div>
    </section>

    <section class="dashboard-view__kpis" aria-label="核心指标">
      <template v-if="summary.state.status === 'success'">
        <KpiCard v-for="item in summary.state.data.items" :key="item.key" :item="item" @open="openKpi" />
      </template>
      <template v-else-if="summary.state.status === 'loading'">
        <div v-for="i in 6" :key="i" class="app-card dashboard-view__kpi-skeleton">
          <AppLoading :rows="2" />
        </div>
      </template>
      <AppError
        v-else-if="summary.state.status === 'error'"
        class="dashboard-view__kpis-error app-card"
        :message="summary.state.errorMessage"
        @retry="summary.load"
      />
      <AppEmpty
        v-else
        class="dashboard-view__kpis-error app-card"
        text="暂无统计数据"
      />
    </section>

    <section class="dashboard-view__row">
      <OutpatientTrendCard
        class="dashboard-view__col-trend"
        :status="trend.state.status"
        :data="trend.state.data"
        :error-message="trend.state.errorMessage"
        :range="trendRange"
        @update:range="trendRange = $event"
        @retry="trend.load"
      />
      <DepartmentTopCard
        class="dashboard-view__col-top"
        :status="departmentTop.state.status"
        :data="departmentTop.state.data"
        :error-message="departmentTop.state.errorMessage"
        @retry="departmentTop.load"
      />
      <BedOccupancyCard
        class="dashboard-view__col-bed"
        :status="bedOccupancy.state.status"
        :data="bedOccupancy.state.data"
        :error-message="bedOccupancy.state.errorMessage"
        @retry="bedOccupancy.load"
      />
    </section>

    <section class="dashboard-view__row">
      <SurgeryScheduleCard
        class="dashboard-view__col-trend"
        :status="surgeries.state.status"
        :data="surgeries.state.data"
        :error-message="surgeries.state.errorMessage"
        @retry="surgeries.load"
      />
      <CriticalAlertCard
        class="dashboard-view__col-top"
        :status="alerts.state.status"
        :data="alerts.state.data"
        :error-message="alerts.state.errorMessage"
        @retry="alerts.load"
      />
      <SystemMessageCard
        class="dashboard-view__col-bed"
        :status="messages.state.status"
        :data="messages.state.data"
        :error-message="messages.state.errorMessage"
        @retry="messages.load"
      />
    </section>

    <QuickActionsCard />
  </div>
</template>

<script setup>
import { computed, onMounted, watch } from 'vue'
import { useRouter } from 'vue-router'

import AppLoading from '@/components/common/AppLoading.vue'
import AppError from '@/components/common/AppError.vue'
import AppEmpty from '@/components/common/AppEmpty.vue'
import KpiCard from '@/components/dashboard/KpiCard.vue'
import OutpatientTrendCard from '@/components/dashboard/OutpatientTrendCard.vue'
import DepartmentTopCard from '@/components/dashboard/DepartmentTopCard.vue'
import BedOccupancyCard from '@/components/dashboard/BedOccupancyCard.vue'
import SurgeryScheduleCard from '@/components/dashboard/SurgeryScheduleCard.vue'
import CriticalAlertCard from '@/components/dashboard/CriticalAlertCard.vue'
import SystemMessageCard from '@/components/dashboard/SystemMessageCard.vue'
import QuickActionsCard from '@/components/dashboard/QuickActionsCard.vue'

import { useDashboard } from '@/composables/useDashboard'
import { useUserStore } from '@/stores/user'
import { useOrganizationStore } from '@/stores/organization'
import { formatChineseDate, formatWeekday } from '@/utils/date'

const userStore = useUserStore()
const organizationStore = useOrganizationStore()
const router = useRouter()

const {
  summary,
  trend,
  trendRange,
  departmentTop,
  bedOccupancy,
  surgeries,
  alerts,
  messages,
  loadAll,
} = useDashboard(() => organizationStore.scope)

const greeting = computed(() => {
  const hour = new Date().getHours()
  if (hour < 9) return '早上好'
  if (hour < 12) return '上午好'
  if (hour < 14) return '中午好'
  if (hour < 18) return '下午好'
  return '晚上好'
})

const todayText = formatChineseDate()
const weekdayText = formatWeekday()

const KPI_ROUTES = {
  outpatientCount: { name: 'outpatient', query: { tab: 'registration' } },
  inpatientCount: { name: 'inpatient', query: { tab: 'register' } },
  bedOccupancyRate: { name: 'inpatient', query: { tab: 'beds' } },
  surgeryCount: { name: 'anesthesia' },
  labCount: { name: 'lis' },
  todayRevenue: { name: 'outpatient', query: { tab: 'charge' } },
}

function openKpi(item) {
  const target = KPI_ROUTES[item.key]
  if (target) router.push(target)
}

onMounted(async () => {
  if (!organizationStore.loaded) {
    try {
      await organizationStore.loadContext()
    } catch {
      // 上下文加载失败不阻塞卡片加载
    }
  }
  loadAll()
})

// 切换院区/科室后重新加载受影响数据
watch(
  () => [organizationStore.currentOrgId, organizationStore.currentDeptId],
  () => {
    if (organizationStore.loaded) loadAll()
  },
)

watch(trendRange, () => trend.load())
</script>

<style scoped>
.dashboard-view {
  display: flex;
  flex-direction: column;
  gap: 16px;
}

.dashboard-view__welcome {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding: 20px 24px;
}

.dashboard-view__hello {
  font-size: 20px;
  font-weight: 600;
}

.dashboard-view__hello-sub {
  margin-top: 4px;
  font-size: 13px;
  color: var(--text-secondary);
}

.dashboard-view__date {
  display: flex;
  align-items: baseline;
  gap: 12px;
  font-size: 13px;
  color: var(--text-secondary);
  white-space: nowrap;
}

.dashboard-view__kpis {
  display: grid;
  grid-template-columns: repeat(6, 1fr);
  gap: 16px;
}

.dashboard-view__kpi-skeleton {
  padding: 16px 18px;
}

.dashboard-view__kpis-error {
  grid-column: 1 / -1;
}

.dashboard-view__row {
  display: grid;
  grid-template-columns: 5fr 4fr 3fr;
  gap: 16px;
  align-items: stretch;
}

@media (max-width: 1500px) {
  .dashboard-view__kpis {
    grid-template-columns: repeat(3, 1fr);
  }
}

@media (max-width: 1200px) {
  .dashboard-view__row {
    grid-template-columns: 1fr 1fr;
  }

  .dashboard-view__col-trend {
    grid-column: 1 / -1;
  }
}

@media (max-width: 992px) {
  .dashboard-view__kpis {
    grid-template-columns: repeat(2, 1fr);
  }
}

@media (max-width: 768px) {
  .dashboard-view__row {
    grid-template-columns: 1fr;
  }

  .dashboard-view__welcome {
    flex-direction: column;
    align-items: flex-start;
    gap: 8px;
  }
}

@media (max-width: 560px) {
  .dashboard-view__kpis {
    grid-template-columns: 1fr;
  }
}
</style>
