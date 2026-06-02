<template>
  <div class="bedside-task-page">
    <n-card title="床旁任务管理">
      <template #header-extra>
        <n-space>
          <n-button
            type="primary"
            @click="handleAdd"
          >
            新增任务
          </n-button>
        </n-space>
      </template>

      <n-data-table
        :columns="columns"
        :data="tasks"
        :loading="loading"
        :row-key="(row: BedsideTask) => row.id"
      />
    </n-card>

    <DetailDrawer
      v-model:visible="drawerVisible"
      :title="isEdit ? '编辑任务' : '新增任务'"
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
          label="任务名称"
          path="name"
        >
          <n-input
            v-model:value="formData.name"
            placeholder="请输入任务名称"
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
          label="负责人"
          path="assignedStaffName"
        >
          <n-input
            v-model:value="formData.assignedStaffName"
            placeholder="请输入负责人姓名"
          />
        </n-form-item>
        <n-form-item
          label="任务类型"
          path="taskType"
        >
          <n-input
            v-model:value="formData.taskType"
            placeholder="请输入任务类型"
          />
        </n-form-item>
        <n-form-item
          label="时间窗口"
          path="timeWindow"
        >
          <n-space>
            <n-time-picker
              v-model:value="formData.timeStart as any"
              format="HH:mm"
              placeholder="开始时间"
            />
            <span>-</span>
            <n-time-picker
              v-model:value="formData.timeEnd as any"
              format="HH:mm"
              placeholder="结束时间"
            />
          </n-space>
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
  NTimePicker,
  NTag,
  NPopconfirm,
  useMessage
} from 'naive-ui'
import type { DataTableColumns, FormInst, FormRules } from 'naive-ui'
import { DetailDrawer } from '@/components'
import { useBedsideTaskStore } from '@/stores'
import { getStatusLabel } from '@/utils'
import type { BedsideTask, EntityStatus } from '@/types'

const message = useMessage()
const taskStore = useBedsideTaskStore()

const tasks = computed(() => taskStore.tasks)
const loading = computed(() => taskStore.loading)

const drawerVisible = ref(false)
const isEdit = ref(false)
const submitting = ref(false)
const formRef = ref<FormInst | null>(null)

const formData = ref({
  name: '',
  description: '',
  bedNumber: '',
  patientName: '',
  assignedStaffId: '',
  assignedStaffName: '',
  taskType: '',
  timeStart: null as string | null,
  timeEnd: null as string | null,
  status: 'normal' as EntityStatus,
  notes: ''
})

const rules: FormRules = {
  name: { required: true, message: '请输入任务名称', trigger: 'blur' },
  bedNumber: { required: true, message: '请输入床号', trigger: 'blur' }
}

const statusOptions = [
  { label: '正常', value: 'normal' },
  { label: '异常', value: 'abnormal' },
  { label: '超时', value: 'timeout' },
  { label: '已关闭', value: 'closed' },
  { label: '待复核', value: 'pending_review' }
]

const columns: DataTableColumns<BedsideTask> = [
  { title: '任务名称', key: 'name', width: 150 },
  { title: '床号', key: 'bedNumber', width: 80 },
  { title: '患者', key: 'patientName', width: 80 },
  { title: '负责人', key: 'assignedStaffName', width: 80 },
  { title: '任务类型', key: 'taskType', width: 100 },
  {
    title: '时间窗口',
    key: 'timeWindow',
    width: 120,
    render: (row) => `${row.timeWindow.start} - ${row.timeWindow.end}`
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

function handleAdd() {
  isEdit.value = false
  formData.value = {
    name: '',
    description: '',
    bedNumber: '',
    patientName: '',
    assignedStaffId: '',
    assignedStaffName: '',
    taskType: '',
    timeStart: null as string | null,
    timeEnd: null as string | null,
    status: 'normal' as EntityStatus,
    notes: ''
  }
  drawerVisible.value = true
}

function handleEdit(row: BedsideTask) {
  isEdit.value = true
  formData.value = {
    name: row.name,
    description: row.description,
    bedNumber: row.bedNumber,
    patientName: row.patientName,
    assignedStaffId: row.assignedStaffId,
    assignedStaffName: row.assignedStaffName,
    taskType: row.taskType,
    timeStart: null as string | null,
    timeEnd: null as string | null,
    status: row.status as EntityStatus,
    notes: row.notes
  }
  currentEditId.value = row.id
  drawerVisible.value = true
}

const currentEditId = ref('')

async function handleDelete(id: string) {
  await taskStore.remove(id)
  message.success('删除成功')
}

async function handleComplete(id: string) {
  await taskStore.complete(id)
  message.success('已完成')
}

async function handleSubmit() {
  try {
    await formRef.value?.validate()
    submitting.value = true
    
    const data = {
      ...formData.value,
      timeWindow: {
        start: formData.value.timeStart || '08:00',
        end: formData.value.timeEnd || '16:00'
      },
      completedAt: null
    }
    
    if (isEdit.value) {
      await taskStore.update(currentEditId.value, data)
      message.success('更新成功')
    } else {
      await taskStore.create(data)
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
  taskStore.fetchAll()
})
</script>

<style scoped>
.bedside-task-page {
  padding: 0;
}
</style>
