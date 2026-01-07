import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import '../assets/global.css';

export default function AuthPage() {
  // 切换注册/登录状态
  const [isRegister, setIsRegister] = useState(false);
  // 表单数据（姓名、学号、密码）
  const [formData, setFormData] = useState({
    name: '',
    studentId: '',
    password: ''
  });
  
  // 从useAuth获取login方法
  const { login } = useAuth();
  const navigate = useNavigate();

  // 输入框变化时更新表单数据
  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  // 提交表单（注册/登录）
  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      // 指定后端3001端口
      const baseUrl = 'http://localhost:3001';
      const apiUrl = isRegister 
        ? `${baseUrl}/api/register` 
        : `${baseUrl}/api/login`;

      // 过滤参数：登录时不需要传name
      const requestData = isRegister 
        ? { ...formData } 
        : { studentId: formData.studentId, password: formData.password };

      // 发送请求
      const res = await fetch(apiUrl, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(requestData)
      });

      // 解析响应（无论HTTP状态码是否成功，都先解析JSON）
      let data;
      try {
        data = await res.json();
      } catch (parseErr) {
        throw new Error(`响应格式错误：${parseErr.message}`);
      }

      // 处理业务逻辑
      if (res.ok) {
        if (isRegister) {
          alert('注册成功！请登录');
          setIsRegister(false);
          setFormData({ ...formData, password: '' });
        } else {
          login(data.data.studentId, data.data.name);
          alert('登录成功！');
          navigate('/seat-view');
        }
      } else {
        // 显示后端返回的业务错误（如“该学号已注册”）
        alert(data.message || `操作失败：${res.status} ${res.statusText}`);
      }
    } catch (err) {
      console.error('请求异常：', err);
      const errorMsg = err.message.includes('Failed to fetch')
        ? '网络错误，请检查后端服务是否启动（端口3001）'
        : `操作失败：${err.message}`;
      alert(errorMsg);
    }
  };

  return (
    <div style={{ 
      maxWidth: '400px', 
      margin: '50px auto', 
      padding: '24px',
      backgroundColor: '#fff',
      borderRadius: '12px',
      boxShadow: '0 2px 12px rgba(157, 101, 201, 0.1)'
    }}>
      <h2 style={{ 
        color: '#9d65c9', 
        textAlign: 'center',
        marginBottom: '24px'
      }}>
        {isRegister ? '用户注册' : '用户登录'}
      </h2>
      <form onSubmit={handleSubmit} style={{ 
        display: 'flex', 
        flexDirection: 'column', 
        gap: '16px'
      }}>
        {/* 注册时显示姓名输入框 */}
        {isRegister && (
          <div>
            <label style={{ 
              display: 'block',
              color: '#4a4063',
              marginBottom: '4px'
            }}>姓名</label>
            <input
              type="text"
              name="name"
              value={formData.name}
              onChange={handleChange}
              placeholder="请输入姓名"
              required
              style={{ 
                width: '100%', 
                padding: '8px 12px', 
                borderRadius: '4px', 
                border: '1px solid #ede7f3',
                fontSize: '14px'
              }}
            />
          </div>
        )}
        <div>
          <label style={{ 
            display: 'block',
            color: '#4a4063',
            marginBottom: '4px'
          }}>学号</label>
          <input
            type="text"
            name="studentId"
            value={formData.studentId}
            onChange={handleChange}
            placeholder="请输入学号"
            required
            style={{ 
              width: '100%', 
              padding: '8px 12px', 
              borderRadius: '4px', 
              border: '1px solid #ede7f3',
              fontSize: '14px'
            }}
          />
        </div>
        <div>
          <label style={{ 
            display: 'block',
            color: '#4a4063',
            marginBottom: '4px'
          }}>密码</label>
          <input
            type="password"
            name="password"
            value={formData.password}
            onChange={handleChange}
            placeholder="请输入密码"
            required
            style={{ 
              width: '100%', 
              padding: '8px 12px', 
              borderRadius: '4px', 
              border: '1px solid #ede7f3',
              fontSize: '14px'
            }}
          />
        </div>
        <button
          type="submit"
          style={{
            padding: '10px 16px',
            backgroundColor: '#9d65c9',
            color: 'white',
            border: 'none',
            borderRadius: '8px',
            cursor: 'pointer',
            fontSize: '14px',
            fontWeight: 500,
            transition: 'background-color 0.2s'
          }}
          onMouseEnter={(e) => e.target.style.backgroundColor = '#8b55b0'}
          onMouseLeave={(e) => e.target.style.backgroundColor = '#9d65c9'}
        >
          {isRegister ? '立即注册' : '立即登录'}
        </button>
        <p style={{ 
          textAlign: 'center', 
          color: '#7b6d94',
          fontSize: '14px',
          margin: 0
        }}>
          {isRegister ? '已有账号？' : '暂无账号？'}
          <span
            onClick={() => setIsRegister(!isRegister)}
            style={{ 
              color: '#9d65c9', 
              cursor: 'pointer', 
              marginLeft: '4px',
              fontWeight: 500
            }}
          >
            {isRegister ? '去登录' : '去注册'}
          </span>
        </p>
      </form>
    </div>
  );
}