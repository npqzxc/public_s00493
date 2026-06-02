import { createApp } from 'vue'
import { createPinia } from 'pinia'
import naive from 'naive-ui'
import App from './App.vue'
import router from './router'
import { initializeDatabase } from './data'

const app = createApp(App)

app.use(createPinia())
app.use(router)
app.use(naive)

initializeDatabase().then(() => {
  app.mount('#app')
})
