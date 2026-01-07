// src/utils/validation.js
export const checkConflict = (selectedSeat, selectedDate, selectedTime) => {
  const reservations = JSON.parse(localStorage.getItem('reservations') || '[]');
  // 新增：匹配自习室 + 座位 + 日期 + 时段重叠
  const currentRoom = JSON.parse(localStorage.getItem('currentRoom') || 
    '"图书馆一楼自习室（共60个座位）"'); // 兼容未存储的情况
  
  return reservations.some(item => 
    item.room === currentRoom && // 新增：自习室必须匹配
    item.seatId === selectedSeat &&
    item.date === selectedDate &&
    !(
      new Date(selectedDate + ' ' + selectedTime.end) <= new Date(item.date + ' ' + item.time.start) ||
      new Date(selectedDate + ' ' + selectedTime.start) >= new Date(item.date + ' ' + item.time.end)
    )
  );
};