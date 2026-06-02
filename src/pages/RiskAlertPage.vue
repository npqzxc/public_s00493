<template>
  <div class="risk-alert-page">
    <n-card title="风险提醒管理">
      <template #header-extra>
        <n-space>
          <n-button
            type="primary"
            @click="handleAdd"
          >
            新增风险提醒
          </n-button>
        </n-space>
      </template>

      <n-data-table
        :columns="columns"
        :data="alerts"
        :loading="loading"
        :row-key="(row: RiskAlert) => row.id"
      />
    </n-card>

    <DetailDrawer
      v-model:visible="drawerVisible"
      :title="isEdit ? '编辑风险提醒' : '新增风险提醒'"
      :width="600"
      :confirming="submitting"
      @confirm="handleSubmit"
    >
      <n-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-placement="left"
        label-width="100"
      >
        <n-form-item
          label="提醒名称"
          path="name"
        >
          <n-input
            v-model:value="formData.name"
            placeholder="请输入提醒名称"
          />
        </n-form-item>
        <n-form-item
          label="描述"
          path="description"
        >
          <n-input
            v-model:value="formData.description"
            type="textarea"
            placeholder="请输入描述"
          />
        </n-form-item>
        <n-form-item
          label="提醒类型"
          path="alertType"
        >
          <n-select
            v-model:value="formData.alertType"
            :options="alertTypeOptions"
          />
        </n-form-item>
        <n-form-item
          label="风险等级"
          path="riskLevel"
        >
          <n-select
            v-model:value="formData.riskLevel"
            :options="riskLevelOptions"
          />
        </n-form-item>
        <n-form-item
          label="状态"
          path="status"
        >
          <n-select
            v-model:value="formData.status"
            :options="statusOptions"
          />
        </n-form-item>
        <n-form-item
          label="备注"
          path="notes"
        >
          <n-input
            v-model:value="formData.notes"
            type="textarea"
            placeholder="请输入备注"
          />
        </n-form-item>
      </n-form>
    </DetailDrawer>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, h, onMounted } from 'vue'
import {
  NCard,
  NButton,
  NSpace,
  NDataTable,
  NForm,
  NFormItem,
  NInput,
  NSelect,
  NTag,
  NPopconfirm,
  useMessage
} from 'naive-ui'
import type { DataTableColumns, FormInst, FormRules } from 'naive-ui'
import { DetailDrawer } from '@/components'
import { useRiskAlertStore } from '@/stores'
import { getStatusLabel, formatDisplayDate } from '@/utils'
import type { RiskAlert, RiskLevel } from '@/types'

const message = useMessage()
const alertStore = useRiskAlertStore()

const alerts = computed(() => alertStore.alerts)
const loading = computed(() => alertStore.loading)

const drawerVisible = ref(false)
const isEdit = ref(false)
const submitting = ref(false)
const formRef = ref<FormInst | null>(null)

const formData = ref({
  name: '',
  description: '',
  alertType: 'staff_shortage' as RiskAlert['alertType'],
  relatedBatchId: '',
  relatedEntityType: '',
  relatedEntityId: '',
  status: 'active' as RiskAlert['status'],
  riskLevel: 'low' as RiskLevel,
  notes: ''
})

const rules: FormRules = {
  name: { required: true, message: '请输入提醒名称', trigger: 'blur' },
  alertType: { required: true, message: '请选择提醒类型', trigger: 'change' }
}

const statusOptions = [
  { label: '活跃', value: 'active' },
  { label: '已确认', value: 'acknowledged' },
  { label: '已解决', value: 'resolved' },
  { label: '已关闭', value: 'closed' }
]

const alertTypeOptions = [
  { label: '人员缺口', value: 'staff_shortage' },
  { label: '连续夜班', value: 'consecutive_night' },
  { label: '交接超时', value: 'handover_overdue' },
  { label: '加班过载', value: 'overtime_overload' },
  { label: '任务超时', value: 'task_timeout' }
]

const riskLevelOptions = [
  { label: '低风险', value: 'low' },
  { label: '中风险', value: 'medium' },
  { label: '高风险', value: 'high' },
  { label: '严重', value: 'critical' }
]

