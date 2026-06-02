<template>
  <div class="overview-page">
    <n-grid
      :cols="4"
      :x-gap="16"
      :y-gap="16"
      class="stats-grid"
    >
      <n-gi>
        <StatsCard
          label="班次覆盖率"
          :value="coverageRate"
          unit="%"
          :trend="coverageTrend"
          trend-value="较昨日"
          value-color="#52c41a"
          clickable
          @click="router.push('/shifts')"
        />
      </n-gi>
      <n-gi>
        <StatsCard
          label="待处理缺口"
          :value="gapCount"
          unit="个"
          value-color="#ff7875"
          clickable
          @click="router.push('/gaps')"
        />
      </n-gi>
      <n-gi>
        <StatsCard
          label="交接准时率"
          :value="handoverOnTimeRate"
          unit="%"
          value-color="#1890ff"
          clickable
          @click="router.push('/handover')"
        />
      </n-gi>
      <n-gi>
        <StatsCard
          label="活跃风险提醒"
          :value="activeAlertCount"
          unit="条"
          value-color="#faad14"
          clickable
          @click="router.push('/alerts')"
        />
      </n-gi>
    </n-grid>

    <n-grid
      :cols="3"
      :x-gap="16"
      :y-gap="16"
      style="margin-top: 16px"
    >
      <n-gi :span="2">
        <n-card title="班次缺口看板">
          <n-spin :show="loading">
            <div class="kanban-board">
              <KanbanColumn
                title="缺口班次"
                :count="gapShifts.length"
              >
                <KanbanCard
                  v-for="shift in gapShifts"
                  :key="shift.id"
                  :title="shift.name"
                  :status="shift.status"
                  :risk-level="getShiftRiskLevel(shift)"
                  @click="handleShiftClick(shift)"
                >
                  <div>需{{ shift.requiredStaffCount }}人，当前{{ shift.currentStaffCount }}人</div>
                  <div>缺口: {{ shift.requiredStaffCount - shift.currentStaffCount }}人</div>
                  <template #footer>
                    <span>{{ getShiftTypeLabel(shift.shiftType) }}</span>
                    <span v-if="shift.keyPosition">关键岗位</span>
                  </template>
                </KanbanCard>
              </KanbanColumn>

              <KanbanColumn
                title="待复核"
                :count="pendingReviewShifts.length"
              >
                <KanbanCard
                  v-for="shift in pendingReviewShifts"
                  :key="shift.id"
                  :title="shift.name"
                  :status="shift.status"
                  @click="handleShiftClick(shift)"
                >
                  <div>{{ shift.description }}</div>
                  <template #footer>
                    <span>{{ getShiftTypeLabel(shift.shiftType) }}</span>
                  </template>
                </KanbanCard>
              </KanbanColumn>

              <KanbanColumn
                title="正常班次"
                :count="normalShifts.length"
              >
                <KanbanCard
                  v-for="shift in normalShifts"
                  :key="shift.id"
                  :title="shift.name"
                  :status="shift.status"
                  @click="handleShiftClick(shift)"
                >
                  <div>{{ shift.requiredStaffCount }}/{{ shift.currentStaffCount }}人</div>
                  <template #footer>
                    <span>{{ getShiftTypeLabel(shift.shiftType) }}</span>
                  </template>
                </KanbanCard>
              </KanbanColumn>
            </div>
          </n-spin>
        </n-card>
      </n-gi>

      <n-gi>
        <n-card title="风险提醒队列">
          <n-spin :show="alertLoading">
            <RiskAlertCard
              v-for="alert in criticalAlerts"
              :key="alert.id"
              :alert="alert"
              @acknowledge="handleAcknowledge"
              @resolve="handleResolve"
            />
            <n-empty
              v-if="criticalAlerts.length === 0"
              description="暂无风险提醒"
            />
          </n-spin>
        </n-card>
      </n-gi>
    </n-grid>

    <n-grid
      :cols="2"
      :x-gap="16"
      :y-gap="16"
      style="margin-top: 16px"
    >
      <n-gi>
        <n-card title="交接事项优先级排序">
          <n-spin :show="handoverLoading">
            <n-list>
              <n-list-item
                v-for="item in sortedHandoverItems.slice(0, 5)"
                :key="item.itemId"
              >
                <n-thing :title="item.itemName">
                  <template #description>
                    <n-space>
                      <n-tag size="small">
                        优先级: {{ item.priority }}
                      </n-tag>
                      <n-text depth="3">
                        {{ item.sortReason }}
                      </n-text>
                    </n-space>
                  </template>
                </n-thing>
              </n-list-item>
            </n-list>
          </n-spin>
        </n-card>
      </n-gi>

      <n-gi>
        <n-card title="加班负荷预警">
          <n-spin :show="staffLoading">
            <n-list>
              <n-list-item
                v-for="staff in highRiskStaffList"
                :key="staff.id"
              >
                <n-thing :title="staff.name">
                  <template #description>
                    <n-space>
                      <n-tag
                        size="small"
                        :type="staff.riskLevel === 'high' ? 'error' : 'warning'"
                      >
                        加班: {{ staff.overtimeHours }}h
                      </n-tag>
                      <n-tag size="small">
                        夜班: {{ staff.nightShiftCount }}次
                      </n-tag>
                      <n-tag
                        v-if="staff.consecutiveNightShifts >= 3"
                        size="small"
                        type="error"
                      >
                        连续夜班: {{ staff.consecutiveNightShifts }}天
                      </n-tag>
                    </n-space>
                  </template>
                </n-thing>
              </n-list-item>
            </n-list>
          </n-spin>
        </n-card>
      </n-gi>
    </n-grid>

    <DetailDrawer
      v-model:visible="shiftDrawerVisible"
      :title="currentShift?.name || '班次详情'"
      :width="500"
    >
      <n-descriptions
        v-if="currentShift"
        :column="1"
        bordered
      >
        <n-descriptions-item label="班次编号">
          {{ currentShift.code }}
        </n-descriptions-item>
        <n-descriptions-item label="班次类型">
          {{ getShiftTypeLabel(currentShift.shiftType) }}
        </n-descriptions-item>
        <n-descriptions-item label="时间段">
          {{ currentShift.startTime }} - {{ currentShift.endTime }}
        </n-descriptions-item>
        <n-descriptions-item label="人员配置">
          {{ currentShift.currentStaffCount }} / {{ currentShift.requiredStaffCount }}人
        </n-descriptions-item>
        <n-descriptions-item label="状态">
          <n-tag :type="getStatusTagType(currentShift.status)">
            {{ getStatusLabel(currentShift.status) }}
          </n-tag>
        </n-descriptions-item>
        <n-descriptions-item label="关键岗位">
          <n-tag :type="currentShift.keyPosition ? 'error' : 'default'">
            {{ currentShift.keyPosition ? '是' : '否' }}
          </n-tag>
        </n-descriptions-item>
        <n-descriptions-item label="描述">
          {{ currentShift.description }}
        </n-descriptions-item>
      </n-descriptions>
    </DetailDrawer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted } from 'vue'
