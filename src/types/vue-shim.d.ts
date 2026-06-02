export * from './index'

declare module 'naive-ui' {
  export interface MessageOptions {
    duration?: number
    closable?: boolean
  }
}
