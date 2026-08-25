import path from 'node:path'
import { fileURLToPath } from 'node:url'
import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig } from 'vite'

const __dirname = path.dirname(fileURLToPath(import.meta.url))

// https://vite.dev/config/
function htmlUtf8() {
  return {
    name: 'html-utf8',
    configureServer(server) {
      server.middlewares.use((req, res, next) => {
        const originalEnd = res.end.bind(res)
        res.end = (...args) => {
          const contentType = res.getHeader('Content-Type')
          if (
            typeof contentType === 'string' &&
            contentType.startsWith('text/html') &&
            !contentType.includes('charset')
          ) {
            res.setHeader('Content-Type', 'text/html; charset=utf-8')
          }
          return originalEnd(...args)
        }
        next()
      })
    },
  }
}

export default defineConfig({
  plugins: [htmlUtf8(), react(), tailwindcss()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
    },
  },
})
