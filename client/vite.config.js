import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

export default defineConfig({
  plugins: [
    react({
      include: '**/*.{js,jsx}' // 允许.js和.jsx文件解析JSX
    })
  ],
  server: {
    port: 5173, // 用户端固定端口
    proxy: {
      // 🔴 所有/api开头的请求转发到后端
      '/api': {
        target: 'http://localhost:3001',
        changeOrigin: true
      }
    }
  }
});