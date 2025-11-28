import React, { useEffect, useState } from 'react'
import api from '../services/api.js'
import { useAuth } from '../contexts/AuthContext.jsx'

export default function Years() {
  const { user } = useAuth()
  const [years, setYears] = useState([])
  const [form, setForm] = useState({
    name: '',
    start_date: '',
    end_date: ''
  })
  const [loading, setLoading] = useState(false)
  const [showPromoteModal, setShowPromoteModal] = useState(false)
  const [promoteForm, setPromoteForm] = useState({ fromYearId: '', toYearId: '' })

  const load = () => {
    api.get('/years').then(r => setYears(r.data.data || r.data))
  }

  useEffect(() => { load() }, [])

  const submit = async (e) => {
    e.preventDefault()
    if (!form.name || !form.start_date || !form.end_date) return
    setLoading(true)
    try {
      await api.post('/years', {
        name: form.name,
        start_date: new Date(form.start_date).toISOString(),
        end_date: new Date(form.end_date).toISOString()
      })
      setForm({ name: '', start_date: '', end_date: '' })
      load()
    } catch (e) {
      console.error(e)
      alert('Thêm năm học thất bại')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className="card">
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1.5rem' }}>
          <h3 style={{ margin: 0 }}>📅 Quản lý năm học</h3>
          {user?.role === 'ADMIN' && years.length >= 2 && (
            <button
              onClick={() => setShowPromoteModal(true)}
              style={{
                padding: '0.75rem 1.5rem',
                background: 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontWeight: '500',
                fontSize: '1rem'
              }}
            >
              🎓 Lên lớp
            </button>
          )}
        </div>

        {user?.role === 'ADMIN' && (
          <form onSubmit={submit} style={{ 
            display: 'grid', 
            gridTemplateColumns: '2fr 1fr 1fr auto', 
            gap: '1rem', 
            marginBottom: '1.5rem',
            alignItems: 'end'
          }}>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                Tên năm học
              </label>
              <input
                placeholder="Ví dụ: 2025-2026"
                value={form.name}
                onChange={e => setForm({ ...form, name: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  border: '2px solid #e5e7eb',
                  borderRadius: '8px'
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                Ngày bắt đầu
              </label>
              <input
                type="date"
                value={form.start_date}
                onChange={e => setForm({ ...form, start_date: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  border: '2px solid #e5e7eb',
                  borderRadius: '8px'
                }}
              />
            </div>
            <div>
              <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                Ngày kết thúc
              </label>
              <input
                type="date"
                value={form.end_date}
                onChange={e => setForm({ ...form, end_date: e.target.value })}
                style={{
                  width: '100%',
                  padding: '0.75rem 1rem',
                  border: '2px solid #e5e7eb',
                  borderRadius: '8px'
                }}
              />
            </div>
            <button 
              type="submit" 
              disabled={loading || !form.name || !form.start_date || !form.end_date} 
              style={{
                padding: '0.75rem 1.25rem',
                background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                color: 'white', 
                border: 'none', 
                borderRadius: '8px', 
                cursor: 'pointer',
                opacity: loading || !form.name || !form.start_date || !form.end_date ? 0.6 : 1
              }}
            >
              {loading ? '⏳' : '➕ Thêm'}
            </button>
          </form>
        )}

        {years.length > 0 ? (
          <div style={{ background: 'white', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
            {years.map((y, idx) => (
              <div 
                key={y.id} 
                style={{
                  display: 'flex',
                  justifyContent: 'space-between',
                  alignItems: 'center',
                  padding: '1rem',
                  borderBottom: idx < years.length - 1 ? '1px solid #f1f5f9' : 'none'
                }}
              >
                <span style={{ fontWeight: '500' }}>📚 {y.name}</span>
                <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                  <span className="status success">
                    <div className="status-dot"></div>
                    Đang hoạt động
                  </span>
                  {user?.role === 'ADMIN' && (
                    <button
                      onClick={async () => {
                        if (!confirm(`Xóa năm học ${y.name}?`)) return
                        setLoading(true)
                        try {
                          await api.delete(`/years/${y.id}`)
                          alert('Đã xóa năm học thành công')
                          load()
                        } catch (e) {
                          console.error('Delete error:', e)
                          const errorData = e.response?.data
                          
                          // If there are classes and can rollback
                          if (errorData?.canRollback) {
                            const shouldRollback = confirm(
                              `${errorData.error}\n\n` +
                              `Bạn có muốn HOÀN TÁC (Rollback)?\n\n` +
                              `• Học sinh sẽ quay lại lớp cũ\n` +
                              `• Học sinh đã tốt nghiệp sẽ chuyển về "Đang học"\n` +
                              `• Các lớp của năm này sẽ bị xóa\n\n` +
                              `Thao tác này không thể hoàn tác!`
                            )
                            
                            if (shouldRollback) {
                              try {
                                const response = await api.delete(`/years/${y.id}?rollback=true`)
                                alert(response.data.message || 'Đã hoàn tác thành công')
                                load()
                              } catch (rollbackError) {
                                console.error('Rollback error:', rollbackError)
                                alert('Lỗi khi hoàn tác: ' + (rollbackError.response?.data?.error || rollbackError.message))
                              }
                            }
                          } else {
                            const errorMsg = errorData?.error || 'Xóa thất bại'
                            alert(errorMsg)
                          }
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
          <div style={{ textAlign: 'center', padding: '2rem', color: '#64748b' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📅</div>
            <p>Chưa có năm học nào</p>
          </div>
        )}

        {/* Promote Modal */}
        {showPromoteModal && (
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
              maxWidth: '600px',
              width: '90%'
            }}>
              <h3 style={{ marginTop: 0 }}>🎓 Lên lớp cho năm học mới</h3>
              <p style={{ color: '#64748b', marginBottom: '1.5rem' }}>
                Chức năng này sẽ tự động:
                <br />• Tạo lớp mới cho năm học mới (lớp 6→7, 7→8, 8→9)
                <br />• Chuyển học sinh sang lớp mới
                <br />• Đổi trạng thái học sinh lớp 9 thành "Đã tốt nghiệp"
              </p>

              <div style={{ display: 'grid', gap: '1rem', marginBottom: '1.5rem' }}>
                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                    Từ năm học:
                  </label>
                  <select
                    value={promoteForm.fromYearId}
                    onChange={e => setPromoteForm({ ...promoteForm, fromYearId: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      border: '2px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '1rem',
                      background: 'white'
                    }}
                  >
                    <option value="">Chọn năm học cũ</option>
                    {years.map(y => (
                      <option key={y.id} value={y.id}>{y.name}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: '500', color: '#374151' }}>
                    Sang năm học:
                  </label>
                  <select
                    value={promoteForm.toYearId}
                    onChange={e => setPromoteForm({ ...promoteForm, toYearId: e.target.value })}
                    style={{
                      width: '100%',
                      padding: '0.75rem 1rem',
                      border: '2px solid #e5e7eb',
                      borderRadius: '8px',
                      fontSize: '1rem',
                      background: 'white'
                    }}
                  >
                    <option value="">Chọn năm học mới</option>
                    {years.filter(y => y.id !== Number(promoteForm.fromYearId)).map(y => (
                      <option key={y.id} value={y.id}>{y.name}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div style={{
                background: '#fef3c7',
                border: '1px solid #fbbf24',
                borderRadius: '8px',
                padding: '1rem',
                marginBottom: '1.5rem'
              }}>
                <strong style={{ color: '#92400e' }}>⚠️ Cảnh báo:</strong>
                <p style={{ margin: '0.5rem 0 0 0', color: '#92400e', fontSize: '0.875rem' }}>
                  Thao tác này không thể hoàn tác. Hãy chắc chắn bạn đã backup dữ liệu trước khi thực hiện.
                </p>
              </div>

              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <button
                  onClick={async () => {
                    if (!promoteForm.fromYearId || !promoteForm.toYearId) {
                      alert('Vui lòng chọn cả hai năm học')
                      return
                    }

                    if (!confirm('Bạn có chắc chắn muốn lên lớp? Thao tác này không thể hoàn tác!')) {
                      return
                    }

                    setLoading(true)
                    try {
                      const response = await api.post('/years/promote', {
                        fromYearId: Number(promoteForm.fromYearId),
                        toYearId: Number(promoteForm.toYearId)
                      })
                      alert(response.data.message)
                      setShowPromoteModal(false)
                      setPromoteForm({ fromYearId: '', toYearId: '' })
                    } catch (e) {
                      console.error(e)
                      alert('Lỗi: ' + (e.response?.data?.error || e.message))
                    } finally {
                      setLoading(false)
                    }
                  }}
                  disabled={loading || !promoteForm.fromYearId || !promoteForm.toYearId}
                  style={{
                    flex: 1,
                    padding: '0.75rem',
                    background: loading || !promoteForm.fromYearId || !promoteForm.toYearId 
                      ? '#e5e7eb' 
                      : 'linear-gradient(135deg, #10b981 0%, #059669 100%)',
                    color: 'white',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: loading || !promoteForm.fromYearId || !promoteForm.toYearId ? 'not-allowed' : 'pointer',
                    fontWeight: '500'
                  }}
                >
                  {loading ? '⏳ Đang xử lý...' : '✓ Xác nhận lên lớp'}
                </button>
                <button
                  onClick={() => {
                    setShowPromoteModal(false)
                    setPromoteForm({ fromYearId: '', toYearId: '' })
                  }}
                  disabled={loading}
                  style={{
                    flex: 1,
                    padding: '0.75rem',
                    background: '#f1f5f9',
                    border: 'none',
                    borderRadius: '8px',
                    cursor: loading ? 'not-allowed' : 'pointer',
                    fontWeight: '500'
                  }}
                >
                  Hủy
                </button>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

