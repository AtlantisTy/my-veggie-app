// src/main.ts
import { createSSRApp } from 'vue'
import App from './App.vue'
// import uviewPlus from 'uview-plus'

export function createApp() {
  const app = createSSRApp(App)

  // // 使用 uView Plus
  // app.use(uviewPlus)

  return {
    app
  }
}