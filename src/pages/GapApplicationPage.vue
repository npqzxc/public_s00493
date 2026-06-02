<template>
  <div class="gap-application-page">
    <n-card title="缺口申请管理">
      <template #header-extra>
        <n-space>
          <n-button
            type="primary"
            @click="handleAdd"
          >
            新增缺口申请
          </n-button>
        </n-space>
      </template>

      <n-data-table
        :columns="columns"
        :data="applications"
        :loading="loading"
        :row-key="(row: GapApplication) => row.id"
      />
    </n-card>

    <DetailDrawer
      v-model:visible="drawerVisible"
      :title="isEdit ? '编辑缺口申请' : '新增缺口申请'"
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
          label="申请名称"
          path="name"
        >
          <n-input
            v-model:value="formData.name"
            placeholder="请输入申请名称"
          />
        </n-form-item>
        <n-form-item
          label="班次"
          path="shiftTemplateName"
        >
          <n-input
            v-model:value="formData.shiftTemplateName"
            placeholder="请输入班次名称"
          />
        </n-form-item>
        <n-form-item
          label="缺口日期"
          path="gapDate"
        >
          <n-date-picker
            v-model:value="formData.gapDate"
            type="date"
          />
        </n-form-item>
        <n-form-item
          label="缺口人数"
          path="gapCount"
        >
          <n-input-number
            v-model:value="formData.gapCount"
            :min="1"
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
          label="申请人"
          path="applicantName"
        >
          <n-input
            v-model:value="formData.applicantName"
            placeholder="请输入申请人姓名"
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
  NInputNumber,
  NSelect,
  NDatePicker,
  NTag,
  NPopconfirm,
  useMessage
} from 'naive-ui'
import type { DataTableColumns, FormInst, FormRules } from 'naive-ui'
import { DetailDrawer } from '@/components'
import { useGapApplicationStore } from '@/stores'
import { getStatusLabel, formatDisplayDate } from '@/utils'
import type { GapApplication, EntityStatus } from '@/types'

const message = useMessage()
const gapStore = useGapApplicationStore()

const applications = computed(() => gapStore.applications)
const loading = computed(() => gapStore.loading)

const drawerVisible = ref(false)
const isEdit = ref(false)
const submitting = ref(false)
const formRef = ref<FormInst | null>(null)

const formData = ref({
  name: '',
  shiftTemplateId: '',
  shiftTemplateName: '',
  gapDate: null as number | null,
  gapCount: 1,
  reason: '',
  applicantId: '',
  applicantName: '',
  status: 'normal' as EntityStatus,
  notes: ''
})

const rules: FormRules = {
  name: { required: true, message: '请输入申请名称', trigger: 'blur' },
  shiftTemplateName: { required: true, message: '请输入班次名称', trigger: 'blur' },
  gapCount: { required: true, type: 'number', message: '请输入缺口人数', trigger: 'blur' }
}

const statusOptions = [
  { label: '正常', value: 'normal' },
  { label: '异常', value: 'abnormal' },
  { label: '已关闭', value: 'closed' },
  { label: '待复核', value: 'pending_review' }
]

const columns: DataTableColumns<GapApplication> = [
  { title: '申请名称', key: 'name', width: 150 },
  { title: '班次', key: 'shiftTemplateName', width: 100 },
  {
    title: '缺口日期',
    key: 'gapDate',
    width: 120,
    render: (row) => formatDisplayDate(row.gapDate)
  },
  {
    title: '缺口人数',
    key: 'gapCount',
    width: 80,
    render: (row) => `${row.gapCount}人`
  },
  { title: '申请人', key: 'applicantName', width: 80 },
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

function handleAdd() {
  isEdit.value = false
  formData.value = {
    name: '',
    shiftTemplateId: '',
    shiftTemplateName: '',
    gapDate: null as number | null,
    gapCount: 1,
    reason: '',
    applicantId: '',
    applicantName: '',
    status: 'normal' as EntityStatus,
    notes: ''
  }
  drawerVisible.value = true
}

function handleEdit(row: GapApplication) {
  isEdit.value = true
  formData.value = {
    name: row.name,
    shiftTemplateId: row.shiftTemplateId,
    shiftTemplateName: row.shiftTemplateName,
    gapDate: new Date(row.gapDate).getTime() as number | null,
    gapCount: row.gapCount,
    reason: row.reason,
    applicantId: row.applicantId,
    applicantName: row.applicantName,
    status: row.status as EntityStatus,
    notes: row.notes
  }
  currentEditId.value = row.id
  drawerVisible.value = true
}

const currentEditId = ref('')

async function handleDelete(id: string) {
  await gapStore.remove(id)
  message.success('删除成功')
}

async function handleApprove(id: string) {
  await gapStore.approve(id, '当前用户')
  message.success('已批准')
}

async function handleSubmit() {
  try {
    await formRef.value?.validate()
    submitting.value = true
    
    const data = {
      ...formData.value,
      gapDate: formData.value.gapDate ? new Date(formData.value.gapDate).toISOString() : new Date().toISOString(),
      approvedAt: null,
      approvedBy: null
    }
    
    if (isEdit.value) {
      await gapStore.update(currentEditId.value, data)
      message.success('更新成功')
    } else {
      await gapStore.create(data)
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
  gapStore.fetchAll()
})
</script>

<style scoped>
.gap-application-page {
  padding: 0;
}
</style>
