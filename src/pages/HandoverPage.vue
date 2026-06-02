<template>
  <div class="handover-page">
    <n-card title="交接事项管理">
      <template #header-extra>
        <n-space>
          <n-button
            type="primary"
            @click="handleAdd"
          >
            新增交接事项
          </n-button>
          <n-button
            :disabled="selectedKeys.length === 0"
            @click="handleBatchReview"
          >
            批量复核 ({{ selectedKeys.length }})
          </n-button>
        </n-space>
      </template>

      <n-data-table
        v-model:checked-row-keys="selectedKeys"
        :columns="columns"
        :data="handoverItems"
        :loading="loading"
        :row-key="(row: HandoverItem) => row.id"
      />
    </n-card>

    <DetailDrawer
      v-model:visible="drawerVisible"
      :title="isEdit ? '编辑交接事项' : '新增交接事项'"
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
          label="事项名称"
          path="name"
        >
          <n-input
            v-model:value="formData.name"
            placeholder="请输入事项名称"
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
          label="负责人"
          path="responsiblePersonName"
        >
          <n-input
            v-model:value="formData.responsiblePersonName"
            placeholder="请输入负责人姓名"
          />
        </n-form-item>
        <n-form-item
          label="床号"
          path="bedNumber"
        >
          <n-input
            v-model:value="formData.bedNumber"
            placeholder="请输入床号"
          />
        </n-form-item>
        <n-form-item
          label="患者姓名"
          path="patientName"
        >
          <n-input
            v-model:value="formData.patientName"
            placeholder="请输入患者姓名"
          />
        </n-form-item>
        <n-form-item
          label="班次"
          path="shiftName"
        >
          <n-input
            v-model:value="formData.shiftName"
            placeholder="请输入班次名称"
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
          label="截止时间"
          path="deadline"
        >
          <n-date-picker
            v-model:value="formData.deadline"
            type="datetime"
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
  NDatePicker,
  NTag,
  NPopconfirm,
  useMessage
} from 'naive-ui'
import type { DataTableColumns, FormInst, FormRules } from 'naive-ui'
import { DetailDrawer } from '@/components'
import { useHandoverStore } from '@/stores'
import { getStatusLabel, formatDisplayDate } from '@/utils'
import type { HandoverItem, RiskLevel, EntityStatus } from '@/types'

const message = useMessage()
const handoverStore = useHandoverStore()

const handoverItems = computed(() => handoverStore.handoverItems)
const loading = computed(() => handoverStore.loading)

const drawerVisible = ref(false)
const isEdit = ref(false)
const submitting = ref(false)
const formRef = ref<FormInst | null>(null)
const selectedKeys = ref<string[]>([])

const formData = ref({
  name: '',
  description: '',
  responsiblePersonId: '',
  responsiblePersonName: '',
  shiftId: '',
  shiftName: '',
  status: 'normal' as EntityStatus,
  riskLevel: 'low' as RiskLevel,
  deadline: null as number | null,
  bedNumber: '',
  patientName: ''
})

const rules: FormRules = {
  name: { required: true, message: '请输入事项名称', trigger: 'blur' },
  responsiblePersonName: { required: true, message: '请输入负责人', trigger: 'blur' }
}

const statusOptions = [
  { label: '正常', value: 'normal' },
  { label: '异常', value: 'abnormal' },
  { label: '超时', value: 'timeout' },
  { label: '已关闭', value: 'closed' },
  { label: '待复核', value: 'pending_review' }
]

const riskLevelOptions = [
  { label: '低风险', value: 'low' },
  { label: '中风险', value: 'medium' },
  { label: '高风险', value: 'high' },
  { label: '严重', value: 'critical' }
]

const columns: DataTableColumns<HandoverItem> = [
  { type: 'selection' },
  { title: '事项名称', key: 'name', width: 150 },
  { title: '床号', key: 'bedNumber', width: 80 },
  { title: '患者', key: 'patientName', width: 80 },
  { title: '负责人', key: 'responsiblePersonName', width: 80 },
  { title: '班次', key: 'shiftName', width: 100 },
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
    title: '截止时间',
    key: 'deadline',
    width: 140,
    render: (row) => formatDisplayDate(row.deadline)
  },
  {
    title: '操作',
    key: 'actions',
    width: 180,
    render: (row) => h(NSpace, null, {
      default: () => [
        h(NButton, { size: 'small', onClick: () => handleEdit(row) }, { default: () => '编辑' }),
        h(NButton, { 
          size: 'small', 
          type: 'success',
          disabled: row.status === 'closed',
          onClick: () => handleComplete(row.id) 
        }, { default: () => '完成' }),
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
    normal: 'success',
    abnormal: 'warning',
    timeout: 'error',
    closed: 'default',
    pending_review: 'info'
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

function handleAdd() {
  isEdit.value = false
  formData.value = {
    name: '',
    description: '',
    responsiblePersonId: '',
    responsiblePersonName: '',
    shiftId: '',
    shiftName: '',
    status: 'normal' as EntityStatus,
    riskLevel: 'low' as RiskLevel,
    deadline: null as number | null,
    bedNumber: '',
    patientName: ''
  }
  drawerVisible.value = true
}

function handleEdit(row: HandoverItem) {
  isEdit.value = true
  formData.value = {
    name: row.name,
    description: row.description,
    responsiblePersonId: row.responsiblePersonId,
    responsiblePersonName: row.responsiblePersonName,
    shiftId: row.shiftId,
    shiftName: row.shiftName,
    status: row.status as EntityStatus,
    riskLevel: row.riskLevel as RiskLevel,
    deadline: new Date(row.deadline).getTime() as number | null,
    bedNumber: row.bedNumber,
    patientName: row.patientName
  }
  currentEditId.value = row.id
  drawerVisible.value = true
}

const currentEditId = ref('')

async function handleDelete(id: string) {
  await handoverStore.remove(id)
  message.success('删除成功')
}

async function handleComplete(id: string) {
  await handoverStore.complete(id)
  message.success('已完成')
}

async function handleBatchReview() {
  if (selectedKeys.value.length === 0) return
  
  await handoverStore.batchUpdate(
    selectedKeys.value.map(id => ({
      id,
      data: { status: 'closed' as EntityStatus }
    }))
  )
  selectedKeys.value = []
  message.success('批量复核成功')
}

async function handleSubmit() {
  try {
    await formRef.value?.validate()
    submitting.value = true
    
    const data = {
      ...formData.value,
      deadline: formData.value.deadline ? new Date(formData.value.deadline).toISOString() : new Date().toISOString(),
      completedAt: null,
      priority: 0
    }
    
    if (isEdit.value) {
      await handoverStore.update(currentEditId.value, data)
      message.success('更新成功')
    } else {
      await handoverStore.create(data)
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
  handoverStore.fetchAll()
})
</script>

<style scoped>
.handover-page {
  padding: 0;
}
</style>
