import { createRouter, createWebHistory } from 'vue-router'
import type { RouteRecordRaw } from 'vue-router'

const routes: RouteRecordRaw[] = [
  {
    path: '/',
    component: () => import('@/layouts/MainLayout.vue'),
    children: [
      {
        path: '',
        name: 'overview',
        component: () => import('@/pages/OverviewPage.vue'),
        meta: { title: '场景总览' }
      },
      {
        path: 'shifts',
        name: 'shifts',
        component: () => import('@/pages/ShiftTemplatePage.vue'),
        meta: { title: '班次模板管理' }
      },
      {
        path: 'staff',
        name: 'staff',
        component: () => import('@/pages/NursingStaffPage.vue'),
        meta: { title: '护理人员管理' }
      },
      {
        path: 'handover',
        name: 'handover',
        component: () => import('@/pages/HandoverPage.vue'),
        meta: { title: '交接事项管理' }
      },
      {
        path: 'tasks',
        name: 'tasks',
        component: () => import('@/pages/BedsideTaskPage.vue'),
        meta: { title: '床旁任务管理' }
      },
      {
        path: 'gaps',
        name: 'gaps',
        component: () => import('@/pages/GapApplicationPage.vue'),
        meta: { title: '缺口申请管理' }
      },
      {
        path: 'overtime',
        name: 'overtime',
        component: () => import('@/pages/OvertimeRecordPage.vue'),
        meta: { title: '加班记录管理' }
      },
      {
        path: 'alerts',
        name: 'alerts',
        component: () => import('@/pages/RiskAlertPage.vue'),
        meta: { title: '风险提醒管理' }
      },
      {
        path: 'settings',
        name: 'settings',
        component: () => import('@/pages/SettingsPage.vue'),
        meta: { title: '系统设置' }
      }
    ]
  }
]

const router = createRouter({
  history: createWebHistory(),
  routes
})

export default router
