import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import '../assets/global.css';

export default function MyReservations() {
  const { user } = useAuth();
  const [reservations, setReservations] = useState([]);
  const [activeTab, setActiveTab] = useState('all');
  const [loading, setLoading] = useState(false);

  // 从后端拉取当前用户的预约数据
  const fetchUserReservations = async () => {
    if (!user) return;
    try {
      const res = await fetch('http://localhost:3001/api/reservations');
      if (!res.ok) throw new Error('获取预约数据失败');
      const result = await res.json();
      if (result.success) {
        const userRes = result.data.filter(item => item.studentId === user.studentId);
        setReservations(userRes);
      }
    } catch (error) {
      alert(`加载预约失败：${error.message}`);
      console.error(error);
    }
  };

  // 初始化 + 定时刷新
  useEffect(() => {
    fetchUserReservations();
    const timer = setInterval(fetchUserReservations, 5000);
    return () => clearInterval(timer);
  }, [user]);

  // 筛选不同状态的预约
  const filteredReservations = reservations.filter(item => {
    if (activeTab === 'all') return true;
    if (activeTab === 'pending') return item.status === '待使用';
    if (activeTab === 'completed') return item.status === '已完成';
    if (activeTab === 'cancelled') return item.status === '已取消';
    if (activeTab === 'noshow') return item.status === '已爽约';
    return true;
  });

  // 取消预约操作
  const handleCancel = async (id) => {
    if (!window.confirm("确定要取消该预约吗？")) return;
    try {
      setLoading(true);
      const res = await fetch(`http://localhost:3001/api/reservations/${id}/cancel`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' }
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || '取消失败');
      if (result.success) {
        alert("取消预约成功");
        fetchUserReservations();
      }
    } catch (error) {
      alert(`取消失败：${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // 签到操作
  const handleSignIn = async (id) => {
    try {
      setLoading(true);
      const res = await fetch(`http://localhost:3001/api/reservations/${id}/signin`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' }
      });
      const result = await res.json();
      if (!res.ok) throw new Error(result.message || '签到失败');
      if (result.success) {
        alert("签到成功，预约已完成");
        fetchUserReservations();
      }
    } catch (error) {
      alert(`签到失败：${error.message}`);
    } finally {
      setLoading(false);
    }
  };

  // 未登录跳转
  if (!user) {
    window.location.href = '/login';
    return null;
  }

  const styles = {
    container: {
      width: '100vw',
      minHeight: 'calc(100vh - 60px)',
      backgroundColor: '#f5f3f7',
      padding: '20px',
      boxSizing: 'border-box',
    },
    content: {
      maxWidth: '1200px',
      margin: '0 auto',
      backgroundColor: 'white',
      borderRadius: '12px',
      padding: '24px',
      boxShadow: '0 2px 12px rgba(157, 101, 201, 0.08)',
    },
    title: {
      fontSize: '24px',
      color: '#9d65c9',
      marginBottom: '20px',
      fontWeight: 600,
    },
    tabGroup: {
      display: 'flex',
      gap: '8px',
      marginBottom: '20px',
      flexWrap: 'wrap',
    },
    tabBtn: {
      padding: '8px 16px',
      border: 'none',
      borderRadius: '8px',
      backgroundColor: '#f0e6f7',
      color: '#9d65c9',
      cursor: 'pointer',
      fontWeight: 500,
      transition: 'background-color 0.2s',
    },
    tabBtnActive: {
      backgroundColor: '#9d65c9',
      color: 'white',
    },
    table: {
      width: '100%',
      borderCollapse: 'collapse',
    },
    th: {
      padding: '12px 16px',
      backgroundColor: '#f5f3f7',
      color: '#4a4063',
      textAlign: 'left',
      borderBottom: '1px solid #ede7f3',
    },
    td: {
      padding: '12px 16px',
      borderBottom: '1px solid #ede7f3',
      color: '#4a4063',
    },
    statusText: {
      fontWeight: 500,
    },
    btn: {
      padding: '6px 12px',
      border: 'none',
      borderRadius: '6px',
      cursor: 'pointer',
      fontSize: '14px',
      fontWeight: 500,
      marginRight: '8px',
      transition: 'opacity 0.2s',
    },
    signInBtn: {
      backgroundColor: '#48bb78',
      color: 'white',
    },
    cancelBtn: {
      backgroundColor: '#e53e3e',
      color: 'white',
    },
    disabledBtn: {
      backgroundColor: '#cccccc',
      color: 'white',
      cursor: 'not-allowed',
      opacity: 0.7,
    },
    empty: {
      textAlign: 'center',
      padding: '40px 0',
      color: '#7b6d94',
    },
  };

  // 状态样式映射
  const statusStyleMap = {
    '待使用': { color: '#9d65c9' },
    '已完成': { color: '#48bb78' },
    '已取消': { color: '#7b6d94' },
    '已爽约': { color: '#e53e3e' },
  };

  return (
    <>
      
      <div style={styles.container}>
        <div style={styles.content}>
          <h1 style={styles.title}>我的预约</h1>
          
          {/* 标签切换栏 */}
          <div style={styles.tabGroup}>
            <button
              style={{ ...styles.tabBtn, ...(activeTab === 'all' ? styles.tabBtnActive : {}) }}
              onClick={() => setActiveTab('all')}
            >
              全部预约
            </button>
            <button
              style={{ ...styles.tabBtn, ...(activeTab === 'pending' ? styles.tabBtnActive : {}) }}
              onClick={() => setActiveTab('pending')}
            >
              待使用
            </button>
            <button
              style={{ ...styles.tabBtn, ...(activeTab === 'completed' ? styles.tabBtnActive : {}) }}
              onClick={() => setActiveTab('completed')}
            >
              已完成
            </button>
            <button
              style={{ ...styles.tabBtn, ...(activeTab === 'cancelled' ? styles.tabBtnActive : {}) }}
              onClick={() => setActiveTab('cancelled')}
            >
              已取消
            </button>
            <button
              style={{ ...styles.tabBtn, ...(activeTab === 'noshow' ? styles.tabBtnActive : {}) }}
              onClick={() => setActiveTab('noshow')}
            >
              已爽约
            </button>
          </div>

          {/* 预约列表表格 */}
          <table style={styles.table}>
            <thead>
              <tr>
                <th style={styles.th}>预约ID</th>
                <th style={styles.th}>自习室</th>
                <th style={styles.th}>座位号</th>
                <th style={styles.th}>预约日期</th>
                <th style={styles.th}>预约时段</th>
                <th style={styles.th}>状态</th>
                <th style={styles.th}>操作</th>
              </tr>
            </thead>
            <tbody>
              {filteredReservations.length === 0 ? (
                <tr>
                  <td colSpan={7} style={styles.empty}>暂无对应状态的预约记录</td>
                </tr>
              ) : (
                filteredReservations.map((item) => (
                  <tr key={item.id}>
                    <td style={styles.td}>{item.id}</td>
                    <td style={styles.td}>{item.room}</td>
                    <td style={styles.td}>{item.seatId}</td>
                    <td style={styles.td}>{item.date}</td>
                    <td style={styles.td}>{`${item.time.start}-${item.time.end}`}</td>
                    <td style={styles.td}>
                      <span style={{ ...styles.statusText, ...statusStyleMap[item.status] }}>
                        {item.status}
                      </span>
                    </td>
                    <td style={styles.td}>
                      {item.status === '待使用' ? (
                        <>
                          <button
                            style={{ ...styles.btn, ...styles.signInBtn, ...(loading ? styles.disabledBtn : {}) }}
                            onClick={() => handleSignIn(item.id)}
                            disabled={loading}
                          >
                            去签到
                          </button>
                          <button
                            style={{ ...styles.btn, ...styles.cancelBtn, ...(loading ? styles.disabledBtn : {}) }}
                            onClick={() => handleCancel(item.id)}
                            disabled={loading}
                          >
                            取消预约
                          </button>
                        </>
                      ) : (
                        <span>无操作</span>
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </>
  );
}