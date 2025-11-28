import React, { useState } from 'react'
import { useAuth } from '../contexts/AuthContext.jsx'
import api from '../services/api.js'

export default function Profile() {
  const { user } = useAuth()
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [confirmPassword, setConfirmPassword] = useState('')
  const [loading, setLoading] = useState(false)
  const [message, setMessage] = useState({ type: '', text: '' })

  const handleChangePassword = async (e) => {
    e.preventDefault()
    setMessage({ type: '', text: '' })

    // Validation
    if (!currentPassword || !newPassword || !confirmPassword) {
      setMessage({ type: 'error', text: 'Vui lòng nhập đầy đủ thông tin' })
      return
    }

    if (newPassword !== confirmPassword) {
      setMessage({ type: 'error', text: 'Mật khẩu mới không khớp' })
      return
    }

    if (newPassword.length < 8) {
      setMessage({ type: 'error', text: 'Mật khẩu phải có ít nhất 8 ký tự' })
      return
    }

    setLoading(true)

    try {
      await api.post('/auth/change-password', {
        currentPassword,
        newPassword
      })

      setMessage({ type: 'success', text: '✅ Đổi mật khẩu thành công!' })
      setCurrentPassword('')
      setNewPassword('')
      setConfirmPassword('')
    } catch (e) {
      const errorMsg = e.response?.data?.message || e.response?.data?.error || 'Đổi mật khẩu thất bại'
      
      // Hiển thị chi tiết lỗi nếu là password policy
      if (e.response?.data?.details) {
        setMessage({ 
          type: 'error', 
          text: `❌ ${errorMsg}\n${e.response.data.details.join('\n')}` 
        })
      } else {
        setMessage({ type: 'error', text: `❌ ${errorMsg}` })
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className="card">
        <h3>👤 Thông tin Tài khoản</h3>

        <div style={{ marginBottom: '2rem', padding: '1.5rem', background: '#f8fafc', borderRadius: 12, border: '2px solid #e5e7eb' }}>
          <div style={{ display: 'grid', gap: '1rem' }}>
            <div>
              <div style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '0.25rem' }}>Họ và tên</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 600 }}>{user?.name}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '0.25rem' }}>Email</div>
              <div style={{ fontSize: '1.1rem', fontWeight: 600 }}>{user?.email}</div>
            </div>
            <div>
              <div style={{ fontSize: '0.85rem', color: '#64748b', marginBottom: '0.25rem' }}>Vai trò</div>
              <div>
                <span style={{ 
                  display: 'inline-block',
                  padding: '0.4rem 0.8rem',
                  borderRadius: 8,
                  background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
                  color: 'white',
                  fontWeight: 600,
                  fontSize: '0.9rem'
                }}>
                  {user?.role === 'ADMIN' ? '👑 Quản trị viên' : user?.role}
                </span>
              </div>
            </div>
          </div>
        </div>

        <h3>🔒 Đổi Mật khẩu</h3>

        <div style={{ marginBottom: '1.5rem', padding: '1rem', background: '#fef3c7', borderRadius: 8, border: '2px solid #fbbf24' }}>
          <p style={{ margin: 0, color: '#92400e', fontSize: '0.9rem' }}>
            ⚠️ <strong>Yêu cầu mật khẩu mạnh:</strong> Tối thiểu 8 ký tự, có chữ hoa, chữ thường, số và ký tự đặc biệt
          </p>
        </div>

        {message.text && (
          <div style={{ 
            marginBottom: '1.5rem', 
            padding: '1rem', 
            borderRadius: 8, 
            background: message.type === 'success' ? '#dcfce7' : '#fee2e2',
            border: `2px solid ${message.type === 'success' ? '#10b981' : '#ef4444'}`,
            color: message.type === 'success' ? '#166534' : '#991b1b',
            whiteSpace: 'pre-line'
          }}>
            {message.text}
          </div>
        )}

        <form onSubmit={handleChangePassword} style={{ maxWidth: '500px' }}>
          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>
              Mật khẩu hiện tại <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              type="password"
              value={currentPassword}
              onChange={e => setCurrentPassword(e.target.value)}
              placeholder="Nhập mật khẩu hiện tại"
              style={{ width: '100%', padding: '0.75rem', borderRadius: 8, border: '2px solid #e5e7eb', fontSize: '1rem' }}
              required
            />
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>
              Mật khẩu mới <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              type="password"
              value={newPassword}
              onChange={e => setNewPassword(e.target.value)}
              placeholder="Nhập mật khẩu mới (VD: Admin@2025)"
              style={{ width: '100%', padding: '0.75rem', borderRadius: 8, border: '2px solid #e5e7eb', fontSize: '1rem' }}
              required
            />
          </div>

          <div style={{ marginBottom: '1.5rem' }}>
            <label style={{ display: 'block', marginBottom: '0.5rem', fontWeight: 500 }}>
              Xác nhận mật khẩu mới <span style={{ color: '#ef4444' }}>*</span>
            </label>
            <input
              type="password"
              value={confirmPassword}
              onChange={e => setConfirmPassword(e.target.value)}
              placeholder="Nhập lại mật khẩu mới"
              style={{ width: '100%', padding: '0.75rem', borderRadius: 8, border: '2px solid #e5e7eb', fontSize: '1rem' }}
              required
            />
          </div>

          <button
            type="submit"
            disabled={loading}
            style={{
              padding: '0.75rem 2rem',
              background: loading ? '#94a3b8' : 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)',
              color: 'white',
              border: 'none',
              borderRadius: 8,
              fontSize: '1rem',
              fontWeight: 600,
              cursor: loading ? 'not-allowed' : 'pointer'
            }}
          >
            {loading ? '⏳ Đang xử lý...' : '🔒 Đổi mật khẩu'}
          </button>
        </form>
      </div>
    </div>
  )
}
