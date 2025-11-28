import React, { useEffect, useState } from 'react'
import api from '../services/api.js'

const STATUS = ['PRESENT', 'ABSENT_UNEXCUSED', 'LATE']
const STATUS_LABELS = {
  'PRESENT': 'Có mặt',
  'ABSENT_UNEXCUSED': 'Vắng',
  'LATE': 'Trễ'
}

export default function Attendance() {
  const [classes, setClasses] = useState([])
  const [classId, setClassId] = useState(0)
  const [date, setDate] = useState(() => new Date().toISOString().slice(0,10))
  const [students, setStudents] = useState([])
  const [records, setRecords] = useState({}) // {student_id: status}
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api.get('/classes?limit=100').then(r => {
      const classList = r.data.data || r.data
      setClasses(classList)
      if (classList[0]) setClassId(classList[0].id)
    })
  }, [])

  // Load students when class changes
  useEffect(() => {
    if (!classId) return
    api.get(`/classes/${classId}/students`).then(r => {
      setStudents(r.data)
    })
  }, [classId])

  // Load existing attendance when class or date changes
  useEffect(() => {
    if (!classId || !date) return
    
    api.get(`/attendance/classes/${classId}?date=${date}`)
      .then(r => {
        const existingRecords = {}
        r.data.forEach(att => {
          existingRecords[att.student_id] = att.status
        })
        setRecords(existingRecords)
      })
      .catch(err => {
        console.log('No existing attendance data')
        setRecords({})
      })
  }, [classId, date])

  const toggleStatus = (sid, status) => {
    setRecords(prev => ({ ...prev, [sid]: status }))
  }

  const submit = async () => {
    if (!classId || !date) return
    setLoading(true)
    try {
      const payload = {
        class_id: classId,
        records: Object.entries(records).map(([student_id, status]) => ({
          student_id: Number(student_id),
          status,
          note: ''
        }))
      }
      await api.post('/attendance', payload)
      alert('Đã lưu điểm danh')
    } catch (e) {
      console.error(e)
      alert('Lưu thất bại')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div>
      <div className="card">
        <h3>📝 Điểm danh</h3>

        <div style={{ display: 'flex', gap: '1rem', marginBottom: '1rem', flexWrap: 'wrap' }}>
          <select value={classId} onChange={e => setClassId(Number(e.target.value))}
            style={{ padding: '0.6rem 1rem', borderRadius: 8, border: '2px solid #e5e7eb' }}>
            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <input type="date" value={date} onChange={e => setDate(e.target.value)}
            style={{ padding: '0.6rem 1rem', borderRadius: 8, border: '2px solid #e5e7eb' }} />
          <button onClick={submit} disabled={loading}
            style={{ padding: '0.6rem 1.2rem', background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)', color: '#fff', border: 'none', borderRadius: 8 }}>
            {loading ? 'Đang lưu...' : 'Lưu điểm danh'}
          </button>
        </div>

        {students.length === 0 ? (
          <div style={{ padding: '2rem', color: '#64748b' }}>Chưa có học sinh trong lớp</div>
        ) : (
          <div style={{ background: 'white', borderRadius: 12, border: '1px solid #e5e7eb' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '80px 2fr 1fr 1fr 1fr', gap: '1rem', padding: '1rem', background: '#f8fafc', fontWeight: 600 }}>
              <div>STT</div>
              <div>Họ và tên</div>
              {STATUS.map(st => <div key={st}>{STATUS_LABELS[st]}</div>)}
            </div>
            {students.map((s, index) => (
              <div key={s.id} style={{ display: 'grid', gridTemplateColumns: '80px 2fr 1fr 1fr 1fr', gap: '1rem', padding: '0.75rem 1rem', borderTop: '1px solid #f1f5f9' }}>
                <div>#{index + 1}</div>
                <div>{s.fullName || s.full_name}</div>
                {STATUS.map(st => (
                  <div key={st}>
                    <input type="radio" name={`st-${s.id}`} checked={records[s.id]===st} onChange={() => toggleStatus(s.id, st)} />
                  </div>
                ))}
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

