import React, { useEffect, useState } from 'react'
import api from '../services/api.js'
import { useAuth } from '../contexts/AuthContext.jsx';

export default function Classes() {
  const { user } = useAuth();
  const [classes, setClasses] = useState([])
  const [years, setYears] = useState([])
  const [form, setForm] = useState({ name: '', grade: 6, yearId: 1 })
  const [loading, setLoading] = useState(false)
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 0, limit: 10 });

  useEffect(() => {
    setLoading(true)
    Promise.all([
      api.get(`/classes?page=${page}&limit=10`).then(r => {
        setClasses(r.data.data || r.data)
        if (r.data.pagination) {
          setPagination(r.data.pagination)
        }
      }).catch(err => {
        console.error('Error loading classes:', err)
        setClasses([])
      }),
      api.get('/years').then(r => {
        setYears(r.data.data || r.data)
        const yearsList = r.data.data || r.data
        if (yearsList[0]) setForm(f => ({ ...f, yearId: yearsList[0].id }))
      }).catch(err => {
        console.error('Error loading years:', err)
        setYears([])
      })
    ]).finally(() => setLoading(false))
  }, [page])

  const submit = async (e) => {
    e.preventDefault()
    if (!form.name) return
    
    setLoading(true)
    try {
      await api.post('/classes', form)
      setForm({ ...form, name: '' })
      setPage(1) // Trigger reload
    } catch (error) {
      console.error('Error adding class:', error)
      alert('Thêm lớp thất bại')
    } finally {
      setLoading(false)
    }
  }

  const getGradeColor = (grade) => {
    const colors = {
      6: '#3b82f6',
      7: '#10b981',
      8: '#f59e0b',
      9: '#ef4444'
    }
    return colors[grade] || '#6b7280'
  }

  return (
    <div>
      <div className="card">
        <h3>📚 Quản lý lớp học</h3>
        
        {user?.role === 'ADMIN' && (
          <form onSubmit={submit} style={{
            display: 'grid',
            gridTemplateColumns: '2fr 1fr 2fr auto',
            gap: '1rem',
            marginBottom: '2rem',
            alignItems: 'end',
            background: '#f8fafc',
            padding: '1.5rem',
            borderRadius: '12px',
            border: '1px solid #e5e7eb'
          }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                Tên lớp
              </label>
              <input
                placeholder="Ví dụ: 6A1, 7B2..."
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  border: '2px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '1rem',
                }}
              />
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                Khối
              </label>
              <select
                value={form.grade}
                onChange={e => setForm({ ...form, grade: Number(e.target.value) })}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  border: '2px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '1rem',
                  background: 'white',
                }}
              >
                <option value={6}>Khối 6</option>
                <option value={7}>Khối 7</option>
                <option value={8}>Khối 8</option>
                <option value={9}>Khối 9</option>
              </select>
            </div>

            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                Năm học
              </label>
              <select
                value={form.yearId}
                onChange={e => setForm({ ...form, yearId: Number(e.target.value) })}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  border: '2px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '1rem',
                  background: 'white',
                }}
              >
                {years.map(y => <option key={y.id} value={y.id}>{y.name}</option>)}
              </select>
            </div>

            <button
              type="submit"
              disabled={loading || !form.name}
              style={{
                padding: '0.75rem 2rem',
                background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '1rem',
                fontWeight: '500',
                cursor: 'pointer',
                opacity: loading || !form.name ? 0.6 : 1,
              }}
            >
              {loading ? '⏳' : '➕ Thêm'}
            </button>
          </form>
        )}

        {classes.length > 0 ? (
          <div style={{ 
            background: 'white',
            borderRadius: '12px',
            overflow: 'hidden',
            border: '1px solid #e5e7eb'
          }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '80px 2fr 1fr 2fr 120px',
              gap: '1rem',
              padding: '1rem',
              background: '#f8fafc',
              fontWeight: '600',
              color: '#374151',
              borderBottom: '1px solid #e5e7eb'
            }}>
              <div>STT</div>
              <div>Tên lớp</div>
              <div>Khối</div>
              <div>Năm học</div>
              <div>Thao tác</div>
            </div>

            {classes.map((c, index) => (
              <div
                key={c.id}
                style={{
                  display: 'grid',
                  gridTemplateColumns: '80px 2fr 1fr 2fr 120px',
                  gap: '1rem',
                  padding: '1rem',
                  borderBottom: '1px solid #f1f5f9',
                  transition: 'background 0.2s ease'
                }}
                onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
              >
                <div style={{ color: '#6b7280', fontWeight: '500' }}>#{index + 1}</div>
                <div style={{ fontWeight: '600', color: '#1e293b' }}>{c.name}</div>
                <div>
                  <span style={{
                    background: getGradeColor(c.grade),
                    color: 'white',
                    padding: '0.25rem 0.75rem',
                    borderRadius: '50px',
                    fontSize: '0.875rem',
                    fontWeight: '500'
                  }}>
                    Khối {c.grade}
                  </span>
                </div>
                <div style={{ color: '#4f46e5', fontWeight: '500' }}>📅 {c.year?.name || 'N/A'}</div>
                <div>
                  {user?.role === 'ADMIN' && (
                    <button
                      onClick={async () => {
                        if (!confirm(`Xóa lớp ${c.name}?\n\nLưu ý: Tất cả điểm số, điểm danh và phân lớp sẽ bị xóa.`)) return
                        setLoading(true)
                        try {
                          await api.delete(`/classes/${c.id}`)
                          alert('Đã xóa lớp thành công')
                          setPage(p => p) // Trigger reload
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
              </div>
            ))}
          </div>
        ) : (
          <div style={{
            textAlign: 'center',
            padding: '3rem',
            color: '#64748b',
            background: '#f8fafc',
            borderRadius: '12px',
            border: '2px dashed #e2e8f0'
          }}>
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>📚</div>
            <h4 style={{ marginBottom: '0.5rem', color: '#374151' }}>Chưa có lớp học nào</h4>
            <p>Hãy tạo lớp học đầu tiên bằng form ở trên</p>
          </div>
        )}

        {/* Pagination */}
        {pagination.totalPages > 1 && (
          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
            marginTop: '1.5rem',
            padding: '1rem',
            background: '#f8fafc',
            borderRadius: '12px',
            border: '1px solid #e5e7eb'
          }}>
            <div style={{ color: '#64748b', fontSize: '0.875rem' }}>
              Hiển thị {((page - 1) * pagination.limit) + 1} - {Math.min(page * pagination.limit, pagination.total)} / {pagination.total} lớp học
            </div>
            <div style={{ display: 'flex', gap: '0.5rem' }}>
              <button
                onClick={() => setPage(p => Math.max(1, p - 1))}
                disabled={page === 1}
                style={{
                  padding: '0.5rem 1rem',
                  background: page === 1 ? '#e5e7eb' : 'white',
                  border: '2px solid #e5e7eb',
                  borderRadius: '8px',
                  cursor: page === 1 ? 'not-allowed' : 'pointer',
                  fontWeight: '500'
                }}
              >
                ← Trước
              </button>
              <div style={{ display: 'flex', gap: '0.25rem', alignItems: 'center' }}>
                {[...Array(pagination.totalPages)].map((_, i) => {
                  const pageNum = i + 1;
                  if (
                    pageNum === 1 ||
                    pageNum === pagination.totalPages ||
                    (pageNum >= page - 1 && pageNum <= page + 1)
                  ) {
                    return (
                      <button
                        key={pageNum}
                        onClick={() => setPage(pageNum)}
                        style={{
                          padding: '0.5rem 0.75rem',
                          background: page === pageNum ? 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)' : 'white',
                          color: page === pageNum ? 'white' : '#374151',
                          border: '2px solid #e5e7eb',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          fontWeight: '500',
                          minWidth: '40px'
                        }}
                      >
                        {pageNum}
                      </button>
                    );
                  } else if (pageNum === page - 2 || pageNum === page + 2) {
                    return <span key={pageNum} style={{ padding: '0 0.25rem' }}>...</span>;
                  }
                  return null;
                })}
              </div>
              <button
                onClick={() => setPage(p => Math.min(pagination.totalPages, p + 1))}
                disabled={page === pagination.totalPages}
                style={{
                  padding: '0.5rem 1rem',
                  background: page === pagination.totalPages ? '#e5e7eb' : 'white',
                  border: '2px solid #e5e7eb',
                  borderRadius: '8px',
                  cursor: page === pagination.totalPages ? 'not-allowed' : 'pointer',
                  fontWeight: '500'
                }}
              >
                Sau →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
