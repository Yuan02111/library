// src/pages/SeatView.jsx - 座位视图（铺满+按钮hover固定+适配+导航栏）
import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import '../assets/global.css';

// 移除本地存储逻辑，改为请求后端
export default function SeatView() {
  const { user } = useAuth();
  const [seats, setSeats] = useState([]);
  const [selectedSeat, setSelectedSeat] = useState(null);
  const [date, setDate] = useState(new Date().toLocaleDateString());
  const [time, setTime] = useState({ start: '08:00', end: '10:00' });
  const [loading, setLoading] = useState(false); // 新增：预约请求加载状态

  // 初始化座位数据（可后续改为从后端拉取已预约座位）
  useEffect(() => {
    const initialSeats = Array(30).fill().map((_, index) => ({
      id: `seat-${index + 1}`,
      room: '自习室A',
      isAvailable: Math.random() > 0.3,
    }));
    setTimeout(() => setSeats(initialSeats), 0);
  }, []);

  // 选择座位逻辑（无修改）
  const selectSeat = (seat) => {
    if (!seat.isAvailable) return;
    if (!user) {
      alert('请先登录');
      return;
    }
    setSelectedSeat(seat);
  };

  // 核心修改：预约座位逻辑（同步到后端）
  const reserveSeat = async () => {
    if (!selectedSeat) {
      alert('请选择可用座位');
      return;
    }
    if (!user) {
      alert('请先登录');
      return;
    }

    try {
      setLoading(true);
      // 1. 构造预约数据（字段与后端匹配）
      const reservationData = {
        studentId: user.studentId,
        name: user.name, // 新增：用户姓名，便于管理员后台查看
        seatId: selectedSeat.id,
        room: selectedSeat.room,
        date,
        time,
        status: '待使用', // 改为与后端一致的状态值
        note: '',
        signInTime: '',
        isLate: false,
      };

      // 2. 发送POST请求到后端（核心！同步数据到后端）
      const res = await fetch('http://localhost:3001/api/reservations', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(reservationData),
      });

      const result = await res.json();
      if (!res.ok) throw new Error(result.message || '预约失败');
      if (result.success) {
        // 3. 前端更新座位状态（标记为已占用）
        setSeats(seats.map(s => 
          s.id === selectedSeat.id ? { ...s, isAvailable: false } : s
        ));
        alert('预约成功！管理员后台已同步数据');
        setSelectedSeat(null);
      }
    } catch (error) {
      alert(`预约失败：${error.message}`);
      console.error('预约请求错误：', error);
    } finally {
      setLoading(false);
    }
  };

  const styles = {
    container: {
      width: '100vw',
      minHeight: 'calc(100vh - 60px)', // 减去导航栏高度
      backgroundColor: '#f5f3f7',
      padding: '20px',
      boxSizing: 'border-box',
      margin: 0,
      display: 'flex',
      flexDirection: 'column',
    },
    contentWrapper: {
      flex: 1,
      width: '100%',
      maxWidth: '1200px',
      margin: '0 auto',
      display: 'flex',
      flexDirection: 'column',
      gap: '20px',
    },
    pageTitle: {
      color: '#9d65c9',
      fontSize: '24px',
      marginBottom: '12px',
      fontWeight: 600,
    },
    filterBar: {
      padding: '20px',
      display: 'flex',
      gap: '20px',
      alignItems: 'center',
      flexWrap: 'wrap', // 小屏换行
      backgroundColor: 'white',
      borderRadius: '12px',
      border: '1px solid #ede7f3',
      boxShadow: '0 2px 12px rgba(157, 101, 201, 0.08)',
    },
    filterItem: {
      flex: 1,
      minWidth: '200px', // 小屏最小宽度
    },
    label: {
      display: 'block',
      marginBottom: '8px',
      color: '#7b6d94',
      fontSize: '14px',
    },
    input: {
      width: '100%',
      padding: '12px 16px',
      border: '1px solid #ede7f3',
      borderRadius: '8px',
      backgroundColor: 'white',
      color: '#4a4063',
      fontSize: '14px',
      transition: 'border 0.2s ease',
    },
    inputFocus: {
      outline: 'none',
      borderColor: '#9d65c9',
      boxShadow: '0 0 0 3px rgba(157, 101, 201, 0.1)',
    },
    reserveBtn: {
      minWidth: '180px',
      whiteSpace: 'nowrap',
      padding: '10px 24px',
      border: 'none',
      borderRadius: '8px',
      fontSize: '16px',
      fontWeight: 500,
      cursor: loading ? 'not-allowed' : 'pointer',
      backgroundColor: loading ? '#b891d6' : '#9d65c9',
      color: 'white',
      boxShadow: '0 4px 12px rgba(157, 101, 201, 0.3)',
      transition: 'background-color 0.2s ease',
      pointerEvents: loading ? 'none' : 'auto',
    },
    reserveBtnHover: {
      backgroundColor: '#7e4aa3',
    },
    seatGrid: {
      padding: '24px',
      backgroundColor: 'white',
      borderRadius: '12px',
      border: '1px solid #ede7f3',
      boxShadow: '0 2px 12px rgba(157, 101, 201, 0.08)',
      flex: 1,
    },
    title: {
      color: '#9d65c9',
      fontSize: '18px',
      marginBottom: '20px',
    },
    seatWrapper: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fill, minmax(80px, 1fr))',
      gap: '12px',
      marginBottom: '24px',
    },
    seat: {
      width: '80px',
      height: '80px',
      borderRadius: '8px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      fontSize: '16px',
      fontWeight: 500,
      transition: 'background-color 0.2s ease', // 仅改背景色
      border: '1px solid #ede7f3',
    },
    seatAvailable: {
      backgroundColor: '#f0e6f7',
      color: '#9d65c9',
      cursor: 'pointer',
    },
    seatAvailableHover: {
      backgroundColor: '#e6d9f0',
    },
    seatSelected: {
      backgroundColor: '#9d65c9',
      color: 'white',
      cursor: 'pointer',
    },
    seatOccupied: {
      backgroundColor: '#7b6d94',
      color: 'white',
      cursor: 'not-allowed',
      borderColor: '#6b5d84',
    },
    legend: {
      display: 'flex',
      gap: '24px',
      padding: '16px',
      background: '#f9f7fb',
      borderRadius: '8px',
      flexWrap: 'wrap', // 小屏换行
    },
    legendItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '8px',
      color: '#7b6d94',
    },
    legendSeat: {
      width: '24px',
      height: '24px',
      fontSize: '12px',
      borderRadius: '4px',
      display: 'flex',
      alignItems: 'center',
      justifyContent: 'center',
      border: '1px solid #ede7f3',
    },
    loading: {
      textAlign: 'center',
      padding: '40px 0',
      color: '#7b6d94',
      fontSize: '16px',
    }
  };

  return (
    <>
      <div style={styles.container}>
        <div style={styles.contentWrapper}>
          <h1 style={styles.pageTitle}>图书馆自习室座位预约</h1>
          <div style={styles.filterBar}>
            <div style={styles.filterItem}>
              <label style={styles.label}>选择日期</label>
              <input
                type="text"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                placeholder="yyyy/mm/日"
                style={styles.input}
                onFocus={(e) => e.target.style = { ...styles.input, ...styles.inputFocus }}
                onBlur={(e) => e.target.style = styles.input}
              />
            </div>
            <div style={styles.filterItem}>
              <label style={styles.label}>选择时段</label>
              <select
                value={`${time.start}-${time.end}`}
                onChange={(e) => {
                  const [start, end] = e.target.value.split('-');
                  setTime({ start, end });
                }}
                style={styles.input}
                onFocus={(e) => e.target.style = { ...styles.input, ...styles.inputFocus }}
                onBlur={(e) => e.target.style = styles.input}
              >
                <option value="08:00-10:00">08:00-10:00</option>
                <option value="10:00-12:00">10:00-12:00</option>
                <option value="14:00-16:00">14:00-16:00</option>
                <option value="16:00-18:00">16:00-18:00</option>
                <option value="18:00-20:00">18:00-20:00</option>
                <option value="20:00-22:00">20:00-22:00</option>
                <option value="22:00-24:00">22:00-24:00</option>
              </select>
            </div>
            {selectedSeat && (
              <button 
                type="button"
                style={styles.reserveBtn}
                onMouseEnter={(e) => {
                  if (!loading) {
                    e.target.style.backgroundColor = styles.reserveBtnHover.backgroundColor;
                  }
                }}
                onMouseLeave={(e) => {
                  if (!loading) {
                    e.target.style.backgroundColor = styles.reserveBtn.backgroundColor;
                  }
                }}
                onClick={reserveSeat}
                disabled={loading}
              >
                {loading ? '预约中...' : `预约 ${selectedSeat.id.replace('seat-', '')} 座位`}
              </button>
            )}
          </div>

          <div style={styles.seatGrid}>
            <h2 style={styles.title}>自习室A - 座位视图</h2>
            <div style={styles.seatWrapper}>
              {seats.length === 0 ? (
                <div style={styles.loading}>加载座位中...</div>
              ) : (
                seats.map(seat => {
                  let seatCss = { ...styles.seat };
                  if (seat.isAvailable) {
                    seatCss = { ...seatCss, ...styles.seatAvailable };
                    if (selectedSeat?.id === seat.id) {
                      seatCss = { ...seatCss, ...styles.seatSelected };
                    }
                  } else {
                    seatCss = { ...seatCss, ...styles.seatOccupied };
                  }

                  return (
                    <div
                      key={seat.id}
                      style={seatCss}
                      onClick={() => selectSeat(seat)}
                      onMouseEnter={(e) => {
                        if (seat.isAvailable && selectedSeat?.id !== seat.id) {
                          e.target.style.backgroundColor = styles.seatAvailableHover.backgroundColor;
                        }
                      }}
                      onMouseLeave={(e) => {
                        if (seat.isAvailable && selectedSeat?.id !== seat.id) {
                          e.target.style.backgroundColor = styles.seatAvailable.backgroundColor;
                        }
                      }}
                    >
                      {seat.id.replace('seat-', '')}
                    </div>
                  );
                })
              )}
            </div>

            <div style={styles.legend}>
              <div style={styles.legendItem}>
                <div style={{ ...styles.legendSeat, ...styles.seatAvailable }}>空</div>
                <span>可用座位</span>
              </div>
              <div style={styles.legendItem}>
                <div style={{ ...styles.legendSeat, ...styles.seatSelected }}>选</div>
                <span>已选座位</span>
              </div>
              <div style={styles.legendItem}>
                <div style={{ ...styles.legendSeat, ...styles.seatOccupied }}>满</div>
                <span>已占用</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}