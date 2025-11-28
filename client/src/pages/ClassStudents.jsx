import React, { useEffect, useMemo, useState } from 'react'
import api from '../services/api.js'
import { useAuth } from '../contexts/AuthContext.jsx'

export default function ClassStudents() {
  const { user } = useAuth()
  const isAdmin = user?.role === 'ADMIN'

  const [classes, setClasses] = useState([])
  const [classId, setClassId] = useState(0)
  const [roster, setRoster] = useState([])

  const [search, setSearch] = useState('')
  const [searchResults, setSearchResults] = useState([])
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api.get('/classes?limit=100').then(r => {
      const classList = r.data.data || r.data
      setClasses(classList)
      if (classList[0]) setClassId(classList[0].id)
    })
  }, [])

  const loadRoster = () => {
    if (!classId) return
    api.get(`/classes/${classId}/students`).then(r => setRoster(r.data))
  }

  useEffect(() => { loadRoster() }, [classId])

  useEffect(() => {
    const t = setTimeout(() => {
      if (!search) { setSearchResults([]); return }
      api.get(`/students?search=${encodeURIComponent(search)}&limit=50`)
        .then(r => setSearchResults(r.data.data || r.data))
    }, 400)
    return () => clearTimeout(t)
  }, [search])

  const inRosterIds = useMemo(() => new Set(roster.map(s => s.id)), [roster])

  const addToClass = async (student_id) => {
    if (!isAdmin) return
    setLoading(true)
    try {
      await api.post(`/classes/${classId}/students`, { student_id })
      loadRoster()
    } catch (e) {
      console.error(e)
      alert('Thêm vào lớp thất bại')
    } finally { setLoading(false) }
  }

  const removeFromClass = async (student_id) => {
    if (!isAdmin) return
    if (!confirm('Gỡ học sinh này khỏi lớp?')) return
    setLoading(true)
    try {
      await api.delete(`/classes/${classId}/students/${student_id}`)
      loadRoster()
    } catch (e) {
      console.error(e)
      alert('Gỡ khỏi lớp thất bại')
    } finally { setLoading(false) }
  }

  return (
    <div>
      <div className="card">
        <h3>👥 Sĩ số lớp</h3>
        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          <select value={classId} onChange={e => setClassId(Number(e.target.value))}
            style={{ padding: '0.6rem 1rem', borderRadius: 8, border: '2px solid #e5e7eb' }}>
            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <input placeholder="Tìm học sinh để thêm..." value={search} onChange={e => setSearch(e.target.value)}
            style={{ flex: 1, minWidth: 260, padding: '0.6rem 1rem', borderRadius: 8, border: '2px solid #e5e7eb' }} />
        </div>

        {search && (
          <div className="card" style={{ background: '#f8fafc', border: '1px dashed #e2e8f0' }}>
            <h4>Kết quả tìm kiếm</h4>
            {searchResults.length === 0 ? (
              <div style={{ color: '#64748b' }}>Không có kết quả</div>
            ) : (
              <div>
                {searchResults.map((s, index) => (
                  <div key={s.id} style={{ display: 'grid', gridTemplateColumns: '80px 1fr 2fr auto', gap: '1rem', padding: '0.5rem 0', borderBottom: '1px solid #eef2f7' }}>
                    <div>#{index + 1}</div>
                    <div style={{ fontFamily: 'monospace', color: '#4f46e5', fontWeight: 600 }}>{s.code}</div>
                    <div>{s.fullName || s.full_name}</div>
                    <div>
                      {inRosterIds.has(s.id) ? (
                        <span className="status success"><div className="status-dot"></div>Đã trong lớp</span>
                      ) : (
                        <button disabled={loading || !isAdmin} onClick={() => addToClass(s.id)}
                          style={{ padding: '0.4rem 0.8rem', background: '#10b981', color: '#fff', border: 'none', borderRadius: 8 }}>+ Thêm</button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        <h4 style={{ margin: '1rem 0' }}>Danh sách trong lớp</h4>
        {roster.length === 0 ? (
          <div style={{ padding: '1rem', color: '#64748b' }}>Chưa có học sinh trong lớp</div>
        ) : (
          <div style={{ background: 'white', borderRadius: 12, border: '1px solid #e5e7eb' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '80px 1fr 2fr auto', gap: '1rem', padding: '1rem', background: '#f8fafc', fontWeight: 600 }}>
              <div>STT</div>
              <div>Mã</div>
              <div>Họ và tên</div>
              <div>Thao tác</div>
            </div>
            {roster.map((s, index) => (
              <div key={s.id} style={{ display: 'grid', gridTemplateColumns: '80px 1fr 2fr auto', gap: '1rem', padding: '0.75rem 1rem', borderTop: '1px solid #f1f5f9', alignItems: 'center' }}>
                <div>#{index + 1}</div>
                <div style={{ fontFamily: 'monospace', color: '#4f46e5', fontWeight: 600 }}>{s.code}</div>
                <div>{s.fullName || s.full_name}</div>
                <div style={{ display: 'flex', gap: '0.5rem' }}>
                  {isAdmin && (
                    <>
                      <select
                        onChange={async (e) => {
                          const newClassId = Number(e.target.value)
                          if (!newClassId || newClassId === classId) {
                            e.target.value = classId
                            return
                          }
                          const newClassName = classes.find(c => c.id === newClassId)?.name
                          if (!confirm(`Chuyển ${s.full_name || s.fullName} sang lớp ${newClassName}?`)) {
                            e.target.value = classId
                            return
                          }
                          setLoading(true)
                          try {
                            // Remove from current class
                            await api.delete(`/classes/${classId}/students/${s.id}`)
                            // Add to new class
                            await api.post(`/classes/${newClassId}/students`, { student_id: s.id })
                            // Remove from local state immediately
                            setRoster(prev => prev.filter(student => student.id !== s.id))
                            alert('Đã chuyển lớp thành công')
                          } catch (err) {
                            console.error(err)
                            alert('Chuyển lớp thất bại: ' + (err.response?.data?.error || err.message))
                            // Reload on error
                            if (classId) {
                              api.get(`/classes/${classId}/students`).then(r => setRoster(r.data))
                            }
                          } finally {
                            setLoading(false)
                            e.target.value = classId // Reset dropdown
                          }
                        }}
                        disabled={loading}
                        value={classId}
                        style={{ padding: '0.4rem 0.6rem', border: '1px solid #e5e7eb', borderRadius: 6, fontSize: '0.875rem', cursor: 'pointer' }}
                      >
                        <option value={classId}>Chuyển lớp...</option>
                        {classes.filter(c => c.id !== classId).map(c => (
                          <option key={c.id} value={c.id}>{c.name}</option>
                        ))}
                      </select>
                      <button onClick={() => removeFromClass(s.id)} disabled={loading}
                        style={{ padding: '0.4rem 0.8rem', background: '#ef4444', color: '#fff', border: 'none', borderRadius: 6, fontSize: '0.875rem' }}>Gỡ</button>
                    </>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

