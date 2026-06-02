<template>
  <div class="settings-page">
    <n-card title="系统设置">
      <n-tabs type="line">
        <n-tab-pane
          name="data"
          tab="数据管理"
        >
          <n-space
            vertical
            size="large"
          >
            <n-card
              title="数据重置"
              size="small"
            >
              <n-p>重置数据库将清除所有数据并恢复到初始状态。</n-p>
              <n-button
                type="warning"
                :loading="resetting"
                @click="handleResetData"
              >
                重置数据
              </n-button>
            </n-card>
            
            <n-card
              title="数据导出"
              size="small"
            >
              <n-p>导出当前所有数据为JSON文件。</n-p>
              <n-button
                type="primary"
                :loading="exporting"
                @click="handleExportData"
              >
                导出数据
              </n-button>
            </n-card>
            
            <n-card
              title="数据导入"
              size="small"
            >
              <n-p>从JSON文件导入数据。</n-p>
              <n-upload
                :custom-request="handleImportData"
                :show-file-list="false"
                accept=".json"
              >
                <n-button
                  type="info"
                  :loading="importing"
                >
                  导入数据
                </n-button>
              </n-upload>
            </n-card>
          </n-space>
        </n-tab-pane>
        
        <n-tab-pane
          name="rules"
          tab="业务规则"
        >
          <n-space
            vertical
            size="large"
          >
            <n-card
              title="夜班连续限制"
              size="small"
            >
              <n-form-item label="最大连续夜班天数">
                <n-input-number
                  v-model:value="rules.maxConsecutiveNights"
                  :min="1"
                  :max="7"
                />
              </n-form-item>
              <n-p depth="3">
                连续夜班超过此阈值时，系统将自动发出风险提醒，除非手动标记为临时支援。
              </n-p>
            </n-card>
            
            <n-card
              title="加班预警阈值"
              size="small"
            >
              <n-form-item label="加班预警阈值（小时）">
                <n-input-number
                  v-model:value="rules.overtimeWarningThreshold"
                  :min="10"
                  :max="100"
                />
              </n-form-item>
              <n-form-item label="加班严重阈值（小时）">
                <n-input-number
                  v-model:value="rules.overtimeCriticalThreshold"
                  :min="20"
                  :max="150"
                />
              </n-form-item>
              <n-p depth="3">
                近30天加班时长超过预警阈值时发出警告，超过严重阈值时发出严重警告。
              </n-p>
            </n-card>
            
            <n-card
              title="关键岗位规则"
              size="small"
            >
              <n-p>
                关键岗位每个班次必须至少一人覆盖，缺口自动进入协调队列。
              </n-p>
            </n-card>
            
            <n-card
              title="交接事项排序规则"
              size="small"
            >
              <n-p>
                交接事项按风险等级、截止时间和负责班次计算优先级排序。
              </n-p>
              <n-list>
                <n-list-item>风险等级：低(1分)、中(2分)、高(3分)、严重(4分)，乘以25</n-list-item>
                <n-list-item>时间紧迫度：已超时(40分)、2小时内(30分)、6小时内(20分)、其他(10分)</n-list-item>
                <n-list-item>班次状态：待复核(20分)、异常(15分)、其他(5分)</n-list-item>
              </n-list>
            </n-card>
          </n-space>
        </n-tab-pane>
        
        <n-tab-pane
          name="about"
          tab="关于"
        >
          <n-card
            title="护理站缺口排班白板"
            size="small"
          >
            <n-descriptions :column="1">
              <n-descriptions-item label="版本">
                1.0.0
              </n-descriptions-item>
              <n-descriptions-item label="技术栈">
                Vue 3 + TypeScript + Vite + Naive UI
              </n-descriptions-item>
              <n-descriptions-item label="数据存储">
                IndexedDB
              </n-descriptions-item>
              <n-descriptions-item label="项目定位">
                面向"护理站班次缺口与交接事项运营"的交互式业务工具
              </n-descriptions-item>
            </n-descriptions>
            
            <n-divider />
            
            <n-h3>核心功能</n-h3>
            <n-list>
              <n-list-item>场景总览区：围绕"识别班次缺口"处理班次模板</n-list-item>
              <n-list-item>候选项编排区：围绕"分配交接事项"处理护理人员</n-list-item>
              <n-list-item>异常高亮队列：围绕"调整夜班人手"处理交接事项</n-list-item>
              <n-list-item>详情侧栏：围绕"统计加班负荷"处理床旁任务</n-list-item>
              <n-list-item>规则预览面板：沉淀重点床位相关数据和记录</n-list-item>
              <n-list-item>批量操作区：沉淀交接本相关数据和记录</n-list-item>
              <n-list-item>本地 seed 重置页：沉淀床旁任务相关数据和记录</n-list-item>
            </n-list>
            
            <n-divider />
            
            <n-h3>目标用户</n-h3>
            <n-list>
              <n-list-item>护理站长</n-list-item>
              <n-list-item>排班协调员</n-list-item>
              <n-list-item>夜班负责人</n-list-item>
            </n-list>
          </n-card>
        </n-tab-pane>
      </n-tabs>
    </n-card>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import {
  NCard,
  NTabs,
  NTabPane,
  NSpace,
  NP,
  NButton,
  NUpload,
  NFormItem,
  NInputNumber,
  NDescriptions,
  NDescriptionsItem,
  NDivider,
  NH3,
  NList,
  NListItem,
  useMessage,
  useDialog
} from 'naive-ui'
import type { UploadCustomRequestOptions } from 'naive-ui'
import { resetDatabase, exportAllData, importAllData } from '@/data'

const message = useMessage()
const dialog = useDialog()

const resetting = ref(false)
const exporting = ref(false)
const importing = ref(false)

const rules = ref({
  maxConsecutiveNights: 3,
  overtimeWarningThreshold: 40,
  overtimeCriticalThreshold: 60
})

function handleResetData() {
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
        setTimeout(() => {
          window.location.reload()
        }, 1000)
      } catch (error) {
        message.error('重置失败')
        console.error(error)
      } finally {
        resetting.value = false
      }
    }
  })
}

async function handleExportData() {
  exporting.value = true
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
  } finally {
    exporting.value = false
  }
}

async function handleImportData({ file }: UploadCustomRequestOptions) {
  importing.value = true
  try {
    const text = await file.file?.text()
    if (!text) {
      throw new Error('文件内容为空')
    }
    const data = JSON.parse(text)
    await importAllData(data)
    message.success('数据已导入')
    setTimeout(() => {
      window.location.reload()
    }, 1000)
  } catch (error) {
    message.error('导入失败，请检查文件格式')
    console.error(error)
  } finally {
    importing.value = false
  }
}
</script>

<style scoped>
.settings-page {
  padding: 0;
}
</style>