import { useRouter } from 'vue-router'
import {
  NGrid,
  NGi,
  NCard,
  NSpin,
  NList,
  NListItem,
  NThing,
  NTag,
  NSpace,
  NText,
  NDescriptions,
  NDescriptionsItem,
  NEmpty
} from 'naive-ui'
import { StatsCard, KanbanCard, KanbanColumn, RiskAlertCard, DetailDrawer } from '@/components'
import { useShiftTemplateStore, useNursingStaffStore, useHandoverStore, useRiskAlertStore } from '@/stores'
import {
  getShiftTypeLabel,
  getStatusLabel,
  calculateShiftCoverage,
  sortHandoverItems,
  calculateHandoverOnTimeRate
} from '@/utils'
import type { ShiftTemplate } from '@/types'

const router = useRouter()

const shiftStore = useShiftTemplateStore()
const staffStore = useNursingStaffStore()
const handoverStore = useHandoverStore()
const alertStore = useRiskAlertStore()

const loading = computed(() => shiftStore.loading)
const staffLoading = computed(() => staffStore.loading)
const handoverLoading = computed(() => handoverStore.loading)
const alertLoading = computed(() => alertStore.loading)

const gapShifts = computed(() => shiftStore.gapShifts)
const normalShifts = computed(() => shiftStore.normalShifts)
const pendingReviewShifts = computed(() => shiftStore.pendingReviewShifts)
const criticalAlerts = computed(() => alertStore.criticalAlerts)
const highRiskStaffList = computed(() => staffStore.highRiskStaff)

const coverageRate = computed(() => {
  const shifts = shiftStore.shiftTemplates
  if (shifts.length === 0) return 0
  const coverages = shifts.map(calculateShiftCoverage)
  const totalRate = coverages.reduce((sum, c) => sum + c.coverageRate, 0)
  return Math.round(totalRate / coverages.length)
})

const gapCount = computed(() => gapShifts.value.length)

const handoverOnTimeRate = computed(() => {
  return calculateHandoverOnTimeRate(handoverStore.handoverItems)
})

const activeAlertCount = computed(() => alertStore.activeAlerts.length)

const coverageTrend = computed(() => 'neutral' as const)

const sortedHandoverItems = computed(() => {
  return sortHandoverItems(handoverStore.handoverItems)
})

const shiftDrawerVisible = ref(false)
const currentShift = ref<ShiftTemplate | null>(null)

function getShiftRiskLevel(shift: ShiftTemplate): string {
  const coverage = calculateShiftCoverage(shift)
  if (coverage.coverageRate < 50) return 'critical'
  if (coverage.coverageRate < 80) return 'high'
  if (coverage.coverageRate < 100) return 'medium'
  return 'low'
}

function getStatusTagType(status: string): 'default' | 'success' | 'warning' | 'error' | 'info' {
  const typeMap: Record<string, 'default' | 'success' | 'warning' | 'error' | 'info'> = {
    normal: 'success',
    abnormal: 'warning',
    timeout: 'error',
    closed: 'default',
    pending_review: 'info'
  }
  return typeMap[status] || 'default'
}

function handleShiftClick(shift: ShiftTemplate) {
  currentShift.value = shift
  shiftDrawerVisible.value = true
}

async function handleAcknowledge(id: string) {
  await alertStore.acknowledge(id)
}

async function handleResolve(id: string) {
  await alertStore.resolve(id, '当前用户')
}

onMounted(() => {
  shiftStore.fetchAll()
  staffStore.fetchAll()
  handoverStore.fetchAll()
  alertStore.fetchAll()
})
</script>

<style scoped>
.overview-page {
  padding: 0;
}

.stats-grid {
  margin-bottom: 16px;
}

.kanban-board {
  display: flex;
  gap: 16px;
  overflow-x: auto;
  padding-bottom: 8px;
}
</style>
