import React, { useEffect, useState } from 'react'
import api from '../services/api.js'
import { useAuth } from '../contexts/AuthContext.jsx'

export default function Subjects() {
  const { user } = useAuth()
  const [subjects, setSubjects] = useState([])
  const [form, setForm] = useState({ name: '' })
  const [loading, setLoading] = useState(false)

  const load = () => {
    api.get('/subjects').then(r => setSubjects(r.data.data || r.data))
  }

  useEffect(() => { load() }, [])

  const submit = async (e) => {
    e.preventDefault()
    if (!form.name) return
    setLoading(true)
    try {
      await api.post('/subjects', form)
      setForm({ name: '' })
      load()
    } catch (e) {
      alert('Thêm môn học thất bại')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className="card">
        <h3>📖 Quản lý môn học</h3>

        {user?.role === 'ADMIN' && (
          <form onSubmit={submit} style={{ 
            display: 'flex', 
            gap: '1rem', 
            marginBottom: '1.5rem',
            background: '#f8fafc',
            padding: '1.5rem',
            borderRadius: '12px',
            border: '1px solid #e5e7eb'
          }}>
            <input
              placeholder="Tên môn học"
              value={form.name}
              onChange={e => setForm({ name: e.target.value })}
              style={{
                flex: 1,
                padding: '0.75rem 1rem',
                border: '2px solid #e5e7eb',
                borderRadius: '8px',
                fontSize: '1rem'
              }}
            />
            <button 
              type="submit" 
              disabled={loading || !form.name} 
              style={{
                padding: '0.75rem 1.5rem',
                background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                color: 'white', 
                border: 'none', 
                borderRadius: '8px', 
                cursor: 'pointer',
                fontSize: '1rem',
                fontWeight: '500',
                opacity: loading || !form.name ? 0.6 : 1
              }}
            >
              {loading ? '⏳' : '➕ Thêm'}
            </button>
          </form>
        )}

        {subjects.length > 0 ? (
          <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
            {subjects.map((s, idx) => (
              <div 
                key={s.id}
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '1rem',
                  borderBottom: idx < subjects.length - 1 ? '1px solid #f1f5f9' : 'none'
                }}
              >
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <span style={{ color: '#64748b', fontSize: '0.875rem', minWidth: '60px' }}>ID: {s.id}</span>
                  <span style={{ fontWeight: '500' }}>📘 {s.name}</span>
                </div>
                {user?.role === 'ADMIN' && (
                  <button
                    onClick={async () => {
                      if (!confirm(`Xóa môn học ${s.name}?`)) return
                      setLoading(true)
                      try {
                        await api.delete(`/subjects/${s.id}`)
                        alert('Đã xóa môn học thành công')
                        load()
                      } catch (e) {
                        console.error('Delete error:', e)
                        const errorMsg = e.response?.data?.error || 'Xóa thất bại'
                        alert(errorMsg)
                      } finally {
                        setLoading(false)
                      }
                    }}
                    disabled={loading}
                    style={{
                      padding: '0.4rem 0.8rem',
                      background: '#ef4444',
                      color: 'white',
                      border: 'none',
                      borderRadius: '6px',
                      cursor: 'pointer',
                      fontSize: '0.875rem'
                    }}
                  >
                    🗑️ Xóa
                  </button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📖</div>
            <p>Chưa có môn học</p>
          </div>
        )}
      </div>
    </div>
  )
}

