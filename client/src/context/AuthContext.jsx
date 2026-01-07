import React, { createContext, useState } from 'react';

// 创建认证上下文
const AuthContext = createContext();

// 导出AuthProvider组件
export const AuthProvider = ({ children }) => {
  // 从localStorage惰性初始化用户状态
  const [user, setUser] = useState(() => {
    const savedUser = localStorage.getItem('currentUser');
    return savedUser ? JSON.parse(savedUser) : null;
  });

  // 登录：接收学号、姓名，更新状态并持久化
  const login = (studentId, name) => {
    const newUser = { studentId, name };
    setUser(newUser);
    localStorage.setItem('currentUser', JSON.stringify(newUser));
  };

  // 注册：前端无需处理（后端完成持久化），仅保留空方法（或删除）
  const register = () => {};

  // 退出登录：清空状态和localStorage
  const logout = () => {
    setUser(null);
    localStorage.removeItem('currentUser');
  };

  // 提供给子组件的上下文值
  const contextValue = {
    user,
    login,
    register,
    logout
  };

  return (
    <AuthContext.Provider value={contextValue}>
      {children}
    </AuthContext.Provider>
  );
};

// 导出上下文（供useAuth钩子使用）
export default AuthContext;