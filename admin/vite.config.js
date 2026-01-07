// admin/vite.config.js
import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [react()],
  server: {
    port: 5174, // 管理员后台端口
    proxy: {
      // 所有以/api开头的请求，转发到后端3001
      '/api': {
        target: 'http://localhost:3001', // 后端实际端口
        changeOrigin: true, // 必须开启，模拟跨域请求头
        rewrite: (path) => path.replace(/^\/api/, '/api') // 确保路径正确（可选，防止路径被截断）
      }
    }
  }
});