import React, { createContext, useState, useEffect } from 'react';

const ReservationContext = createContext();

export const ReservationProvider = ({ children }) => {
  // 修复：使用useState惰性初始化，替代useEffect同步更新（消除级联渲染警告）
  const [reservations, setReservations] = useState(() => {
    const savedReservations = JSON.parse(localStorage.getItem('reservations') || '[]');
    return savedReservations;
  });

  // 仅保留storage事件监听（用于其他组件修改数据后同步）
  useEffect(() => {
    const handleStorageChange = () => {
      const savedReservations = JSON.parse(localStorage.getItem('reservations') || '[]');
      setReservations(savedReservations);
    };

    window.addEventListener('storage', handleStorageChange);
    return () => window.removeEventListener('storage', handleStorageChange);
  }, []);

  // 保存预约数据到localStorage
  const saveReservations = (newReservations) => {
    setReservations(newReservations);
    localStorage.setItem('reservations', JSON.stringify(newReservations));
    // 触发storage事件，通知其他组件更新
    window.dispatchEvent(new Event('storage'));
  };

  return (
    <ReservationContext.Provider value={{ reservations, saveReservations }}>
      {children}
    </ReservationContext.Provider>
  );
};

export default ReservationContext;