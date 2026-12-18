import { useEffect, useState } from 'react'
import './index.css'

const API = 'http://127.0.0.1:8000'
const REGION_CHIPS = ['서울', '부산', '경기', '인천', '대구']
const DEPT_CHIPS = ['내과', '소아청소년과', '외과', '정형외과', '피부과']

const Icon = ({ d, size = 16, ...p }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" {...p}>{d}</svg>
)
const pin = <><path d="M12 22s7-6.5 7-12a7 7 0 0 0-14 0c0 5.5 7 12 7 12z"/><circle cx="12" cy="10" r="2.5"/></>
const phone = <path d="M22 16.9v3a2 2 0 0 1-2.2 2 19.8 19.8 0 0 1-8.6-3.1 19.5 19.5 0 0 1-6-6A19.8 19.8 0 0 1 2.1 4.2 2 2 0 0 1 4.1 2h3a2 2 0 0 1 2 1.7c.1 1 .4 1.9.7 2.8a2 2 0 0 1-.5 2.1L8 9.9a16 16 0 0 0 6 6l1.3-1.3a2 2 0 0 1 2.1-.4c.9.3 1.8.6 2.8.7a2 2 0 0 1 1.7 2z"/>
const steth = <><path d="M6 3v6a4 4 0 0 0 8 0V3"/><path d="M10 13v2a5 5 0 0 0 10 0v-1"/><circle cx="20" cy="12" r="2"/></>
const search = <><circle cx="11" cy="11" r="7"/><path d="m20 20-3.5-3.5"/></>
const map = <><path d="M9 4 3 6v14l6-2 6 2 6-2V4l-6 2-6-2z"/><path d="M9 4v14M15 6v14"/></>
const cross = <path d="M10 3h4v7h7v4h-7v7h-4v-7H3v-4h7z" fill="currentColor" stroke="none"/>

const COLORS = ['#1a5cff', '#7c3aed', '#0891b2', '#d6246e', '#ea580c', '#059669']
const colorOf = s => COLORS[[...s].reduce((a, c) => a + c.charCodeAt(0), 0) % COLORS.length]
const typeOf = n => n.includes('대학교') || n.includes('종합') ? '대학/종합병원' : n.includes('의원') ? '의원' : '병원'

function Card({ h }) {
  const mapUrl = `https://map.naver.com/p/search/${encodeURIComponent(h.hosp_name)}`
  return (
    <article className="card">
      <div className="card-top">
        <div className="avatar" style={{ background: colorOf(h.hosp_name) }}>{h.hosp_name.replace(/^(학교법인|의료법인|재단법인|사회복지법인)/, '').trim().charAt(0)}</div>
        <span className="badge">{typeOf(h.hosp_name)}</span>
      </div>
      <h3 title={h.hosp_name}>{h.hosp_name}</h3>
      <p className="addr"><Icon d={pin} className="pink" /><span>{h.address}</span></p>
      <div className="actions">
        {h.phone
          ? <a className="btn call" href={`tel:${h.phone}`}><Icon d={phone} size={14} />{h.phone}</a>
          : <span className="btn disabled">번호 없음</span>}
        <a className="btn map" href={mapUrl} target="_blank" rel="noreferrer"><Icon d={map} size={14} />지도</a>
      </div>
    </article>
  )
}

export default function App() {
  const [region, setRegion] = useState('')
  const [dept, setDept] = useState('')
  const [rows, setRows] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  const run = async (r, d) => {
    setLoading(true); setError('')
    const qs = new URLSearchParams()
    if (r.trim()) qs.set('region', r.trim())
    if (d.trim()) qs.set('dept', d.trim())
    try {
      const res = await fetch(`${API}/hospitals/search?${qs}`)
      const json = await res.json()
      if (json.status !== 'success') throw new Error(json.message)
      setRows(json.data)
    } catch (e) {
      setError(String(e.message || e)); setRows([])
    } finally { setLoading(false) }
  }

  useEffect(() => {
    const t = setTimeout(() => run(region, dept), 300)
    return () => clearTimeout(t)
  }, [region, dept])

  const toggle = (cur, set, v) => set(cur === v ? '' : v)

  return (
    <>
      <header className="nav">
        <div className="nav-in">
          <a className="logo" href="/"><span className="logo-mark"><Icon d={cross} size={16} /></span>메디파인드</a>
          <nav><a href="#results">병원 찾기</a><a href="#footer">서비스 소개</a></nav>
        </div>
      </header>

      <section className="hero">
        <div className="blob b1" /><div className="blob b2" />
        <p className="eyebrow">공공데이터 기반 병원 검색</p>
        <h1>어느 지역의 <span>어떤 병원</span>을<br />찾으시나요?</h1>
        <p className="sub">지역과 진료과만 입력하면 가까운 병원을 바로 찾아드립니다.</p>

        <form className="search" onSubmit={e => { e.preventDefault(); run(region, dept) }}>
          <label className="field">
            <Icon d={pin} className="pink" size={20} />
            <input value={region} onChange={e => setRegion(e.target.value)} placeholder="지역 (예: 서울, 부산)" />
          </label>
          <span className="divider" />
          <label className="field">
            <Icon d={steth} className="blue" size={20} />
            <input value={dept} onChange={e => setDept(e.target.value)} placeholder="진료과 (예: 내과, 소아과)" />
          </label>
          <button type="submit"><Icon d={search} size={18} />검색하기</button>
        </form>

        <div className="chips">
          <span className="chip-label">지역</span>
          {REGION_CHIPS.map(c => <button key={c} className={'chip' + (region === c ? ' on' : '')} onClick={() => toggle(region, setRegion, c)}>{c}</button>)}
        </div>
        <div className="chips">
          <span className="chip-label">진료과</span>
          {DEPT_CHIPS.map(c => <button key={c} className={'chip' + (dept === c ? ' on' : '')} onClick={() => toggle(dept, setDept, c)}>{c}</button>)}
        </div>
      </section>

      <main className="results" id="results">
        <div className="results-head">
          <h2>검색 결과 <b>{loading ? '…' : rows.length}</b>건</h2>
          {(region || dept) && <button className="reset" onClick={() => { setRegion(''); setDept('') }}>필터 초기화</button>}
        </div>
        {error && <div className="state err">서버에 연결할 수 없습니다. ({error})</div>}
        {!error && !loading && rows.length === 0 && (
          <div className="state"><div className="state-ico"><Icon d={search} size={28} /></div><p>조건에 맞는 병원이 없습니다.</p><span>지역이나 진료과를 바꿔 보세요.</span></div>
        )}
        <div className="grid">
          {loading && rows.length === 0 && Array.from({ length: 6 }, (_, i) => <div key={i} className="card skeleton" />)}
          {rows.map(h => <Card key={h.hosp_id} h={h} />)}
        </div>
      </main>

      <footer id="footer">
        <b>메디파인드</b>
        <p>건강보험심사평가원 병원정보 공공데이터를 활용한 병원 검색 서비스 · 연성대학교 Kirothon Team 05</p>
      </footer>
    </>
  )
}
