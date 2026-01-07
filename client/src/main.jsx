// src/main.jsx
import React from 'react';
import ReactDOM from 'react-dom/client';
import App from './App.jsx';
import { AuthProvider } from './context/AuthContext.jsx'; // 导入 Provider
import './assets/global.css';

ReactDOM.createRoot(document.getElementById('root')).render(
  <React.StrictMode>
    {/* 包裹整个应用，让所有子组件能访问 AuthContext */}
    <AuthProvider>
      <App />
    </AuthProvider>
  </React.StrictMode>,
);