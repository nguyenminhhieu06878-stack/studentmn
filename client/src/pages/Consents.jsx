import React, { useEffect, useState } from 'react'
import api from '../services/api.js'

export default function Consents() {
  const [students, setStudents] = useState([])
  const [classes, setClasses] = useState([])
  const [loading, setLoading] = useState(false)
  const [filter, setFilter] = useState('all') // all, pending, approved
  const [selectedClass, setSelectedClass] = useState('all')
  const [searchTerm, setSearchTerm] = useState('')
  const [currentPage, setCurrentPage] = useState(1)
  const itemsPerPage = 20

  useEffect(() => {
    loadClasses()
    loadStudents()
  }, [])

  const loadClasses = async () => {
    try {
      const r = await api.get('/classes?limit=100')
      setClasses(r.data.data || r.data)
    } catch (e) {
      console.error(e)
    }
  }

  const loadStudents = async () => {
    setLoading(true)
    try {
      // Load students with consent in one query
      const r = await api.get('/consents/all')
      setStudents(r.data)
    } catch (e) {
      console.error(e)
      // Fallback: load students without consent data
      try {
        const r = await api.get('/students?limit=1000')
        const studentList = r.data.data || r.data
        setStudents(studentList.map(s => ({ ...s, consent: { consented: false } })))
      } catch (e2) {
        console.error(e2)
      }
    } finally {
      setLoading(false)
    }
  }

  const updateConsent = async (studentId, consented) => {
    try {
      const response = await api.post('/consents', {
        student_id: studentId,
        consented: consented,
        parent_signature: consented ? 'Đã ký' : null
      })
      
      console.log('Response:', response.data)
      
      // Reload
      await loadStudents()
      alert(consented ? '✅ Đã xác nhận đồng ý' : '❌ Đã hủy đồng ý')
    } catch (e) {
      console.error('Error details:', e.response?.data || e.message)
      alert(`Lỗi khi cập nhật: ${e.response?.data?.error || e.message}`)
    }
  }

  const filteredStudents = students.filter(s => {
    // Filter by consent status
    if (filter === 'pending' && s.consent?.consented) return false
    if (filter === 'approved' && !s.consent?.consented) return false
    
    // Filter by class
    if (selectedClass !== 'all') {
      const inClass = s.classes?.some(c => c.class_id === Number(selectedClass))
      if (!inClass) return false
    }
    
    // Filter by search term
    if (searchTerm) {
      const search = searchTerm.toLowerCase()
      const matchCode = s.code?.toLowerCase().includes(search)
      const matchName = s.full_name?.toLowerCase().includes(search)
      const matchParent = s.parent_name?.toLowerCase().includes(search)
      const matchPhone = s.parent_phone?.includes(search)
      if (!matchCode && !matchName && !matchParent && !matchPhone) return false
    }
    
    return true
  })

  // Pagination
  const totalPages = Math.ceil(filteredStudents.length / itemsPerPage)
  const startIndex = (currentPage - 1) * itemsPerPage
  const paginatedStudents = filteredStudents.slice(startIndex, startIndex + itemsPerPage)

  const stats = {
    total: students.length,
    approved: students.filter(s => s.consent?.consented).length,
    pending: students.filter(s => !s.consent?.consented).length,
    filtered: filteredStudents.length
  }

  // Reset to page 1 when filters change
  useEffect(() => {
    setCurrentPage(1)
  }, [filter, selectedClass, searchTerm])

  return (
    <div>
      <div className="card">
        <h3>✅ Quản lý Đồng ý Thu thập Dữ liệu</h3>
        
        <div style={{ marginBottom: '1.5rem', padding: '1rem', background: '#fef3c7', borderRadius: 8, border: '2px solid #fbbf24' }}>
          <p style={{ margin: 0, color: '#92400e', fontWeight: 500 }}>
            ⚠️ Theo Nghị định 13/2023, cần có sự đồng ý của phụ huynh trước khi thu thập và xử lý dữ liệu cá nhân học sinh
          </p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '1.5rem' }}>
          <div style={{ padding: '1rem', background: '#f8fafc', borderRadius: 8, border: '2px solid #e5e7eb' }}>
            <div style={{ fontSize: '2rem', fontWeight: 700, color: '#4f46e5' }}>{stats.total}</div>
            <div style={{ color: '#64748b', fontSize: '0.9rem' }}>Tổng học sinh</div>
          </div>
          <div style={{ padding: '1rem', background: '#dcfce7', borderRadius: 8, border: '2px solid #10b981' }}>
            <div style={{ fontSize: '2rem', fontWeight: 700, color: '#166534' }}>{stats.approved}</div>
            <div style={{ color: '#166534', fontSize: '0.9rem' }}>Đã đồng ý</div>
          </div>
          <div style={{ padding: '1rem', background: '#fee2e2', borderRadius: 8, border: '2px solid #ef4444' }}>
            <div style={{ fontSize: '2rem', fontWeight: 700, color: '#991b1b' }}>{stats.pending}</div>
            <div style={{ color: '#991b1b', fontSize: '0.9rem' }}>Chưa đồng ý</div>
          </div>
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          <button onClick={() => setFilter('all')}
            style={{ padding: '0.6rem 1rem', borderRadius: 8, border: filter === 'all' ? '2px solid #4f46e5' : '2px solid #e5e7eb', background: filter === 'all' ? '#4f46e5' : 'white', color: filter === 'all' ? 'white' : '#64748b', cursor: 'pointer' }}>
            Tất cả
          </button>
          <button onClick={() => setFilter('pending')}
            style={{ padding: '0.6rem 1rem', borderRadius: 8, border: filter === 'pending' ? '2px solid #ef4444' : '2px solid #e5e7eb', background: filter === 'pending' ? '#ef4444' : 'white', color: filter === 'pending' ? 'white' : '#64748b', cursor: 'pointer' }}>
            Chưa đồng ý
          </button>
          <button onClick={() => setFilter('approved')}
            style={{ padding: '0.6rem 1rem', borderRadius: 8, border: filter === 'approved' ? '2px solid #10b981' : '2px solid #e5e7eb', background: filter === 'approved' ? '#10b981' : 'white', color: filter === 'approved' ? 'white' : '#64748b', cursor: 'pointer' }}>
            Đã đồng ý
          </button>
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap' }}>
          <select value={selectedClass} onChange={e => setSelectedClass(e.target.value)}
            style={{ padding: '0.6rem 1rem', borderRadius: 8, border: '2px solid #e5e7eb', minWidth: '150px' }}>
            <option value="all">Tất cả lớp</option>
            {classes.map(c => (
              <option key={c.id} value={c.id}>{c.name}</option>
            ))}
          </select>

          <input
            type="text"
            placeholder="🔍 Tìm kiếm (mã HS, tên, phụ huynh, SĐT)..."
            value={searchTerm}
            onChange={e => setSearchTerm(e.target.value)}
            style={{ flex: 1, minWidth: '250px', padding: '0.6rem 1rem', borderRadius: 8, border: '2px solid #e5e7eb' }}
          />

          {(selectedClass !== 'all' || searchTerm) && (
            <button onClick={() => { setSelectedClass('all'); setSearchTerm('') }}
              style={{ padding: '0.6rem 1rem', background: '#64748b', color: 'white', border: 'none', borderRadius: 8, cursor: 'pointer' }}>
              ✕ Xóa bộ lọc
            </button>
          )}
        </div>

        {filteredStudents.length !== students.length && (
          <div style={{ marginBottom: '1rem', padding: '0.75rem', background: '#f1f5f9', borderRadius: 8, fontSize: '0.9rem', color: '#64748b' }}>
            Hiển thị {filteredStudents.length} / {students.length} học sinh
          </div>
        )}

        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
            Đang tải...
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', background: 'white', borderRadius: 12, overflow: 'hidden' }}>
              <thead>
                <tr style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)', color: 'white' }}>
                  <th style={{ padding: '0.75rem', textAlign: 'left' }}>Mã HS</th>
                  <th style={{ padding: '0.75rem', textAlign: 'left' }}>Họ và tên</th>
                  <th style={{ padding: '0.75rem', textAlign: 'left' }}>Phụ huynh</th>
                  <th style={{ padding: '0.75rem', textAlign: 'center' }}>Trạng thái</th>
                  <th style={{ padding: '0.75rem', textAlign: 'center' }}>Ngày đồng ý</th>
                  <th style={{ padding: '0.75rem', textAlign: 'center' }}>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {paginatedStudents.map((s, idx) => (
                  <tr key={s.id} style={{ borderTop: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '0.75rem' }}>{s.code}</td>
                    <td style={{ padding: '0.75rem', fontWeight: 500 }}>{s.full_name}</td>
                    <td style={{ padding: '0.75rem', fontSize: '0.9rem' }}>
                      {s.parent_name}<br/>
                      <span style={{ color: '#64748b' }}>{s.parent_phone}</span>
                    </td>
                    <td style={{ padding: '0.75rem', textAlign: 'center' }}>
                      {s.consent?.consented ? (
                        <span style={{ display: 'inline-block', padding: '0.3rem 0.8rem', borderRadius: 6, background: '#10b981', color: 'white', fontSize: '0.85rem', fontWeight: 500 }}>
                          ✓ Đã đồng ý
                        </span>
                      ) : (
                        <span style={{ display: 'inline-block', padding: '0.3rem 0.8rem', borderRadius: 6, background: '#ef4444', color: 'white', fontSize: '0.85rem', fontWeight: 500 }}>
                          ✗ Chưa đồng ý
                        </span>
                      )}
                    </td>
                    <td style={{ padding: '0.75rem', textAlign: 'center', fontSize: '0.85rem', color: '#64748b' }}>
                      {s.consent?.consent_date ? new Date(s.consent.consent_date).toLocaleDateString('vi-VN') : '-'}
                    </td>
                    <td style={{ padding: '0.75rem', textAlign: 'center' }}>
                      {s.consent?.consented ? (
                        <button onClick={() => updateConsent(s.id, false)}
                          style={{ padding: '0.4rem 0.8rem', background: '#ef4444', color: 'white', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.85rem' }}>
                          Hủy đồng ý
                        </button>
                      ) : (
                        <button onClick={() => updateConsent(s.id, true)}
                          style={{ padding: '0.4rem 0.8rem', background: '#10b981', color: 'white', border: 'none', borderRadius: 6, cursor: 'pointer', fontSize: '0.85rem' }}>
                          Xác nhận đồng ý
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {totalPages > 1 && (
              <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}>
                <button
                  onClick={() => setCurrentPage(p => Math.max(1, p - 1))}
                  disabled={currentPage === 1}
                  style={{ padding: '0.5rem 1rem', borderRadius: 8, border: '2px solid #e5e7eb', background: currentPage === 1 ? '#f1f5f9' : 'white', cursor: currentPage === 1 ? 'not-allowed' : 'pointer' }}>
                  ← Trước
                </button>
                
                <span style={{ padding: '0 1rem', color: '#64748b' }}>
                  Trang {currentPage} / {totalPages}
                </span>
                
                <button
                  onClick={() => setCurrentPage(p => Math.min(totalPages, p + 1))}
                  disabled={currentPage === totalPages}
                  style={{ padding: '0.5rem 1rem', borderRadius: 8, border: '2px solid #e5e7eb', background: currentPage === totalPages ? '#f1f5f9' : 'white', cursor: currentPage === totalPages ? 'not-allowed' : 'pointer' }}>
                  Sau →
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
