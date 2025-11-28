import React, { useEffect, useState } from 'react'
import api from '../services/api.js'

export default function Dashboard() {
  const [health, setHealth] = useState(null)
  const [years, setYears] = useState([])
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalClasses: 0,
    totalSubjects: 0
  })

  useEffect(() => {
    api.get('/health').then(r => setHealth(r.data))
    api.get('/years').then(r => setYears(r.data.data || r.data))
    
    // Load real stats
    Promise.all([
      api.get('/students?limit=1'),
      api.get('/classes?limit=1'),
      api.get('/subjects')
    ]).then(([studentsRes, classesRes, subjectsRes]) => {
      setStats({
        totalStudents: studentsRes.data.pagination?.total || studentsRes.data.length,
        totalClasses: classesRes.data.pagination?.total || classesRes.data.length,
        totalSubjects: (subjectsRes.data.data || subjectsRes.data).length
      })
    })
  }, [])

  return (
    <div>
      <div className="card">
        <h3>📊 Tổng quan hệ thống</h3>

        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-number">{stats.totalStudents}</div>
            <div className="stat-label">Học sinh</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{stats.totalClasses}</div>
            <div className="stat-label">Lớp học</div>
          </div>
          <div className="stat-card">
            <div className="stat-number">{stats.totalSubjects}</div>
            <div className="stat-label">Môn học</div>
          </div>
        </div>

        <div style={{ marginBottom: '2rem' }}>
          <h4 style={{ marginBottom: '1rem', color: '#1e293b' }}>🔧 Trạng thái hệ thống</h4>
          <div className={`status ${health ? 'success' : 'loading'}`}>
            <div className="status-dot"></div>
            API Server: {health ? 'Hoạt động bình thường' : 'Đang kết nối...'}
          </div>
        </div>
      </div>

      <div className="card">
        <h3>📅 Năm học</h3>
        {years.length > 0 ? (
          <ul className="list">
            {years.map(y => (
              <li key={y.id} className="list-item">
                <span>📚 {y.name}</span>
                <span className="status success">
                  <div className="status-dot"></div>
                  Đang hoạt động
                </span>
              </li>
            ))}
          </ul>
        ) : (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📚</div>
            <p>Chưa có năm học nào được tạo</p>
          </div>
        )}
      </div>
    </div>
  )
}

