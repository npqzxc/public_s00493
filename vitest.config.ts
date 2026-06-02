import { defineConfig } from 'vitest/config'
import vue from '@vitejs/plugin-vue'
import { resolve } from 'path'

export default defineConfig({
  plugins: [vue()],
  test: {
    globals: true,
    environment: 'jsdom',
    setupFiles: [resolve(__dirname, 'tests/setup.ts')],
    include: ['tests/**/*.test.{ts,tsx,js,jsx,vue}']
  },
  resolve: {
    alias: {
      '@': resolve(__dirname, 'src')
    }
  }
})