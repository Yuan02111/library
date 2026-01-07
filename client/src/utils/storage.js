// 封装localStorage操作，统一管理预约数据
export const storage = {
  // 获取所有预约
  getReservations: () => {
    try {
      return JSON.parse(localStorage.getItem('reservations') || '[]');
    } catch (e) {
      console.error('读取预约数据失败:', e);
      return [];
    }
  },
  // 保存预约数据
  saveReservations: (data) => {
    try {
      localStorage.setItem('reservations', JSON.stringify(data));
      // 触发storage事件
      window.dispatchEvent(new Event('storage'));
    } catch (e) {
      console.error('保存预约数据失败:', e);
    }
  },
  // 获取所有用户
  getUsers: () => {
    try {
      return JSON.parse(localStorage.getItem('users') || '[]');
    } catch (e) {
      console.error('读取用户数据失败:', e);
      return [];
    }
  },
  // 保存用户数据
  saveUsers: (data) => {
    try {
      localStorage.setItem('users', JSON.stringify(data));
    } catch (e) {
      console.error('保存用户数据失败:', e);
    }
  }
};