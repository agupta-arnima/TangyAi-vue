import { fileURLToPath, URL } from 'node:url'

import { defineConfig, loadEnv } from 'vite'
import vue from '@vitejs/plugin-vue'
import vueDevTools from 'vite-plugin-vue-devtools'
import tailwindcss from '@tailwindcss/vite'
import { localAdminPlugin } from './scripts/local-admin.ts'

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  const root = fileURLToPath(new URL('.', import.meta.url))
  const env = loadEnv(mode, root, '')
  return {
  server: { host: '127.0.0.1' },
  plugins: [
    vue(),
    tailwindcss(),
    vueDevTools(),
    localAdminPlugin(root, env.TANGI_ADMIN_CREDENTIALS, env.VITE_FIREBASE_PROJECT_ID, env.VITE_USE_FIREBASE_EMULATOR === 'true'),
  ],
  resolve: {
    alias: {
      '@': fileURLToPath(new URL('./src', import.meta.url)),
    },
  },
  }
})
