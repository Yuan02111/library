import React from 'react';
import ReactDOM from 'react-dom/client';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';

// 检查是否能找到#admin-root容器
const rootElement = document.getElementById('admin-root');
if (!rootElement) {
  console.error('❌ 找不到#admin-root容器，请检查admin.html');
} else {
  ReactDOM.createRoot(rootElement).render(
    <React.StrictMode>
      <AdminDashboard />
    </React.StrictMode>
  );
}