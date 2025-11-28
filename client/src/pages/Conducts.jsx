import React, { useEffect, useState } from 'react'
import api from '../services/api.js'

const TERMS = [
  { value: 'TERM_1', label: 'Học kỳ I' },
  { value: 'TERM_2', label: 'Học kỳ II' }
]

const CONDUCT_TYPES = [
  { value: 'GOOD', label: 'Tốt', color: '#10b981' },
  { value: 'FAIRLY_GOOD', label: 'Khá', color: '#3b82f6' },
  { value: 'AVERAGE', label: 'Trung bình', color: '#f59e0b' },
  { value: 'WEAK', label: 'Yếu', color: '#ef4444' }
]

export default function Conducts() {
  const [classes, setClasses] = useState([])
  const [students, setStudents] = useState([])
  const [conducts, setConducts] = useState({})
  const [classId, setClassId] = useState(0)
  const [term, setTerm] = useState('TERM_1')
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    api.get('/classes?limit=100').then(r => {
      const classList = r.data.data || r.data
      setClasses(classList)
      if (classList[0]) setClassId(classList[0].id)
    })
  }, [])

  useEffect(() => {
    if (!classId) return
    
    // Load students
    api.get(`/classes/${classId}/students`).then(r => setStudents(r.data))
    
    // Load existing conducts
    api.get(`/conducts/class/${classId}/term/${term}`).then(r => {
      const conductMap = {}
      r.data.forEach(c => {
        conductMap[c.student_id] = { type: c.type, note: c.note || '' }
      })
      setConducts(conductMap)
    }).catch(() => setConducts({}))
  }, [classId, term])

  const setConduct = (studentId, type) => {
    setConducts(prev => ({
      ...prev,
      [studentId]: { ...prev[studentId], type }
    }))
  }

  const setNote = (studentId, note) => {
    setConducts(prev => ({
      ...prev,
      [studentId]: { ...prev[studentId], note }
    }))
  }

  const saveAll = async () => {
    if (!classId) return
    setSaving(true)
    
    try {
      const entries = Object.entries(conducts).filter(([, v]) => v.type)
      
      for (const [studentId, data] of entries) {
        await api.post('/conducts', {
          student_id: Number(studentId),
          class_id: classId,
          term: term,
          type: data.type,
          note: data.note || null
        })
      }
      
      alert('✅ Đã lưu hạnh kiểm')
    } catch (e) {
      console.error(e)
      alert('❌ Lưu thất bại')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="card">
        <h3>🎖️ Đánh giá Hạnh kiểm</h3>

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
          <select value={classId} onChange={e => setClassId(Number(e.target.value))}
            style={{ padding: '0.6rem 1rem', borderRadius: 8, border: '2px solid #e5e7eb' }}>
            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          
          <select value={term} onChange={e => setTerm(e.target.value)}
            style={{ padding: '0.6rem 1rem', borderRadius: 8, border: '2px solid #e5e7eb' }}>
            {TERMS.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>

          <button onClick={saveAll} disabled={saving}
            style={{ padding: '0.6rem 1.2rem', background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer' }}>
            {saving ? 'Đang lưu...' : '💾 Lưu hạnh kiểm'}
          </button>
        </div>

        {students.length === 0 ? (
          <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
            Chưa có học sinh trong lớp
          </div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', background: 'white', borderRadius: 12, overflow: 'hidden' }}>
              <thead>
                <tr style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)', color: 'white' }}>
                  <th style={{ padding: '0.75rem', textAlign: 'left' }}>STT</th>
                  <th style={{ padding: '0.75rem', textAlign: 'left' }}>Họ và tên</th>
                  <th style={{ padding: '0.75rem', textAlign: 'center' }}>Hạnh kiểm</th>
                  <th style={{ padding: '0.75rem', textAlign: 'left' }}>Ghi chú</th>
                </tr>
              </thead>
              <tbody>
                {students.map((s, idx) => (
                  <tr key={s.id} style={{ borderTop: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '0.75rem' }}>#{idx + 1}</td>
                    <td style={{ padding: '0.75rem', fontWeight: 500 }}>{s.full_name}</td>
                    <td style={{ padding: '0.75rem' }}>
                      <div style={{ display: 'flex', gap: '0.5rem', justifyContent: 'center', flexWrap: 'wrap' }}>
                        {CONDUCT_TYPES.map(ct => (
                          <button
                            key={ct.value}
                            onClick={() => setConduct(s.id, ct.value)}
                            style={{
                              padding: '0.4rem 0.8rem',
                              borderRadius: 8,
                              border: conducts[s.id]?.type === ct.value ? `2px solid ${ct.color}` : '2px solid #e5e7eb',
                              background: conducts[s.id]?.type === ct.value ? ct.color : 'white',
                              color: conducts[s.id]?.type === ct.value ? 'white' : '#64748b',
                              cursor: 'pointer',
                              fontWeight: 500,
                              fontSize: '0.85rem'
                            }}
                          >
                            {ct.label}
                          </button>
                        ))}
                      </div>
                    </td>
                    <td style={{ padding: '0.75rem' }}>
                      <input
                        type="text"
                        value={conducts[s.id]?.note || ''}
                        onChange={e => setNote(s.id, e.target.value)}
                        placeholder="Ghi chú (nếu có)"
                        style={{ width: '100%', padding: '0.5rem', border: '2px solid #e5e7eb', borderRadius: 8 }}
                      />
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  )
}