const columns: DataTableColumns<RiskAlert> = [
  { title: '提醒名称', key: 'name', width: 150 },
  {
    title: '类型',
    key: 'alertType',
    width: 100,
    render: (row) => getAlertTypeLabel(row.alertType)
  },
  {
    title: '风险等级',
    key: 'riskLevel',
    width: 80,
    render: (row) => h(
      NTag,
      { type: getRiskType(row.riskLevel), size: 'small' },
      { default: () => getStatusLabel(row.riskLevel) }
    )
  },
  {
    title: '状态',
    key: 'status',
    width: 80,
    render: (row) => h(
      NTag,
      { type: getStatusType(row.status), size: 'small' },
      { default: () => getStatusLabel(row.status) }
    )
  },
  {
    title: '触发时间',
    key: 'triggeredAt',
    width: 140,
    render: (row) => formatDisplayDate(row.triggeredAt)
  },
  {
    title: '操作',
    key: 'actions',
    width: 220,
    render: (row) => h(NSpace, null, {
      default: () => [
        h(NButton, { size: 'small', onClick: () => handleEdit(row) }, { default: () => '编辑' }),
        h(NButton, { 
          size: 'small', 
          type: 'info',
          disabled: row.status !== 'active',
          onClick: () => handleAcknowledge(row.id) 
        }, { default: () => '确认' }),
        h(NButton, { 
          size: 'small', 
          type: 'success',
          disabled: row.status === 'resolved' || row.status === 'closed',
          onClick: () => handleResolve(row.id) 
        }, { default: () => '解决' }),
        h(NPopconfirm, {
          onPositiveClick: () => handleDelete(row.id)
        }, {
          trigger: () => h(NButton, { size: 'small', type: 'error' }, { default: () => '删除' }),
          default: () => '确定删除吗？'
        })
      ]
    })
  }
]

function getStatusType(status: string): 'default' | 'success' | 'warning' | 'error' | 'info' {
  const typeMap: Record<string, 'default' | 'success' | 'warning' | 'error' | 'info'> = {
    active: 'error',
    acknowledged: 'warning',
    resolved: 'success',
    closed: 'default'
  }
  return typeMap[status] || 'default'
}

function getRiskType(level: string): 'default' | 'success' | 'warning' | 'error' | 'info' {
  const typeMap: Record<string, 'default' | 'success' | 'warning' | 'error' | 'info'> = {
    low: 'success',
    medium: 'warning',
    high: 'error',
    critical: 'error'
  }
  return typeMap[level] || 'default'
}

function getAlertTypeLabel(type: string): string {
  const labels: Record<string, string> = {
    staff_shortage: '人员缺口',
    consecutive_night: '连续夜班',
    handover_overdue: '交接超时',
    overtime_overload: '加班过载',
    task_timeout: '任务超时'
  }
  return labels[type] || type
}

function handleAdd() {
  isEdit.value = false
  formData.value = {
    name: '',
    description: '',
    alertType: 'staff_shortage' as RiskAlert['alertType'],
    relatedBatchId: '',
    relatedEntityType: '',
    relatedEntityId: '',
    status: 'active' as RiskAlert['status'],
    riskLevel: 'low' as RiskLevel,
    notes: ''
  }
  drawerVisible.value = true
}

function handleEdit(row: RiskAlert) {
  isEdit.value = true
  formData.value = {
    name: row.name,
    description: row.description,
    alertType: row.alertType as RiskAlert['alertType'],
    relatedBatchId: row.relatedBatchId,
    relatedEntityType: row.relatedEntityType,
    relatedEntityId: row.relatedEntityId,
    status: row.status as RiskAlert['status'],
    riskLevel: row.riskLevel as RiskLevel,
    notes: row.notes
  }
  currentEditId.value = row.id
  drawerVisible.value = true
}

const currentEditId = ref('')

async function handleDelete(id: string) {
  await alertStore.remove(id)
  message.success('删除成功')
}

async function handleAcknowledge(id: string) {
  await alertStore.acknowledge(id)
  message.success('已确认')
}

async function handleResolve(id: string) {
  await alertStore.resolve(id, '当前用户')
  message.success('已解决')
}

async function handleSubmit() {
  try {
    await formRef.value?.validate()
    submitting.value = true
    
    if (isEdit.value) {
      await alertStore.update(currentEditId.value, formData.value)
      message.success('更新成功')
    } else {
      await alertStore.create({
        ...formData.value,
        triggeredAt: new Date().toISOString(),
        resolvedAt: null,
        resolvedBy: null
      })
      message.success('创建成功')
    }
    
    drawerVisible.value = false
  } catch (error) {
    console.error(error)
  } finally {
    submitting.value = false
  }
}

onMounted(() => {
  alertStore.fetchAll()
})
</script>

<style scoped>
.risk-alert-page {
  padding: 0;
}
</style>
