import { BrowserRouter as Router, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext.jsx';
import AuthPage from './pages/AuthPage';
import SeatView from './pages/SeatView';
import MyReservations from './pages/MyReservations';
import PersonalCenter from './pages/PersonalCenter';
// 导入外部的 Navbar 组件（替代内置的）
import Navbar from './components/Navbar';

function App() {
  return (
    <AuthProvider>
      <Router>
        {/* 只渲染这一次 Navbar！！！ */}
        <Navbar />
        <div style={{ padding: '20px' }}>
          <Routes>
            <Route path="/login" element={<AuthPage />} />
            <Route path="/seat-view" element={<SeatView />} />
            <Route path="/my-reservations" element={<MyReservations />} />
            <Route path="/personal-center" element={<PersonalCenter />} />
            <Route path="*" element={<AuthPage />} />
          </Routes>
        </div>
      </Router>
    </AuthProvider>
  );
}

export default App;