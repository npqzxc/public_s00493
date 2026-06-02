<template>
  <div class="overtime-record-page">
    <n-card title="加班记录管理">
      <template #header-extra>
        <n-space>
          <n-button
            type="primary"
            @click="handleAdd"
          >
            新增加班记录
          </n-button>
        </n-space>
      </template>

      <n-data-table
        :columns="columns"
        :data="records"
        :loading="loading"
        :row-key="(row: OvertimeRecord) => row.id"
      />
    </n-card>

    <DetailDrawer
      v-model:visible="drawerVisible"
      :title="isEdit ? '编辑加班记录' : '新增加班记录'"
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
          label="员工姓名"
          path="staffName"
        >
          <n-input
            v-model:value="formData.staffName"
            placeholder="请输入员工姓名"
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
          label="加班时长"
          path="overtimeHours"
        >
          <n-input-number
            v-model:value="formData.overtimeHours"
            :min="0.5"
            :step="0.5"
          >
            <template #suffix>
              小时
            </template>
          </n-input-number>
        </n-form-item>
        <n-form-item
          label="加班日期"
          path="overtimeDate"
        >
          <n-date-picker
            v-model:value="formData.overtimeDate"
            type="date"
          />
        </n-form-item>
        <n-form-item
          label="原因"
          path="reason"
        >
          <n-input
            v-model:value="formData.reason"
            type="textarea"
            placeholder="请输入原因"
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
  NInputNumber,
  NSelect,
  NDatePicker,
  NTag,
  NPopconfirm,
  useMessage
} from 'naive-ui'
import type { DataTableColumns, FormInst, FormRules } from 'naive-ui'
import { DetailDrawer } from '@/components'
import { useOvertimeRecordStore } from '@/stores'
import { getStatusLabel, formatDisplayDate } from '@/utils'
import type { OvertimeRecord, RiskLevel, EntityStatus } from '@/types'

const message = useMessage()
const overtimeStore = useOvertimeRecordStore()

const records = computed(() => overtimeStore.records)
const loading = computed(() => overtimeStore.loading)

const drawerVisible = ref(false)
const isEdit = ref(false)
const submitting = ref(false)
const formRef = ref<FormInst | null>(null)

const formData = ref({
  staffId: '',
  staffName: '',
  shiftId: '',
  shiftName: '',
  overtimeHours: 1,
  overtimeDate: null as number | null,
  reason: '',
  status: 'normal' as EntityStatus,
  riskLevel: 'low' as RiskLevel
})

const rules: FormRules = {
  staffName: { required: true, message: '请输入员工姓名', trigger: 'blur' },
  overtimeHours: { required: true, type: 'number', message: '请输入加班时长', trigger: 'blur' }
}

const statusOptions = [
  { label: '正常', value: 'normal' },
  { label: '异常', value: 'abnormal' },
  { label: '已关闭', value: 'closed' },
  { label: '待复核', value: 'pending_review' }
]

const riskLevelOptions = [
  { label: '低风险', value: 'low' },
  { label: '中风险', value: 'medium' },
  { label: '高风险', value: 'high' },
  { label: '严重', value: 'critical' }
]

const columns: DataTableColumns<OvertimeRecord> = [
  { title: '员工姓名', key: 'staffName', width: 100 },
  { title: '班次', key: 'shiftName', width: 100 },
  {
    title: '加班时长',
    key: 'overtimeHours',
    width: 100,
    render: (row) => `${row.overtimeHours}h`
  },
  {
    title: '加班日期',
    key: 'overtimeDate',
    width: 120,
    render: (row) => formatDisplayDate(row.overtimeDate)
  },
  { title: '原因', key: 'reason', width: 150 },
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
    title: '操作',
    key: 'actions',
    width: 200,
    render: (row) => h(NSpace, null, {
      default: () => [
        h(NButton, { size: 'small', onClick: () => handleEdit(row) }, { default: () => '编辑' }),
        h(NButton, { 
          size: 'small', 
          type: 'success',
          disabled: row.status === 'closed',
          onClick: () => handleApprove(row.id) 
        }, { default: () => '批准' }),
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
    staffId: '',
    staffName: '',
    shiftId: '',
    shiftName: '',
    overtimeHours: 1,
    overtimeDate: null as number | null,
    reason: '',
    status: 'normal' as EntityStatus,
    riskLevel: 'low' as RiskLevel
  }
  drawerVisible.value = true
}

function handleEdit(row: OvertimeRecord) {
  isEdit.value = true
  formData.value = {
    staffId: row.staffId,
    staffName: row.staffName,
    shiftId: row.shiftId,
    shiftName: row.shiftName,
    overtimeHours: row.overtimeHours,
    overtimeDate: new Date(row.overtimeDate).getTime() as number | null,
    reason: row.reason,
    status: row.status as EntityStatus,
    riskLevel: row.riskLevel as RiskLevel
  }
  currentEditId.value = row.id
  drawerVisible.value = true
}

const currentEditId = ref('')

async function handleDelete(id: string) {
  await overtimeStore.remove(id)
  message.success('删除成功')
}

async function handleApprove(id: string) {
  await overtimeStore.approve(id, '当前用户')
  message.success('已批准')
}

async function handleSubmit() {
  try {
    await formRef.value?.validate()
    submitting.value = true
    
    const data = {
      ...formData.value,
      overtimeDate: formData.value.overtimeDate ? new Date(formData.value.overtimeDate).toISOString() : new Date().toISOString(),
      approvedAt: null,
      approvedBy: null
    }
    
    if (isEdit.value) {
      await overtimeStore.update(currentEditId.value, data)
      message.success('更新成功')
    } else {
      await overtimeStore.create(data)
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
  overtimeStore.fetchAll()
})
</script>

<style scoped>
.overtime-record-page {
  padding: 0;
}
</style>
