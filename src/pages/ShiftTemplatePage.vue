<template>
  <div class="shift-template-page">
    <n-card title="班次模板管理">
      <template #header-extra>
        <n-space>
          <n-button
            type="primary"
            @click="handleAdd"
          >
            新增班次
          </n-button>
        </n-space>
      </template>

      <n-data-table
        :columns="columns"
        :data="shiftTemplates"
        :loading="loading"
        :row-key="(row: ShiftTemplate) => row.id"
      />
    </n-card>

    <DetailDrawer
      v-model:visible="drawerVisible"
      :title="isEdit ? '编辑班次' : '新增班次'"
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
          label="班次编号"
          path="code"
        >
          <n-input
            v-model:value="formData.code"
            placeholder="请输入班次编号"
          />
        </n-form-item>
        <n-form-item
          label="班次名称"
          path="name"
        >
          <n-input
            v-model:value="formData.name"
            placeholder="请输入班次名称"
          />
        </n-form-item>
        <n-form-item
          label="班次类型"
          path="shiftType"
        >
          <n-select
            v-model:value="formData.shiftType"
            :options="shiftTypeOptions"
          />
        </n-form-item>
        <n-form-item
          label="开始时间"
          path="startTime"
        >
          <n-time-picker
            v-model:value="formData.startTime as any"
            format="HH:mm"
          />
        </n-form-item>
        <n-form-item
          label="结束时间"
          path="endTime"
        >
          <n-time-picker
            v-model:value="formData.endTime as any"
            format="HH:mm"
          />
        </n-form-item>
        <n-form-item
          label="需求数量"
          path="requiredStaffCount"
        >
          <n-input-number
            v-model:value="formData.requiredStaffCount"
            :min="1"
          />
        </n-form-item>
        <n-form-item
          label="当前数量"
          path="currentStaffCount"
        >
          <n-input-number
            v-model:value="formData.currentStaffCount"
            :min="0"
          />
        </n-form-item>
        <n-form-item
          label="关键岗位"
          path="keyPosition"
        >
          <n-switch v-model:value="formData.keyPosition" />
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
  NTimePicker,
  NSwitch,
  NTag,
  NPopconfirm,
  useMessage
} from 'naive-ui'
import type { DataTableColumns, FormInst, FormRules } from 'naive-ui'
import { DetailDrawer } from '@/components'
import { useShiftTemplateStore } from '@/stores'
import { getShiftTypeLabel, getStatusLabel } from '@/utils'
import type { ShiftTemplate, ShiftType, EntityStatus } from '@/types'

const message = useMessage()
const shiftStore = useShiftTemplateStore()

const shiftTemplates = computed(() => shiftStore.shiftTemplates)
const loading = computed(() => shiftStore.loading)

const drawerVisible = ref(false)
const isEdit = ref(false)
const submitting = ref(false)
const formRef = ref<FormInst | null>(null)

const formData = ref({
  code: '',
  name: '',
  shiftType: 'day' as ShiftType,
  startTime: null as string | null,
  endTime: null as string | null,
  requiredStaffCount: 1,
  currentStaffCount: 0,
  keyPosition: false,
  description: '',
  status: 'normal' as EntityStatus
})

const rules: FormRules = {
  code: { required: true, message: '请输入班次编号', trigger: 'blur' },
  name: { required: true, message: '请输入班次名称', trigger: 'blur' },
  shiftType: { required: true, message: '请选择班次类型', trigger: 'change' },
  requiredStaffCount: { required: true, type: 'number', message: '请输入需求数量', trigger: 'blur' }
}

const shiftTypeOptions = [
  { label: '白班', value: 'day' },
  { label: '夜班', value: 'night' },
  { label: '晚班', value: 'evening' }
]

const columns: DataTableColumns<ShiftTemplate> = [
  { title: '编号', key: 'code', width: 100 },
  { title: '名称', key: 'name', width: 120 },
  {
    title: '类型',
    key: 'shiftType',
    width: 80,
    render: (row) => getShiftTypeLabel(row.shiftType)
  },
  {
    title: '时间',
    key: 'time',
    width: 120,
    render: (row) => `${row.startTime} - ${row.endTime}`
  },
  {
    title: '人员',
    key: 'staff',
    width: 100,
    render: (row) => `${row.currentStaffCount}/${row.requiredStaffCount}`
  },
  {
    title: '状态',
    key: 'status',
    width: 100,
    render: (row) => h(
      NTag,
      { type: getStatusTagType(row.status), size: 'small' },
      { default: () => getStatusLabel(row.status) }
    )
  },
  {
    title: '关键岗位',
    key: 'keyPosition',
    width: 80,
    render: (row) => h(
      NTag,
      { type: row.keyPosition ? 'error' : 'default', size: 'small' },
      { default: () => row.keyPosition ? '是' : '否' }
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

function handleAdd() {
  isEdit.value = false
  formData.value = {
    code: '',
    name: '',
    shiftType: 'day' as ShiftType,
    startTime: null as string | null,
    endTime: null as string | null,
    requiredStaffCount: 1,
    currentStaffCount: 0,
    keyPosition: false,
    description: '',
    status: 'normal' as EntityStatus
  }
  drawerVisible.value = true
}

function handleEdit(row: ShiftTemplate) {
  isEdit.value = true
  formData.value = {
    code: row.code,
    name: row.name,
    shiftType: row.shiftType as ShiftType,
    startTime: null as string | null,
    endTime: null as string | null,
    requiredStaffCount: row.requiredStaffCount,
    currentStaffCount: row.currentStaffCount,
    keyPosition: row.keyPosition,
    description: row.description,
    status: row.status as EntityStatus
  }
  currentEditId.value = row.id
  drawerVisible.value = true
}

const currentEditId = ref('')

async function handleDelete(id: string) {
  await shiftStore.remove(id)
  message.success('删除成功')
}

async function handleSubmit() {
  try {
    await formRef.value?.validate()
    submitting.value = true
    
    const data = {
      ...formData.value,
      startTime: formData.value.startTime || '08:00',
      endTime: formData.value.endTime || '16:00'
    }
    
    if (isEdit.value) {
      await shiftStore.update(currentEditId.value, data)
      message.success('更新成功')
    } else {
      await shiftStore.create(data)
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
  shiftStore.fetchAll()
})
</script>

<style scoped>
.shift-template-page {
  padding: 0;
}
</style>
