<template>
  <n-layout
    has-sider
    style="height: 100vh"
  >
    <n-layout-sider
      bordered
      collapse-mode="width"
      :collapsed-width="64"
      :width="240"
      :collapsed="collapsed"
      show-trigger
      @collapse="collapsed = true"
      @expand="collapsed = false"
    >
      <div class="logo">
        <span v-if="!collapsed">护理站缺口排班白板</span>
        <span v-else>护理</span>
      </div>
      <n-menu
        :collapsed="collapsed"
        :collapsed-width="64"
        :collapsed-icon-size="22"
        :options="menuOptions"
        :value="currentKey"
        @update:value="handleMenuSelect"
      />
    </n-layout-sider>
    
    <n-layout>
      <n-layout-header
        bordered
        style="height: 60px; padding: 0 16px; display: flex; align-items: center; justify-content: space-between"
      >
        <n-breadcrumb>
          <n-breadcrumb-item>首页</n-breadcrumb-item>
          <n-breadcrumb-item>{{ currentPageTitle }}</n-breadcrumb-item>
        </n-breadcrumb>
        
        <n-space align="center">
          <n-button
            :loading="resetting"
            @click="handleResetSeed"
          >
            重置数据
          </n-button>
          <n-button @click="handleExport">
            导出数据
          </n-button>
        </n-space>
      </n-layout-header>
      
      <n-layout-content style="padding: 16px; background: #f5f7fa">
        <router-view />
      </n-layout-content>
    </n-layout>
  </n-layout>
</template>

<script setup lang="ts">
import { ref, computed, h } from 'vue'
import { useRouter, useRoute } from 'vue-router'
import {
  NLayout,
  NLayoutSider,
  NLayoutHeader,
  NLayoutContent,
  NMenu,
  NBreadcrumb,
  NBreadcrumbItem,
  NButton,
  NSpace,
  useMessage,
  useDialog
} from 'naive-ui'
import {
  HomeOutline,
  CalendarOutline,
  PeopleOutline,
  SwapHorizontalOutline,
  BedOutline,
  AlertOutline,
  SettingsOutline,
  DocumentTextOutline
} from '@vicons/ionicons5'
import { resetDatabase, exportAllData } from '@/data'

const router = useRouter()
const route = useRoute()
const message = useMessage()
const dialog = useDialog()

const collapsed = ref(false)
const resetting = ref(false)

const currentKey = computed(() => route.name as string)

const currentPageTitle = computed(() => {
  const titles: Record<string, string> = {
    overview: '场景总览',
    shifts: '班次模板管理',
    staff: '护理人员管理',
    handover: '交接事项管理',
    tasks: '床旁任务管理',
    gaps: '缺口申请管理',
    overtime: '加班记录管理',
    alerts: '风险提醒管理',
    settings: '系统设置'
  }
  return titles[route.name as string] || '未知页面'
})

const menuOptions = [
  {
    label: '场景总览',
    key: 'overview',
    icon: () => h(HomeOutline)
  },
  {
    label: '班次模板',
    key: 'shifts',
    icon: () => h(CalendarOutline)
  },
  {
    label: '护理人员',
    key: 'staff',
    icon: () => h(PeopleOutline)
  },
  {
    label: '交接事项',
    key: 'handover',
    icon: () => h(SwapHorizontalOutline)
  },
  {
    label: '床旁任务',
    key: 'tasks',
    icon: () => h(BedOutline)
  },
  {
    label: '缺口申请',
    key: 'gaps',
    icon: () => h(AlertOutline)
  },
  {
    label: '加班记录',
    key: 'overtime',
    icon: () => h(DocumentTextOutline)
  },
  {
    label: '风险提醒',
    key: 'alerts',
    icon: () => h(AlertOutline)
  },
  {
    label: '系统设置',
    key: 'settings',
    icon: () => h(SettingsOutline)
  }
]

function handleMenuSelect(key: string) {
  router.push({ name: key })
}

async function handleResetSeed() {
  dialog.warning({
    title: '确认重置',
    content: '重置将清除所有数据并恢复初始状态，确定要继续吗？',
    positiveText: '确定',
    negativeText: '取消',
    onPositiveClick: async () => {
      resetting.value = true
      try {
        await resetDatabase()
        message.success('数据已重置')
        window.location.reload()
      } catch (error) {
        message.error('重置失败')
        console.error(error)
      } finally {
        resetting.value = false
      }
    }
  })
}

async function handleExport() {
  try {
    const data = await exportAllData()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `nursing-station-data-${new Date().toISOString().split('T')[0]}.json`
    a.click()
    URL.revokeObjectURL(url)
    message.success('数据已导出')
  } catch (error) {
    message.error('导出失败')
    console.error(error)
  }
}
</script>

<style scoped>
.logo {
  height: 60px;
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 16px;
  font-weight: 700;
  color: #1890ff;
  border-bottom: 1px solid #e8e8e8;
}
</style>
