import { useContext } from 'react';
import AuthContext from '../context/AuthContext.jsx';

/**
 * 自定义钩子：获取认证上下文
 * 确保只调用上下文里已暴露的login/logout方法，避免调用不存在的setUser
 */
export const useAuth = () => {
  // 获取AuthContext上下文
  const context = useContext(AuthContext);
  
  // 校验：确保钩子在AuthProvider内部使用
  if (!context) {
    throw new Error('useAuth 钩子必须在 AuthProvider 组件的范围内使用');
  }

  // 只返回上下文里已定义的属性/方法（避免误调用setUser）
  return {
    user: context.user,       // 当前登录用户信息
    login: context.login,     // 登录方法（接收studentId和name）
    logout: context.logout    // 退出登录方法
  };
};