// src/pages/ReservationConfirm.jsx
import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useReservation } from '../hooks/useReservation';
import { checkConflict } from '../utils/validation';
import { storage } from '../utils/storage';

export default function ReservationConfirm() {
  const { currentRoom, currentDate, currentTime, selectedSeat } = useReservation();
  const [note, setNote] = useState('');
  const navigate = useNavigate();

  const handleConfirm = () => {
    if (checkConflict(selectedSeat, currentDate, currentTime)) {
      alert('该座位在当前时段已被预约，请选择其他座位或时段');
      return;
    }

    const newReservation = {
      id: Date.now(),
      room: currentRoom, // 自动关联当前选择的楼层
      seatId: selectedSeat,
      date: currentDate,
      time: currentTime,
      note,
      status: 'pending'
    };
    const reservations = storage.getReservations();
    storage.saveReservations([...reservations, newReservation]);

    alert('预约成功！');
    navigate('/my-reservations');
  };

  const handleBack = () => {
    navigate('/');
  };

  if (!selectedSeat) {
    navigate('/');
    return null;
  }

  return (
    <div className="container-fluid">
      <h2 className="mb-4">确认预约</h2>
      <div className="card mt-3 shadow-sm">
        <div className="card-body p-5">
          <h4 className="card-title mb-4 text-center">预约信息确认</h4>
          <div className="row mb-4">
            <div className="col-md-6">
              <p className="fw-medium">自习室：</p>
              <p className="text-muted">{currentRoom}</p>
            </div>
            <div className="col-md-6">
              <p className="fw-medium">座位号：</p>
              <p className="text-muted">{selectedSeat}</p>
            </div>
            <div className="col-md-6 mt-3">
              <p className="fw-medium">预约日期：</p>
              <p className="text-muted">{currentDate}</p>
            </div>
            <div className="col-md-6 mt-3">
              <p className="fw-medium">预约时段：</p>
              <p className="text-muted">{currentTime.start}-{currentTime.end}</p>
            </div>
          </div>
          
          <div className="mt-4 mb-5">
            <label className="form-label fw-medium">备注信息：</label>
            <input 
              type="text" 
              className="form-control form-control-lg"
              value={note}
              onChange={(e) => setNote(e.target.value)}
              placeholder="如：学习2小时、考研复习等"
            />
          </div>

          <div className="d-flex gap-3 justify-content-center">
            <button className="btn btn-secondary btn-lg px-4 py-2" onClick={handleBack}>
              返回选座
            </button>
            <button className="btn btn-primary btn-lg px-4 py-2" onClick={handleConfirm}>
              确认提交预约
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}