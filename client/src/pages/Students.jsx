import React, { useEffect, useState } from 'react'
import api from '../services/api.js'
import { useAuth } from '../contexts/AuthContext.jsx';

export default function Students() {
  const [students, setStudents] = useState([])
  const [form, setForm] = useState({ code: '', fullName: '', classId: '' })
  const [loading, setLoading] = useState(false)
  const { user } = useAuth();

  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('STUDYING');
  const [page, setPage] = useState(1);
  const [pagination, setPagination] = useState({ total: 0, totalPages: 0, limit: 10 });
  const [debouncedSearch, setDebouncedSearch] = useState('');
  const [classes, setClasses] = useState([]);
  const [showClassModal, setShowClassModal] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);

  // Debounce search
  useEffect(() => {
    const timer = setTimeout(() => {
      setDebouncedSearch(search);
      setPage(1); // Reset to page 1 when search changes
    }, 500);
    return () => clearTimeout(timer);
  }, [search]);

  // Fetch data
  useEffect(() => {
    setLoading(true)
    const params = new URLSearchParams();
    if (debouncedSearch) params.append('search', debouncedSearch);
    if (status) params.append('status', status);
    params.append('page', page);
    params.append('limit', 10);

    api.get(`/students?${params.toString()}`)
      .then(r => {
        setStudents(r.data.data || r.data)
        if (r.data.pagination) {
          setPagination(r.data.pagination)
        }
      })
      .catch(err => {
        console.error('Error loading students:', err)
        setStudents([])
      })
      .finally(() => {
        setLoading(false)
      })
  }, [page, debouncedSearch, status])

  // Load classes for dropdown
  useEffect(() => {
    if (user?.role === 'ADMIN') {
      api.get('/classes?limit=100').then(r => {
        setClasses(r.data.data || r.data)
      })
    }
  }, [user])

  const submit = async (e) => {
    e.preventDefault()
    if (!form.code || !form.fullName) return

    setLoading(true)
    try {
      // Create student
      const response = await api.post('/students', { code: form.code, full_name: form.fullName })
      const newStudent = response.data
      
      // Add to class if selected
      if (form.classId) {
        await api.post(`/classes/${form.classId}/students`, { student_id: newStudent.id })
      }
      
      setForm({ code: '', fullName: '', classId: '' })
      setPage(1) // Reload by resetting page
      alert('Đã thêm học sinh thành công' + (form.classId ? ' và phân lớp' : ''))
    } catch (error) {
      console.error('Error adding student:', error)
      alert('Thêm học sinh thất bại')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className="card">
        <h3>👥 Quản lý học sinh</h3>

        <div style={{ 
          display: 'flex', 
          justifyContent: 'space-between', 
          marginBottom: '2rem', 
          gap: '1rem', 
          flexWrap: 'wrap',
          background: '#f8fafc',
          padding: '1rem',
          borderRadius: '12px',
          border: '1px solid #e5e7eb'
        }}>
          <div style={{ flex: '1', minWidth: '250px' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151', fontSize: '0.875rem' }}>
              🔍 Tìm kiếm
            </label>
            <input
              placeholder="Tìm theo tên hoặc mã học sinh..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                border: '2px solid #e5e7eb',
                borderRadius: '8px',
                fontSize: '1rem',
              }}
            />
          </div>
          <div style={{ minWidth: '200px' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151', fontSize: '0.875rem' }}>
              📊 Trạng thái
            </label>
            <select
              value={status}
              onChange={e => setStatus(e.target.value)}
              style={{
                width: '100%',
                padding: '0.75rem 1rem',
                border: '2px solid #e5e7eb',
                borderRadius: '8px',
                fontSize: '1rem',
                background: 'white',
                cursor: 'pointer',
                appearance: 'auto',
                WebkitAppearance: 'menulist',
                MozAppearance: 'menulist'
              }}
            >
              <option value="STUDYING">Đang học</option>
              <option value="MOVED">Đã chuyển đi</option>
              <option value="GRADUATED">Đã tốt nghiệp</option>
              <option value="">Tất cả</option>
            </select>
          </div>
        </div>

        {user?.role === 'ADMIN' && (
          <form onSubmit={submit} style={{
            display: 'grid',
            gridTemplateColumns: '1fr 2fr 2fr auto',
            gap: '1rem',
            marginBottom: '2rem',
            alignItems: 'end',
            background: '#f8fafc',
            padding: '1.5rem',
            borderRadius: '12px',
            border: '1px solid #e5e7eb'
          }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151', fontSize: '0.875rem' }}>
                Mã học sinh *
              </label>
              <input
                placeholder="VD: HS001"
                value={form.code}
                onChange={e => setForm({ ...form, code: e.target.value })}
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
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151', fontSize: '0.875rem' }}>
                Họ và tên *
              </label>
              <input
                placeholder="Nhập họ và tên"
                value={form.fullName}
                onChange={e => setForm({ ...form, fullName: e.target.value })}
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
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151', fontSize: '0.875rem' }}>
                Phân lớp (tùy chọn)
              </label>
              <select
                value={form.classId}
                onChange={e => setForm({ ...form, classId: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  border: '2px solid #e5e7eb',
                  borderRadius: '8px',
                  fontSize: '1rem',
                  background: 'white',
                  cursor: 'pointer'
                }}
              >
                <option value="">Không phân lớp</option>
                {classes.map(c => (
                  <option key={c.id} value={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <button
              type="submit"
              disabled={loading || !form.code || !form.fullName}
              style={{
                padding: '0.75rem 2rem',
                background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                fontSize: '1rem',
                fontWeight: '500',
                cursor: 'pointer',
                opacity: loading || !form.code || !form.fullName ? 0.6 : 1,
              }}
            >
              {loading ? '⏳' : '➕ Thêm'}
            </button>
          </form>
        )}

        {students.length > 0 ? (
          <div style={{
            background: 'white',
            borderRadius: '12px',
            overflow: 'hidden',
            border: '1px solid #e5e7eb'
          }}>
            <div style={{
              display: 'grid',
              gridTemplateColumns: '80px 1fr 2fr 200px 120px',
              gap: '1rem',
              padding: '1rem',
              background: '#f8fafc',
              fontWeight: '600',
              color: '#374151',
              borderBottom: '1px solid #e5e7eb'
            }}>
              <div>STT</div>
              <div>Mã số</div>
              <div>Họ và tên</div>
              <div>Trạng thái</div>
              <div>Thao tác</div>
            </div>

            {students.map((s, index) => {
              const statusMap = {
                'STUDYING': { label: 'Đang học', color: '#10b981', bg: '#d1fae5' },
                'MOVED': { label: 'Đã chuyển đi', color: '#f59e0b', bg: '#fef3c7' },
                'GRADUATED': { label: 'Đã tốt nghiệp', color: '#6366f1', bg: '#e0e7ff' },
              }
              const statusInfo = statusMap[s.status] || { label: s.status, color: '#6b7280', bg: '#f3f4f6' }

              const handleStatusChange = async (studentId, newStatus, studentName) => {
                // If changing to STUDYING, show class selection modal
                if (newStatus === 'STUDYING') {
                  setSelectedStudent({ id: studentId, name: studentName, newStatus })
                  setShowClassModal(true)
                  return
                }
                
                // Normal status change
                setLoading(true)
                try {
                  await api.put(`/students/${studentId}`, { status: newStatus })
                  
                  // If new status doesn't match current filter, remove from list
                  if (status && newStatus !== status) {
                    setStudents(prev => prev.filter(student => student.id !== studentId))
                    
                    // Special message for MOVED/GRADUATED
                    if (newStatus === 'MOVED' || newStatus === 'GRADUATED') {
                      alert('Đã cập nhật trạng thái thành công.\n\nLưu ý: Học sinh đã được gỡ khỏi tất cả các lớp.')
                    } else {
                      alert('Đã cập nhật trạng thái thành công.')
                    }
                  } else {
                    // Update local state immediately
                    setStudents(prev => prev.map(student => 
                      student.id === studentId 
                        ? { ...student, status: newStatus }
                        : student
                    ))
                    
                    // Special message for MOVED/GRADUATED
                    if (newStatus === 'MOVED' || newStatus === 'GRADUATED') {
                      alert('Đã cập nhật trạng thái thành công.\n\nLưu ý: Học sinh đã được gỡ khỏi tất cả các lớp.')
                    } else {
                      alert('Đã cập nhật trạng thái thành công')
                    }
                  }
                } catch (e) {
                  alert('Cập nhật trạng thái thất bại')
                } finally {
                  setLoading(false)
                }
              }

              return (
                <div
                  key={s.id}
                  style={{
                    display: 'grid',
                    gridTemplateColumns: '80px 1fr 2fr 200px 120px',
                    gap: '1rem',
                    padding: '1rem',
                    borderBottom: '1px solid #f1f5f9',
                    transition: 'background 0.2s ease',
                    alignItems: 'center'
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = '#f8fafc'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}
                >
                  <div style={{ color: '#6b7280', fontWeight: '500' }}>#{index + 1}</div>
                  <div style={{ fontFamily: 'monospace', color: '#4f46e5', fontWeight: '600' }}>{s.code}</div>
                  <div style={{ fontWeight: '500' }}>{s.fullName || s.full_name}</div>
                  <div>
                    {user?.role === 'ADMIN' ? (
                      <select
                        value={s.status}
                        onChange={(e) => handleStatusChange(s.id, e.target.value, s.full_name)}
                        disabled={loading}
                        style={{
                          width: '100%',
                          padding: '0.5rem 0.75rem',
                          border: '2px solid #e5e7eb',
                          borderRadius: '8px',
                          fontSize: '0.875rem',
                          fontWeight: '500',
                          background: statusInfo.bg,
                          color: statusInfo.color,
                          cursor: 'pointer',
                          appearance: 'auto'
                        }}
                      >
                        <option value="STUDYING">Đang học</option>
                        <option value="MOVED">Đã chuyển đi</option>
                        <option value="GRADUATED">Đã tốt nghiệp</option>
                      </select>
                    ) : (
                      <span style={{
                        padding: '0.5rem 0.75rem',
                        borderRadius: '8px',
                        fontSize: '0.875rem',
                        fontWeight: '500',
                        background: statusInfo.bg,
                        color: statusInfo.color,
                        display: 'inline-block'
                      }}>
                        {statusInfo.label}
                      </span>
                    )}
                  </div>
                  <div>
                    {user?.role === 'ADMIN' && (
                      <button
                        onClick={async () => {
                          if (!confirm(`Xóa học sinh ${s.full_name}?\n\nLưu ý: Tất cả điểm số, điểm danh và phân lớp của học sinh này sẽ bị xóa.`)) return
                          setLoading(true)
                          try {
                            await api.delete(`/students/${s.id}`)
                            alert('Đã xóa học sinh thành công')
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
              )
            })}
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
            <div style={{ fontSize: '4rem', marginBottom: '1rem' }}>👥</div>
            <h4 style={{ marginBottom: '0.5rem', color: '#374151' }}>Chưa có học sinh nào</h4>
            <p>Hãy thêm học sinh đầu tiên bằng form ở trên</p>
          </div>
        )}

        {/* Class Selection Modal */}
        {showClassModal && selectedStudent && (
          <div style={{
            position: 'fixed',
            top: 0,
            left: 0,
            right: 0,
            bottom: 0,
            background: 'rgba(0,0,0,0.5)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            zIndex: 1000
          }}>
            <div style={{
              background: 'white',
              borderRadius: '16px',
              padding: '2rem',
              maxWidth: '500px',
              width: '90%',
              maxHeight: '80vh',
              overflow: 'auto'
            }}>
              <h3 style={{ marginTop: 0 }}>Phân lớp cho {selectedStudent.name}</h3>
              <p style={{ color: '#64748b' }}>Chọn lớp để phân công học sinh:</p>
              
              <div style={{ display: 'grid', gap: '0.5rem', marginBottom: '1.5rem' }}>
                {classes.map(c => (
                  <button
                    key={c.id}
                    onClick={async () => {
                      setLoading(true)
                      try {
                        await api.put(`/students/${selectedStudent.id}`, { status: selectedStudent.newStatus })
                        await api.post(`/classes/${c.id}/students`, { student_id: selectedStudent.id })
                        
                        if (status && selectedStudent.newStatus !== status) {
                          setStudents(prev => prev.filter(s => s.id !== selectedStudent.id))
                        } else {
                          setStudents(prev => prev.map(s => 
                            s.id === selectedStudent.id ? { ...s, status: selectedStudent.newStatus } : s
                          ))
                        }
                        
                        alert(`Đã cập nhật trạng thái và phân lớp ${c.name} thành công!`)
                        setShowClassModal(false)
                      } catch (e) {
                        console.error(e)
                        alert('Lỗi: ' + (e.response?.data?.error || e.message))
                      } finally {
                        setLoading(false)
                      }
                    }}
                    disabled={loading}
                    style={{
                      padding: '1rem',
                      background: 'white',
                      border: '2px solid #e5e7eb',
                      borderRadius: '8px',
                      cursor: 'pointer',
                      textAlign: 'left',
                      transition: 'all 0.2s',
                      fontWeight: '500'
                    }}
                    onMouseEnter={e => {
                      e.currentTarget.style.borderColor = '#4f46e5'
                      e.currentTarget.style.background = '#f8fafc'
                    }}
                    onMouseLeave={e => {
                      e.currentTarget.style.borderColor = '#e5e7eb'
                      e.currentTarget.style.background = 'white'
                    }}
                  >
                    📚 {c.name} - Khối {c.grade}
                  </button>
                ))}
              </div>
              
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  onClick={async () => {
                    setLoading(true)
                    try {
                      await api.put(`/students/${selectedStudent.id}`, { status: selectedStudent.newStatus })
                      
                      if (status && selectedStudent.newStatus !== status) {
                        setStudents(prev => prev.filter(s => s.id !== selectedStudent.id))
                      } else {
                        setStudents(prev => prev.map(s => 
                          s.id === selectedStudent.id ? { ...s, status: selectedStudent.newStatus } : s
                        ))
                      }
                      
                      alert('Đã cập nhật trạng thái (không phân lớp)')
                      setShowClassModal(false)
                    } catch (e) {
                      alert('Lỗi: ' + (e.response?.data?.error || e.message))
                    } finally {
                      setLoading(false)
                    }
                  }}
                  disabled={loading}
                  style={{
                    flex: 1,
                    padding: '0.75rem',
                    background: '#f1f5f9',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: '500'
                  }}
                >
                  Bỏ qua
                </button>
                <button
                  onClick={() => setShowClassModal(false)}
                  style={{
                    flex: 1,
                    padding: '0.75rem',
                    background: '#ef4444',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: 'pointer',
                    fontWeight: '500'
                  }}
                >
                  Hủy
                </button>
              </div>
            </div>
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
              Hiển thị {((page - 1) * pagination.limit) + 1} - {Math.min(page * pagination.limit, pagination.total)} / {pagination.total} học sinh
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
                  // Show first, last, current, and adjacent pages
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

