import React, { useEffect, useState } from 'react'
import api from '../services/api.js'

const ACTION_COLORS = {
  'CREATE': '#10b981',
  'UPDATE': '#3b82f6',
  'DELETE': '#ef4444',
  'VIEW': '#64748b',
  'LOGIN': '#8b5cf6',
  'LOGOUT': '#f59e0b'
}

const ACTION_ICONS = {
  'CREATE': '➕',
  'UPDATE': '✏️',
  'DELETE': '🗑️',
  'VIEW': '👁️',
  'LOGIN': '🔓',
  'LOGOUT': '🔒'
}

export default function AuditLogs() {
  const [logs, setLogs] = useState([])
  const [pagination, setPagination] = useState({ page: 1, limit: 20, total: 0, totalPages: 0 })
  const [loading, setLoading] = useState(false)
  const [filter, setFilter] = useState({
    action: '',
    entityType: ''
  })

  useEffect(() => {
    loadLogs()
  }, [filter, pagination.page])

  const loadLogs = async () => {
    setLoading(true)
    try {
      const params = new URLSearchParams()
      if (filter.action) params.append('action', filter.action)
      if (filter.entityType) params.append('entity_type', filter.entityType)
      params.append('page', pagination.page)
      params.append('limit', pagination.limit)
      
      const r = await api.get(`/audit-logs?${params}`)
      setLogs(r.data.data || r.data)
      if (r.data.pagination) {
        setPagination(prev => ({ ...prev, ...r.data.pagination }))
      }
    } catch (e) {
      console.error(e)
      setLogs([])
    } finally {
      setLoading(false)
    }
  }

  const formatDate = (dateStr) => {
    const date = new Date(dateStr)
    return date.toLocaleString('vi-VN')
  }

  return (
    <div>
      <div className="card">
        <h3>📋 Nhật ký Hệ thống (Audit Logs)</h3>
        
        <div style={{ marginBottom: '1.5rem', padding: '1rem', background: '#f8fafc', borderRadius: 8 }}>
          <p style={{ margin: 0, color: '#64748b', fontSize: '0.9rem' }}>
            Ghi lại tất cả các thao tác quan trọng trong hệ thống để đảm bảo tuân thủ pháp lý (Nghị định 13/2023)
          </p>
        </div>

        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1.5rem', flexWrap: 'wrap', alignItems: 'center' }}>
          <select value={filter.action} onChange={e => { setFilter({...filter, action: e.target.value}); setPagination(prev => ({...prev, page: 1})) }}
            style={{ padding: '0.6rem 1rem', borderRadius: 8, border: '2px solid #e5e7eb' }}>
            <option value="">Tất cả hành động</option>
            <option value="CREATE">Tạo mới</option>
            <option value="UPDATE">Cập nhật</option>
            <option value="DELETE">Xóa</option>
            <option value="LOGIN">Đăng nhập</option>
            <option value="LOGOUT">Đăng xuất</option>
          </select>

          <select value={filter.entityType} onChange={e => { setFilter({...filter, entityType: e.target.value}); setPagination(prev => ({...prev, page: 1})) }}
            style={{ padding: '0.6rem 1rem', borderRadius: 8, border: '2px solid #e5e7eb' }}>
            <option value="">Tất cả đối tượng</option>
            <option value="Student">Học sinh</option>
            <option value="Score">Điểm</option>
            <option value="Attendance">Điểm danh</option>
            <option value="Conduct">Hạnh kiểm</option>
            <option value="User">Người dùng</option>
          </select>

          <button onClick={loadLogs}
            style={{ padding: '0.6rem 1.2rem', background: '#10b981', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer' }}>
            🔄 Làm mới
          </button>

          {pagination.total > 0 && (
            <div style={{ marginLeft: 'auto', color: '#64748b', fontSize: '0.9rem' }}>
              Hiển thị {logs.length} / {pagination.total} logs
            </div>
          )}
        </div>

        {loading ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
            Đang tải...
          </div>
        ) : logs.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
            <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📋</div>
            <p>Chưa có nhật ký nào</p>
            <p style={{ fontSize: '0.9rem', marginTop: '0.5rem' }}>
              Các thao tác trong hệ thống sẽ được ghi lại tự động
            </p>
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', background: 'white', borderRadius: 12, overflow: 'hidden' }}>
              <thead>
                <tr style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)', color: 'white' }}>
                  <th style={{ padding: '0.75rem', textAlign: 'left' }}>Thời gian</th>
                  <th style={{ padding: '0.75rem', textAlign: 'center' }}>Hành động</th>
                  <th style={{ padding: '0.75rem', textAlign: 'left' }}>Đối tượng</th>
                  <th style={{ padding: '0.75rem', textAlign: 'left' }}>Người thực hiện</th>
                  <th style={{ padding: '0.75rem', textAlign: 'left' }}>IP Address</th>
                </tr>
              </thead>
              <tbody>
                {logs.map((log) => (
                  <tr key={log.id} style={{ borderTop: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '0.75rem', fontSize: '0.85rem' }}>
                      {formatDate(log.created_at)}
                    </td>
                    <td style={{ padding: '0.75rem', textAlign: 'center' }}>
                      <span style={{
                        display: 'inline-block',
                        padding: '0.3rem 0.6rem',
                        borderRadius: 6,
                        background: ACTION_COLORS[log.action] || '#94a3b8',
                        color: 'white',
                        fontSize: '0.85rem',
                        fontWeight: 500
                      }}>
                        {ACTION_ICONS[log.action]} {log.action}
                      </span>
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      {log.entity_type} {log.entity_id ? `#${log.entity_id}` : ''}
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      {log.user?.name || 'System'}
                    </td>
                    <td style={{ padding: '0.75rem', fontSize: '0.85rem', color: '#64748b' }}>
                      {log.ip_address || '-'}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>

            {pagination.totalPages > 1 && (
              <div style={{ marginTop: '1.5rem', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '0.5rem' }}>
                <button
                  onClick={() => setPagination(prev => ({ ...prev, page: Math.max(1, prev.page - 1) }))}
                  disabled={pagination.page === 1}
                  style={{ 
                    padding: '0.5rem 1rem', 
                    borderRadius: 8, 
                    border: '2px solid #e5e7eb', 
                    background: pagination.page === 1 ? '#f1f5f9' : 'white', 
                    cursor: pagination.page === 1 ? 'not-allowed' : 'pointer',
                    color: pagination.page === 1 ? '#94a3b8' : '#1e293b'
                  }}>
                  ← Trước
                </button>
                
                <span style={{ padding: '0 1rem', color: '#64748b', fontWeight: 500 }}>
                  Trang {pagination.page} / {pagination.totalPages}
                </span>
                
                <button
                  onClick={() => setPagination(prev => ({ ...prev, page: Math.min(prev.totalPages, prev.page + 1) }))}
                  disabled={pagination.page === pagination.totalPages}
                  style={{ 
                    padding: '0.5rem 1rem', 
                    borderRadius: 8, 
                    border: '2px solid #e5e7eb', 
                    background: pagination.page === pagination.totalPages ? '#f1f5f9' : 'white', 
                    cursor: pagination.page === pagination.totalPages ? 'not-allowed' : 'pointer',
                    color: pagination.page === pagination.totalPages ? '#94a3b8' : '#1e293b'
                  }}>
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
