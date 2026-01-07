import React, { useState, useEffect } from 'react';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';
import '../assets/global.css';


// 从后端拉取当前用户的预约统计（包含已爽约）
const fetchUserStats = async (studentId) => {
  const res = await fetch('http://localhost:3001/api/reservations');
  if (!res.ok) throw new Error('获取统计数据失败');
  const result = await res.json();
  const userRes = result.data.filter(item => item.studentId === studentId);
  return {
    total: userRes.length,
    pending: userRes.filter(r => r.status === '待使用').length,
    completed: userRes.filter(r => r.status === '已完成').length,
    cancelled: userRes.filter(r => r.status === '已取消').length,
    noshow: userRes.filter(r => r.status === '已爽约').length // 新增：已爽约统计
  };
};

export default function PersonalCenter() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [stats, setStats] = useState({ 
    total: 0, 
    pending: 0, 
    completed: 0, 
    cancelled: 0,
    noshow: 0 // 新增：已爽约状态
  });
  const [isBtnHovered, setIsBtnHovered] = useState(false);

  // 从后端拉取统计数据
  useEffect(() => {
    if (!user) return;
    const getStats = async () => {
      try {
        const userStats = await fetchUserStats(user.studentId);
        setStats(userStats);
      } catch (error) {
        console.error('统计数据加载失败：', error);
      }
    };
    getStats();
    // 定时刷新统计数据（每5秒）
    const timer = setInterval(() => getStats(), 5000);
    return () => clearInterval(timer);
  }, [user]);

  // 未登录跳转登录页
  if (!user) {
    navigate('/login');
    return null;
  }

  const styles = {
    container: {
      width: '100vw',
      minHeight: 'calc(100vh - 60px)',
      backgroundColor: '#f5f3f7',
      padding: '20px',
      boxSizing: 'border-box',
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
    pageHeader: {
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
      marginBottom: '8px',
    },
    pageTitle: {
      color: '#9d65c9',
      fontSize: '26px',
      fontWeight: 600,
    },
    navLink: {
      color: '#9d65c9',
      fontSize: '16px',
      textDecoration: 'none',
      borderBottom: '2px solid transparent',
      transition: 'border-bottom 0.2s',
      '&:hover': {
        borderBottom: '2px solid #9d65c9',
      }
    },
    card: {
      padding: '24px',
      backgroundColor: 'white',
      borderRadius: '12px',
      border: '1px solid #ede7f3',
      boxShadow: '0 2px 12px rgba(157, 101, 201, 0.08)',
    },
    infoCard: {
      minHeight: '280px',
    },
    infoTitle: {
      color: '#9d65c9',
      fontSize: '18px',
      marginBottom: '20px',
      paddingBottom: '12px',
      borderBottom: '1px solid #ede7f3',
    },
    infoItem: {
      display: 'flex',
      alignItems: 'center',
      gap: '12px',
      marginBottom: '18px',
      fontSize: '16px',
      color: '#4a4063',
    },
    infoLabel: {
      width: '90px',
      fontWeight: 500,
      color: '#7b6d94',
    },
    infoValue: {
      flex: 1,
      padding: '4px 8px',
      borderRadius: '4px',
      backgroundColor: '#f9f7fb',
    },
    logoutBtn: {
      marginTop: '24px',
      padding: '12px 28px',
      border: 'none',
      borderRadius: '8px',
      backgroundColor: isBtnHovered ? '#7e4aa3' : '#9d65c9',
      color: 'white',
      fontSize: '16px',
      fontWeight: 500,
      cursor: 'pointer',
      boxShadow: '0 4px 12px rgba(157, 101, 201, 0.3)',
      transition: 'background-color 0.2s ease',
      width: '180px',
    },
    statsCard: {
      minHeight: '320px',
    },
    statsTitle: {
      color: '#9d65c9',
      fontSize: '18px',
      marginBottom: '20px',
      paddingBottom: '12px',
      borderBottom: '1px solid #ede7f3',
    },
    statsGrid: {
      display: 'grid',
      gridTemplateColumns: 'repeat(auto-fit, minmax(160px, 1fr))',
      gap: '24px',
      alignItems: 'center',
    },
    statsItem: {
      padding: '24px',
      backgroundColor: '#f9f7fb',
      borderRadius: '10px',
      textAlign: 'center',
      height: '130px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      border: '1px solid #ede7f3',
    },
    statsValue: {
      fontSize: '36px',
      fontWeight: 700,
      color: '#9d65c9',
      marginBottom: '12px',
    },
    // 已爽约数值用红色高亮
    noshowValue: {
      fontSize: '36px',
      fontWeight: 700,
      color: '#e53e3e',
      marginBottom: '12px',
    },
    statsLabel: {
      fontSize: '16px',
      color: '#7b6d94',
    },
    emptyTip: {
      color: '#7b6d94',
      fontSize: '16px',
      textAlign: 'center',
      padding: '40px 0',
    },
  };

  return (
    <>
      <div style={styles.container}>
        <div style={styles.contentWrapper}>
          <div style={styles.pageHeader}>
            <h1 style={styles.pageTitle}>个人中心</h1>
            <div>
              <a href="/my-reservations" style={styles.navLink}>我的预约</a>
            </div>
          </div>
          
          {/* 个人信息卡片 */}
          <div style={styles.card}>
            <h2 style={styles.infoTitle}>个人信息</h2>
            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>姓名：</span>
              <span style={styles.infoValue}>{user.name || '未设置'}</span>
            </div>
            <div style={styles.infoItem}>
              <span style={styles.infoLabel}>学号：</span>
              <span style={styles.infoValue}>{user.studentId || '未设置'}</span>
            </div>
            <button
              style={styles.logoutBtn}
              onMouseEnter={() => setIsBtnHovered(true)}
              onMouseLeave={() => setIsBtnHovered(false)}
              onClick={() => {
                logout();
                navigate('/login');
              }}
            >
              退出登录
            </button>
          </div>

          {/* 预约统计卡片（含已爽约） */}
          <div style={styles.card}>
            <h2 style={styles.statsTitle}>我的预约统计</h2>
            {stats.total === 0 ? (
              <div style={styles.emptyTip}>暂无预约记录</div>
            ) : (
              <div style={styles.statsGrid}>
                <div style={styles.statsItem}>
                  <div style={styles.statsValue}>{stats.total}</div>
                  <div style={styles.statsLabel}>总预约数</div>
                </div>
                <div style={styles.statsItem}>
                  <div style={styles.statsValue}>{stats.pending}</div>
                  <div style={styles.statsLabel}>待使用</div>
                </div>
                <div style={styles.statsItem}>
                  <div style={styles.statsValue}>{stats.completed}</div>
                  <div style={styles.statsLabel}>已完成</div>
                </div>
                <div style={styles.statsItem}>
                  <div style={styles.statsValue}>{stats.cancelled}</div>
                  <div style={styles.statsLabel}>已取消</div>
                </div>
                {/* 新增：已爽约统计模块（红色数值） */}
                <div style={styles.statsItem}>
                  <div style={styles.noshowValue}>{stats.noshow}</div>
                  <div style={styles.statsLabel}>已爽约</div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </>
  );
}