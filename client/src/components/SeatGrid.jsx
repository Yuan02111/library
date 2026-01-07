// src/components/SeatGrid.jsx
import { useReservation } from '../hooks/useReservation';

export default function SeatGrid() {
  const { seats, selectedSeat, setSelectedSeat } = useReservation();

  const handleSeatClick = (seat) => {
    if (seat.status === 'free') {
      setSelectedSeat(seat.id);
    }
  };

  return (
    <div className="seat-grid mt-4">
      {/* 状态说明（同步修改为带颜色的示例） */}
      <div className="mb-3 d-flex gap-4 align-items-center flex-wrap">
        <div className="d-flex align-items-center gap-2">
          <div className="seat px-3 py-1 rounded bg-success text-white border border-success"></div>
          <span>空闲座位</span>
        </div>
        <div className="d-flex align-items-center gap-2">
          <div className="seat px-3 py-1 rounded bg-secondary text-white border border-secondary"></div>
          <span>已预约座位</span>
        </div>
        <div className="d-flex align-items-center gap-2">
          <div className="seat px-3 py-1 rounded bg-danger text-white border border-danger"></div>
          <span>不可用座位</span>
        </div>
        <div className="d-flex align-items-center gap-2">
          <div className="seat px-3 py-1 rounded bg-success text-white border-2 border-primary"></div>
          <span>已选中座位</span>
        </div>
      </div>

      <div className="d-flex flex-wrap gap-2 justify-center">
        {seats.map((row, rowIndex) => (
          <div key={rowIndex} className="d-flex gap-2 mb-2">
            {row.map(seat => (
              <div
                key={seat.id}
                // 给每个座位添加“背景色+边框”，不同状态对应不同样式
                className={`seat px-3 py-2 rounded text-center ${
                  seat.status === 'free' 
                    ? 'bg-success text-white border border-success' 
                    : seat.status === 'occupied' 
                      ? 'bg-secondary text-white border border-secondary' 
                      : 'bg-danger text-white border border-danger'
                } ${selectedSeat === seat.id ? 'border-2 border-primary' : ''}`}
                onClick={() => handleSeatClick(seat)}
                style={{ 
                  cursor: seat.status === 'free' ? 'pointer' : 'not-allowed',
                  minWidth: '50px'
                }}
              >
                {seat.id}
              </div>
            ))}
          </div>
        ))}
      </div>
    </div>
  );
}