import React, { useEffect, useMemo, useState } from 'react'
import api from '../services/api.js'

const TERMS = [
  { value: 'TERM_1', label: 'Học kỳ I' },
  { value: 'TERM_2', label: 'Học kỳ II' }
]
const TYPES = [
  { value: 'REGULAR', label: 'Thường xuyên' },
  { value: 'MID_TERM', label: 'Giữa kỳ' },
  { value: 'FINAL_TERM', label: 'Cuối kỳ' },
]

export default function Scores() {
  const [classes, setClasses] = useState([])
  const [subjects, setSubjects] = useState([])
  const [students, setStudents] = useState([])
  const [classId, setClassId] = useState(0)
  const [subjectId, setSubjectId] = useState(0)
  const [term, setTerm] = useState('TERM_1')
  const [type, setType] = useState('REGULAR')
  const [existing, setExisting] = useState([]) // list of existing scores for class/subject
  const [scores, setScores] = useState({}) // {student_id: number}
  const [saving, setSaving] = useState(false)

  useEffect(() => {
    api.get('/classes?limit=100').then(r => {
      const classList = r.data.data || r.data
      setClasses(classList)
      if (classList[0]) setClassId(classList[0].id)
    })
    api.get('/subjects').then(r => {
      const subjectList = r.data.data || r.data
      setSubjects(subjectList)
      if (subjectList[0]) setSubjectId(subjectList[0].id)
    })
  }, [])

  useEffect(() => {
    if (!classId) return
    api.get(`/classes/${classId}/students`).then(r => setStudents(r.data))
  }, [classId])

  useEffect(() => {
    if (!classId || !subjectId) return
    api.get(`/scores/classes/${classId}/subjects/${subjectId}`)
      .then(r => setExisting(r.data))
  }, [classId, subjectId])

  const initialFromExisting = useMemo(() => {
    const map = {}
    existing.forEach(sc => {
      if (sc.term === term && sc.type === type) {
        map[sc.student_id] = Number(sc.score)
      }
    })
    return map
  }, [existing, term, type])

  useEffect(() => { setScores(initialFromExisting) }, [initialFromExisting])

  const setScore = (sid, val) => {
    const num = val === '' ? '' : Math.max(0, Math.min(10, Number(val)))
    setScores(prev => ({ ...prev, [sid]: num }))
  }

  const submit = async () => {
    if (!classId || !subjectId) return
    setSaving(true)
    try {
      const entries = Object.entries(scores).filter(([, v]) => v !== '' && !Number.isNaN(v))
      for (const [sid, v] of entries) {
        await api.post('/scores', {
          student_id: Number(sid),
          class_id: classId,
          subject_id: subjectId,
          term,
          type,
          score: Number(v)
        })
      }
      alert('Đã lưu điểm')
      // reload existing
      const r = await api.get(`/scores/classes/${classId}/subjects/${subjectId}`)
      setExisting(r.data)
    } catch (e) {
      console.error(e)
      alert('Lưu điểm thất bại')
    } finally {
      setSaving(false)
    }
  }

  return (
    <div>
      <div className="card">
        <h3>🧮 Nhập điểm</h3>

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1rem' }}>
          <select value={classId} onChange={e => setClassId(Number(e.target.value))}
            style={{ padding: '0.6rem 1rem', borderRadius: 8, border: '2px solid #e5e7eb' }}>
            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          <select value={subjectId} onChange={e => setSubjectId(Number(e.target.value))}
            style={{ padding: '0.6rem 1rem', borderRadius: 8, border: '2px solid #e5e7eb' }}>
            {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
          </select>
          <select value={term} onChange={e => setTerm(e.target.value)}
            style={{ padding: '0.6rem 1rem', borderRadius: 8, border: '2px solid #e5e7eb' }}>
            {TERMS.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
          <select value={type} onChange={e => setType(e.target.value)}
            style={{ padding: '0.6rem 1rem', borderRadius: 8, border: '2px solid #e5e7eb' }}>
            {TYPES.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>
          <button onClick={submit} disabled={saving}
            style={{ padding: '0.6rem 1.2rem', background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)', color: '#fff', border: 'none', borderRadius: 8 }}>
            {saving ? 'Đang lưu...' : 'Lưu điểm'}
          </button>
        </div>

        {students.length === 0 ? (
          <div style={{ padding: '2rem', color: '#64748b' }}>Chưa có học sinh trong lớp</div>
        ) : (
          <div style={{ background: 'white', borderRadius: 12, border: '1px solid #e5e7eb' }}>
            <div style={{ display: 'grid', gridTemplateColumns: '80px 2fr 150px', gap: '1rem', padding: '1rem', background: '#f8fafc', fontWeight: 600 }}>
              <div>STT</div>
              <div>Họ và tên</div>
              <div>Điểm ({TERMS.find(t=>t.value===term)?.label} - {TYPES.find(t=>t.value===type)?.label})</div>
            </div>
            {students.map((s, index) => (
              <div key={s.id} style={{ display: 'grid', gridTemplateColumns: '80px 2fr 150px', gap: '1rem', padding: '0.75rem 1rem', borderTop: '1px solid #f1f5f9' }}>
                <div>#{index + 1}</div>
                <div>{s.fullName || s.full_name}</div>
                <div>
                  <input type="number" step="0.25" min="0" max="10" value={scores[s.id] ?? ''}
                    onChange={e => setScore(s.id, e.target.value)}
                    style={{ width: '100%', padding: '0.5rem', border: '2px solid #e5e7eb', borderRadius: 8 }} />
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

