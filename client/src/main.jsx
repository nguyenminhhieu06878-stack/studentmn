import React from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, Routes, Route, Link, NavLink, Outlet, useNavigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './contexts/AuthContext.jsx';
import Dashboard from './pages/Dashboard.jsx'
import Students from './pages/Students.jsx'
import Classes from './pages/Classes.jsx'
import Years from './pages/Years.jsx'
import Subjects from './pages/Subjects.jsx'
import Attendance from './pages/Attendance.jsx'
import Scores from './pages/Scores.jsx'
import Reports from './pages/Reports.jsx'
import Conducts from './pages/Conducts.jsx'
import AuditLogs from './pages/AuditLogs.jsx'
import Consents from './pages/Consents.jsx'
import Profile from './pages/Profile.jsx'
import ClassStudents from './pages/ClassStudents.jsx'
import Login from './pages/Login.jsx'
import ProtectedRoute from './components/ProtectedRoute.jsx'
import './styles.css'

function Layout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    console.log('Logout clicked'); // Debug log
    logout();
    console.log('Logout completed'); // Debug log
    // Force redirect using window.location as backup
    setTimeout(() => {
      window.location.href = '/login';
    }, 100);
  };

  return (
    <div className="app-container">
      <header className="header">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '1rem' }}>
          <div>
            <h1>🎓 School Manager</h1>
            <p className="subtitle">Hệ thống quản lý trường học hiện đại</p>
          </div>
          {user && (
            <div style={{ textAlign: 'right', display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <Link 
                to="/profile" 
                style={{ 
                  textDecoration: 'none',
                  padding: '0.5rem 1rem', 
                  background: 'rgba(255, 255, 255, 0.1)', 
                  borderRadius: 8,
                  border: '1px solid rgba(255, 255, 255, 0.3)',
                  cursor: 'pointer',
                  transition: 'all 0.2s',
                  display: 'inline-block',
                  color: 'white',
                  fontWeight: 500,
                  position: 'relative',
                  zIndex: 1000,
                  whiteSpace: 'nowrap'
                }}
                onMouseEnter={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.3)';
                  e.currentTarget.style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={(e) => {
                  e.currentTarget.style.background = 'rgba(255, 255, 255, 0.1)';
                  e.currentTarget.style.transform = 'translateY(0)';
                }}
              >
                👤 {user.name || user.email}
              </Link>
              <button
                onClick={handleLogout}
                style={{
                  background: 'rgba(255, 255, 255, 0.2)',
                  border: '1px solid rgba(255, 255, 255, 0.6)',
                  color: 'white',
                  padding: '0.5rem 1rem',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  transition: 'all 0.2s ease',
                  fontWeight: 500,
                  position: 'relative',
                  zIndex: 1000,
                  whiteSpace: 'nowrap'
                }}
                onMouseEnter={(e) => {
                  e.target.style.background = 'rgba(255, 255, 255, 0.3)';
                  e.target.style.transform = 'translateY(-1px)';
                }}
                onMouseLeave={(e) => {
                  e.target.style.background = 'rgba(255, 255, 255, 0.2)';
                  e.target.style.transform = 'translateY(0)';
                }}
              >
                🚪 Đăng xuất
              </button>
            </div>
          )}
        </div>
      </header>

      <nav className="nav">
        <NavLink to="/" end className={({ isActive }) =>
          isActive ? 'nav-link active' : 'nav-link'
        }>
          📊 Dashboard
        </NavLink>
        <NavLink to="/students" className={({ isActive }) =>
          isActive ? 'nav-link active' : 'nav-link'
        }>
          👥 Students
        </NavLink>
        <NavLink to="/classes" className={({ isActive }) =>
          isActive ? 'nav-link active' : 'nav-link'
        }>
          📚 Classes
        </NavLink>
        <NavLink to="/class-students" className={({ isActive }) =>
          isActive ? 'nav-link active' : 'nav-link'
        }>
          🧑‍🎓 Class Students
        </NavLink>
        <NavLink to="/years" className={({ isActive }) =>
          isActive ? 'nav-link active' : 'nav-link'
        }>
          📅 Years
        </NavLink>
        <NavLink to="/subjects" className={({ isActive }) =>
          isActive ? 'nav-link active' : 'nav-link'
        }>
          📖 Subjects
        </NavLink>
        <NavLink to="/attendance" className={({ isActive }) =>
          isActive ? 'nav-link active' : 'nav-link'
        }>
          📝 Attendance
        </NavLink>
        <NavLink to="/scores" className={({ isActive }) =>
          isActive ? 'nav-link active' : 'nav-link'
        }>
          🧮 Scores
        </NavLink>
        <NavLink to="/reports" className={({ isActive }) =>
          isActive ? 'nav-link active' : 'nav-link'
        }>
          📊 Reports
        </NavLink>
        <NavLink to="/conducts" className={({ isActive }) =>
          isActive ? 'nav-link active' : 'nav-link'
        }>
          🎖️ Conducts
        </NavLink>
        <NavLink to="/consents" className={({ isActive }) =>
          isActive ? 'nav-link active' : 'nav-link'
        }>
          ✅ Consents
        </NavLink>
        <NavLink to="/audit-logs" className={({ isActive }) =>
          isActive ? 'nav-link active' : 'nav-link'
        }>
          📋 Audit Logs
        </NavLink>
      </nav>

      <main className="content">
        <Outlet />
      </main>
    </div>
  )
}

function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route element={<ProtectedRoute />}>
          <Route path="/" element={<Layout />}>
            <Route index element={<Dashboard />} />
            <Route path="students" element={<Students />} />
            <Route path="classes" element={<Classes />} />
            <Route path="class-students" element={<ClassStudents />} />
            <Route path="years" element={<Years />} />
            <Route path="subjects" element={<Subjects />} />
            <Route path="attendance" element={<Attendance />} />
            <Route path="scores" element={<Scores />} />
            <Route path="reports" element={<Reports />} />
            <Route path="conducts" element={<Conducts />} />
            <Route path="consents" element={<Consents />} />
            <Route path="audit-logs" element={<AuditLogs />} />
            <Route path="profile" element={<Profile />} />
          </Route>
        </Route>
      </Routes>
    </BrowserRouter>
  )
}

createRoot(document.getElementById('root')).render(
  <AuthProvider>
    <App />
  </AuthProvider>
);

