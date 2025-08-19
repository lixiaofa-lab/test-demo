const path = require('path')
const fs = require('fs')
import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'

export default defineConfig(({ command, mode, ssrBuild }) => {
  if (command === 'serve') {
    console.log('is serve')
  } else {
    console.log('is build')
  }
  return {
    base: '/',
    resolve: {
      extensions: ['.js', '.vue', '.json'],
      alias: {
        '@': path.resolve(__dirname, 'src')
      }
    },
    build: {
      outDir: 'console'
    },
    server: {
      open: true,
      port: 9527,
      host: '0.0.0.0',
      https: {
        key: fs.readFileSync('cert/server.key'),
        cert: fs.readFileSync('cert/server.pem')
      },
      proxy: {}
    },
    plugins: [
      vue()
    ]
  }
})
