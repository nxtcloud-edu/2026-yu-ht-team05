import { useEffect, useState } from 'react'
import './index.css'

const API = 'http://127.0.0.1:8000'
const REGIONS = ['', '부산']
const DEPTS = ['', '내과', '소아청소년과', '외과']

export default function App() {
  const [region, setRegion] = useState('')
  const [dept, setDept] = useState('')
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const search = async () => {
    setLoading(true); setError('')
    const qs = new URLSearchParams()
    if (region) qs.set('region', region)
    if (dept) qs.set('dept', dept)
    try {
      const res = await fetch(`${API}/hospitals/search?${qs}`)
      const json = await res.json()
      if (json.status !== 'success') throw new Error(json.message)
      setRows(json.data)
    } catch (e) {
      setError(String(e.message || e)); setRows([])
    } finally { setLoading(false) }
  }

  useEffect(() => { search() }, [])

  return (
    <div className="wrap">
      <h1>🏥 병원 검색</h1>
      <div className="bar">
        <select value={region} onChange={e => setRegion(e.target.value)}>
          {REGIONS.map(r => <option key={r} value={r}>{r || '전체 지역'}</option>)}
        </select>
        <select value={dept} onChange={e => setDept(e.target.value)}>
          {DEPTS.map(d => <option key={d} value={d}>{d || '전체 진료과'}</option>)}
        </select>
        <button onClick={search}>검색</button>
      </div>
      {loading && <p>불러오는 중...</p>}
      {error && <p className="err">오류: {error}</p>}
      {!loading && !error && <p className="count">{rows.length}개 병원</p>}
      <div className="grid">
        {rows.map(h => (
          <div className="card" key={h.hosp_id}>
            <h3>{h.hosp_name}</h3>
            <p>📍 {h.address}</p>
            <p>📞 {h.phone || '-'}</p>
          </div>
        ))}
      </div>
    </div>
  )
}

