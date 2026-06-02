<template>
  <n-drawer
    :show="visible"
    :width="width"
    placement="right"
    @update:show="(val: boolean) => emit('update:visible', val)"
  >
    <n-drawer-content
      :title="title"
      closable
    >
      <n-spin :show="loading">
        <slot />
      </n-spin>
      
      <template #footer>
        <n-space>
          <n-button @click="handleCancel">
            取消
          </n-button>
          <n-button
            type="primary"
            :loading="confirming"
            @click="handleConfirm"
          >
            {{ confirmText }}
          </n-button>
        </n-space>
      </template>
    </n-drawer-content>
  </n-drawer>
</template>

<script setup lang="ts">
import { NDrawer, NDrawerContent, NButton, NSpace, NSpin } from 'naive-ui'

defineProps<{
  visible: boolean
  title: string
  width?: number
  loading?: boolean
  confirming?: boolean
  confirmText?: string
}>()

const emit = defineEmits<{
  'update:visible': [value: boolean]
  confirm: []
  cancel: []
}>()

function handleCancel() {
  emit('update:visible', false)
  emit('cancel')
}

function handleConfirm() {
  emit('confirm')
}
</script>
