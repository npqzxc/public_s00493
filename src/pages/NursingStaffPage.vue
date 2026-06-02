<template>
  <div class="nursing-staff-page">
    <n-card title="护理人员管理">
      <template #header-extra>
        <n-space>
          <n-button
            type="primary"
            @click="handleAdd"
          >
            新增人员
          </n-button>
        </n-space>
      </template>

      <n-data-table
        :columns="columns"
        :data="staffList"
        :loading="loading"
        :row-key="(row: NursingStaff) => row.id"
      />
    </n-card>

    <DetailDrawer
      v-model:visible="drawerVisible"
      :title="isEdit ? '编辑人员' : '新增人员'"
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
          label="工号"
          path="employeeId"
        >
          <n-input
            v-model:value="formData.employeeId"
            placeholder="请输入工号"
          />
        </n-form-item>
        <n-form-item
          label="姓名"
          path="name"
        >
          <n-input
            v-model:value="formData.name"
            placeholder="请输入姓名"
          />
        </n-form-item>
        <n-form-item
          label="科室"
          path="department"
        >
          <n-input
            v-model:value="formData.department"
            placeholder="请输入科室"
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
          label="夜班次数"
          path="nightShiftCount"
        >
          <n-input-number
            v-model:value="formData.nightShiftCount"
            :min="0"
          />
        </n-form-item>
        <n-form-item
          label="加班时长"
          path="overtimeHours"
        >
          <n-input-number
            v-model:value="formData.overtimeHours"
            :min="0"
          />
        </n-form-item>
        <n-form-item
          label="连续夜班"
          path="consecutiveNightShifts"
        >
          <n-input-number
            v-model:value="formData.consecutiveNightShifts"
            :min="0"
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
          label="技能标签"
          path="skills"
        >
          <n-dynamic-tags v-model:value="formData.skills" />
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
  NDynamicTags,
  NTag,
  NPopconfirm,
  useMessage
} from 'naive-ui'
import type { DataTableColumns, FormInst, FormRules } from 'naive-ui'
import { DetailDrawer } from '@/components'
import { useNursingStaffStore } from '@/stores'
import { getStatusLabel } from '@/utils'
import type { NursingStaff, RiskLevel } from '@/types'

const message = useMessage()
const staffStore = useNursingStaffStore()

const staffList = computed(() => staffStore.staffList)
const loading = computed(() => staffStore.loading)

const drawerVisible = ref(false)
const isEdit = ref(false)
const submitting = ref(false)
const formRef = ref<FormInst | null>(null)

const formData = ref({
  employeeId: '',
  name: '',
  department: '',
  status: 'available' as NursingStaff['status'],
  nightShiftCount: 0,
  overtimeHours: 0,
  consecutiveNightShifts: 0,
  riskLevel: 'low' as RiskLevel,
  skills: [] as string[],
  currentShiftId: null as string | null,
  lastNightShiftDate: null as string | null
})

const rules: FormRules = {
  employeeId: { required: true, message: '请输入工号', trigger: 'blur' },
  name: { required: true, message: '请输入姓名', trigger: 'blur' },
  department: { required: true, message: '请输入科室', trigger: 'blur' }
}

const statusOptions = [
  { label: '可用', value: 'available' },
  { label: '值班中', value: 'on_duty' },
  { label: '休息', value: 'off_duty' },
  { label: '请假', value: 'leave' },
  { label: '病假', value: 'sick' }
]

const riskLevelOptions = [
  { label: '低风险', value: 'low' },
  { label: '中风险', value: 'medium' },
  { label: '高风险', value: 'high' },
  { label: '严重', value: 'critical' }
]

const columns: DataTableColumns<NursingStaff> = [
  { title: '工号', key: 'employeeId', width: 100 },
  { title: '姓名', key: 'name', width: 100 },
  { title: '科室', key: 'department', width: 100 },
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
    title: '夜班次数',
    key: 'nightShiftCount',
    width: 80
  },
  {
    title: '加班时长',
    key: 'overtimeHours',
    width: 80,
    render: (row) => `${row.overtimeHours}h`
  },
  {
    title: '连续夜班',
    key: 'consecutiveNightShifts',
    width: 80,
    render: (row) => h(
      NTag,
      { type: row.consecutiveNightShifts >= 3 ? 'error' : 'default', size: 'small' },
      { default: () => `${row.consecutiveNightShifts}天` }
    )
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
    title: '操作',
    key: 'actions',
    width: 150,
    render: (row) => h(NSpace, null, {
      default: () => [
        h(NButton, { size: 'small', onClick: () => handleEdit(row) }, { default: () => '编辑' }),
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
    available: 'success',
    on_duty: 'info',
    off_duty: 'default',
    leave: 'warning',
    sick: 'error'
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
    employeeId: '',
    name: '',
    department: '',
    status: 'available' as NursingStaff['status'],
    nightShiftCount: 0,
    overtimeHours: 0,
    consecutiveNightShifts: 0,
    riskLevel: 'low' as RiskLevel,
    skills: [] as string[],
    currentShiftId: null as string | null,
    lastNightShiftDate: null as string | null
  }
  drawerVisible.value = true
}

function handleEdit(row: NursingStaff) {
  isEdit.value = true
  formData.value = {
    employeeId: row.employeeId,
    name: row.name,
    department: row.department,
    status: row.status as NursingStaff['status'],
    nightShiftCount: row.nightShiftCount,
    overtimeHours: row.overtimeHours,
    consecutiveNightShifts: row.consecutiveNightShifts,
    riskLevel: row.riskLevel as RiskLevel,
    skills: (row.skills || []) as string[],
    currentShiftId: row.currentShiftId as string | null,
    lastNightShiftDate: row.lastNightShiftDate as string | null
  }
  currentEditId.value = row.id
  drawerVisible.value = true
}

const currentEditId = ref('')

async function handleDelete(id: string) {
  await staffStore.remove(id)
  message.success('删除成功')
}

async function handleSubmit() {
  try {
    await formRef.value?.validate()
    submitting.value = true
    
    if (isEdit.value) {
      await staffStore.update(currentEditId.value, formData.value)
      message.success('更新成功')
    } else {
      await staffStore.create(formData.value)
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
  staffStore.fetchAll()
})
</script>

<style scoped>
.nursing-staff-page {
  padding: 0;
}
</style>
