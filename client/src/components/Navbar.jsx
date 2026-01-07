// src/components/Navbar.jsx
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  // 导航栏样式（统一视觉风格，修复hover样式写法）
  const styles = {
    navContainer: {
      backgroundColor: '#9d65c9',
      padding: '16px 24px',
      boxShadow: '0 2px 8px rgba(157, 101, 201, 0.2)',
      position: 'sticky',
      top: 0,
      zIndex: 1000,
      width: '100%',
      boxSizing: 'border-box'
    },
    navContent: {
      maxWidth: '1200px',
      margin: '0 auto',
      display: 'flex',
      justifyContent: 'space-between',
      alignItems: 'center',
    },
    navLinks: {
      display: 'flex',
      gap: '24px',
      alignItems: 'center',
    },
    navLink: {
      color: 'white',
      textDecoration: 'none',
      fontSize: '16px',
      fontWeight: 500,
      padding: '8px 0',
      borderBottom: '2px solid transparent',
    },
    navLinkHover: {
      borderBottom: '2px solid white',
      color: '#f0e6f7',
    },
    activeLink: {
      borderBottom: '2px solid white',
    },
    userActions: {
      display: 'flex',
      gap: '16px',
      alignItems: 'center',
    },
    logoutBtn: {
      backgroundColor: 'transparent',
      border: '1px solid white',
      color: 'white',
      padding: '6px 16px',
      borderRadius: '6px',
      cursor: 'pointer',
      fontSize: '14px',
    },
    logoutBtnHover: {
      backgroundColor: 'rgba(255, 255, 255, 0.1)',
    },
    userName: {
      color: 'white',
      fontSize: '15px',
      fontWeight: 500,
    },
  };

  // 退出登录逻辑
  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    // 仅渲染一个nav容器，无任何重复嵌套
    <nav style={styles.navContainer}>
      <div style={styles.navContent}>
        {/* 左侧导航链接（仅一套） */}
        <div style={styles.navLinks}>
          <Link 
            to="/seat-view" 
            style={styles.navLink}
            onMouseEnter={(e) => Object.assign(e.target.style, styles.navLinkHover)}
            onMouseLeave={(e) => {
              e.target.style.borderBottom = '2px solid transparent';
              e.target.style.color = 'white';
            }}
          >
            座位视图
          </Link>
          {user && (
            <>
              <Link 
                to="/my-reservations" 
                style={styles.navLink}
                onMouseEnter={(e) => Object.assign(e.target.style, styles.navLinkHover)}
                onMouseLeave={(e) => {
                  e.target.style.borderBottom = '2px solid transparent';
                  e.target.style.color = 'white';
                }}
              >
                我的预约
              </Link>
              <Link 
                to="/personal-center" 
                style={styles.navLink}
                onMouseEnter={(e) => Object.assign(e.target.style, styles.navLinkHover)}
                onMouseLeave={(e) => {
                  e.target.style.borderBottom = '2px solid transparent';
                  e.target.style.color = 'white';
                }}
              >
                个人中心
              </Link>
            </>
          )}
        </div>

        {/* 右侧用户操作（仅一套） */}
        <div style={styles.userActions}>
          {user ? (
            <>
              <span style={styles.userName}>欢迎，{user.name}</span>
              <button 
                onClick={handleLogout} 
                style={styles.logoutBtn}
                onMouseEnter={(e) => Object.assign(e.target.style, styles.logoutBtnHover)}
                onMouseLeave={(e) => {
                  e.target.style.backgroundColor = 'transparent';
                }}
              >
                退出登录
              </button>
            </>
          ) : (
            <Link 
              to="/login" 
              style={styles.navLink}
              onMouseEnter={(e) => Object.assign(e.target.style, styles.navLinkHover)}
              onMouseLeave={(e) => {
                e.target.style.borderBottom = '2px solid transparent';
                e.target.style.color = 'white';
              }}
            >
              登录/注册
            </Link>
          )}
        </div>
      </div>
    </nav>
  );
}