import React, { useEffect, useState } from 'react'
import api from '../services/api.js'

const TERMS = [
  { value: 'TERM_1', label: 'Học kỳ I' },
  { value: 'TERM_2', label: 'Học kỳ II' },
  { value: 'YEAR', label: 'Cả năm' }
]

const CLASSIFICATION_COLORS = {
  'Giỏi': '#10b981',
  'Khá': '#3b82f6',
  'Trung bình': '#f59e0b',
  'Yếu': '#ef4444'
}

export default function Reports() {
  const [classes, setClasses] = useState([])
  const [classId, setClassId] = useState(0)
  const [term, setTerm] = useState('TERM_1')
  const [report, setReport] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    api.get('/classes?limit=100').then(r => {
      const classList = r.data.data || r.data
      setClasses(classList)
      if (classList[0]) setClassId(classList[0].id)
    })
  }, [])

  useEffect(() => {
    if (!classId) return
    loadReport()
  }, [classId, term])

  const loadReport = async () => {
    setLoading(true)
    try {
      const url = term === 'YEAR' 
        ? `/reports/class/${classId}/year`
        : `/reports/class/${classId}/term/${term}`
      const r = await api.get(url)
      setReport(r.data)
    } catch (e) {
      console.error(e)
      alert('Không thể tải báo cáo')
    } finally {
      setLoading(false)
    }
  }

  const exportToCSV = () => {
    if (!report) return
    
    const headers = ['STT', 'Mã HS', 'Họ và tên', ...report.subjects, 'Điểm TB', 'Xếp loại']
    const rows = report.results.map((r, idx) => {
      const subjectScores = report.subjects.map(s => r.subjects[s]?.average || '')
      return [idx + 1, r.student_code, r.student_name, ...subjectScores, r.overall_average, r.classification]
    })
    
    const csv = [headers, ...rows].map(row => row.join(',')).join('\n')
    const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' })
    const link = document.createElement('a')
    link.href = URL.createObjectURL(blob)
    link.download = `bang-diem-${report.class.name}-${term}.csv`
    link.click()
  }

  return (
    <div>
      <div className="card">
        <h3>📊 Bảng điểm tổng kết</h3>

        <div style={{ display: 'flex', gap: '1rem', flexWrap: 'wrap', marginBottom: '1.5rem' }}>
          <select value={classId} onChange={e => setClassId(Number(e.target.value))}
            style={{ padding: '0.6rem 1rem', borderRadius: 8, border: '2px solid #e5e7eb', fontSize: '0.95rem' }}>
            {classes.map(c => <option key={c.id} value={c.id}>{c.name}</option>)}
          </select>
          
          <select value={term} onChange={e => setTerm(e.target.value)}
            style={{ padding: '0.6rem 1rem', borderRadius: 8, border: '2px solid #e5e7eb', fontSize: '0.95rem' }}>
            {TERMS.map(t => <option key={t.value} value={t.value}>{t.label}</option>)}
          </select>

          {report && (
            <button onClick={exportToCSV}
              style={{ padding: '0.6rem 1.2rem', background: '#10b981', color: '#fff', border: 'none', borderRadius: 8, cursor: 'pointer' }}>
              📥 Xuất CSV
            </button>
          )}
        </div>

        {loading && <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>Đang tải...</div>}

        {!loading && report && (
          <>
            <div style={{ marginBottom: '1rem', padding: '1rem', background: '#f8fafc', borderRadius: 8 }}>
              <div style={{ fontWeight: 600, marginBottom: '0.5rem' }}>
                {report.class.name} - {TERMS.find(t => t.value === term)?.label}
              </div>
              <div style={{ fontSize: '0.9rem', color: '#64748b' }}>
                Năm học: {report.class.year?.name} | 
                GVCN: {report.class.homeroom_teacher?.name || 'Chưa có'} | 
                Sĩ số: {report.results.length}
              </div>
            </div>

            <div style={{ overflowX: 'auto' }}>
              <table style={{ width: '100%', borderCollapse: 'collapse', background: 'white', borderRadius: 12, overflow: 'hidden' }}>
                <thead>
                  <tr style={{ background: 'linear-gradient(135deg, #4f46e5 0%, #7c3aed 100%)', color: 'white' }}>
                    <th style={{ padding: '0.75rem', textAlign: 'left', minWidth: '50px' }}>STT</th>
                    <th style={{ padding: '0.75rem', textAlign: 'left', minWidth: '80px' }}>Mã HS</th>
                    <th style={{ padding: '0.75rem', textAlign: 'left', minWidth: '180px' }}>Họ và tên</th>
                    {report.subjects.map(s => (
                      <th key={s} style={{ padding: '0.75rem', textAlign: 'center', minWidth: '70px' }}>{s}</th>
                    ))}
                    <th style={{ padding: '0.75rem', textAlign: 'center', minWidth: '80px', fontWeight: 700 }}>ĐTB</th>
                    <th style={{ padding: '0.75rem', textAlign: 'center', minWidth: '100px' }}>Xếp loại</th>
                  </tr>
                </thead>
                <tbody>
                  {report.results.map((r, idx) => (
                    <tr key={r.student_id} style={{ borderTop: '1px solid #f1f5f9' }}>
                      <td style={{ padding: '0.75rem' }}>#{idx + 1}</td>
                      <td style={{ padding: '0.75rem' }}>{r.student_code}</td>
                      <td style={{ padding: '0.75rem', fontWeight: 500 }}>{r.student_name}</td>
                      {report.subjects.map(s => (
                        <td key={s} style={{ padding: '0.75rem', textAlign: 'center' }}>
                          {r.subjects[s] ? (
                            <span style={{ 
                              display: 'inline-block',
                              padding: '0.25rem 0.5rem',
                              borderRadius: 6,
                              background: r.subjects[s].average >= 8 ? '#dcfce7' : 
                                         r.subjects[s].average >= 6.5 ? '#dbeafe' :
                                         r.subjects[s].average >= 5 ? '#fef3c7' : '#fee2e2',
                              color: r.subjects[s].average >= 8 ? '#166534' :
                                    r.subjects[s].average >= 6.5 ? '#1e40af' :
                                    r.subjects[s].average >= 5 ? '#92400e' : '#991b1b',
                              fontWeight: 500
                            }}>
                              {r.subjects[s].average.toFixed(2)}
                            </span>
                          ) : '-'}
                        </td>
                      ))}
                      <td style={{ padding: '0.75rem', textAlign: 'center', fontWeight: 700, fontSize: '1.05rem' }}>
                        {r.overall_average.toFixed(2)}
                      </td>
                      <td style={{ padding: '0.75rem', textAlign: 'center' }}>
                        <span style={{
                          display: 'inline-block',
                          padding: '0.4rem 0.8rem',
                          borderRadius: 8,
                          background: CLASSIFICATION_COLORS[r.classification] || '#94a3b8',
                          color: 'white',
                          fontWeight: 600,
                          fontSize: '0.9rem'
                        }}>
                          {r.classification}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            {report.results.length === 0 && (
              <div style={{ padding: '2rem', textAlign: 'center', color: '#64748b' }}>
                Chưa có dữ liệu điểm
              </div>
            )}

            <div style={{ marginTop: '1.5rem', padding: '1rem', background: '#f8fafc', borderRadius: 8 }}>
              <div style={{ fontWeight: 600, marginBottom: '0.5rem' }}>Thống kê xếp loại:</div>
              <div style={{ display: 'flex', gap: '1.5rem', flexWrap: 'wrap' }}>
                {['Giỏi', 'Khá', 'Trung bình', 'Yếu'].map(classification => {
                  const count = report.results.filter(r => r.classification === classification).length
                  const percent = report.results.length > 0 
                    ? ((count / report.results.length) * 100).toFixed(1) 
                    : 0
                  return (
                    <div key={classification} style={{ display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
                      <span style={{
                        display: 'inline-block',
                        width: 12,
                        height: 12,
                        borderRadius: '50%',
                        background: CLASSIFICATION_COLORS[classification]
                      }}></span>
                      <span style={{ fontWeight: 500 }}>{classification}:</span>
                      <span>{count} ({percent}%)</span>
                    </div>
                  )
                })}
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  )
}
