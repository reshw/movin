import { useState, useEffect } from 'react'
import './PropertyForm.css'

const DEAL_TYPES = ['매매', '전세', '월세']
const STATUSES = [
  { value: 'viewing', label: '🔍 검토중' },
  { value: 'liked',   label: '❤️ 찜' },
  { value: 'rejected',label: '❌ 탈락' },
  { value: 'contracted', label: '✅ 계약' },
]
const FEATURES = ['주차가능', '풀옵션', '역세권', '신축', '반려동물', '남향', '엘리베이터', '올수리', '복층']

const EMPTY = {
  title: '', road_address: '', lat: null, lng: null,
  deal_type: '전세', price: '', deposit: '', monthly_rent: '',
  area: '', floor: '', status: 'viewing', features: [], notes: '', link: '',
}

async function geocode(address) {
  try {
    const res = await fetch(
      `https://nominatim.openstreetmap.org/search?format=json&q=${encodeURIComponent(address)}&limit=1&countrycodes=kr`,
      { headers: { 'Accept-Language': 'ko' } }
    )
    const data = await res.json()
    if (data.length > 0) return { lat: parseFloat(data[0].lat), lng: parseFloat(data[0].lon) }
  } catch {}
  return null
}

export default function PropertyForm({ initial, onSave, onClose }) {
  const [form, setForm] = useState(initial?.id ? { ...EMPTY, ...initial } : EMPTY)
  const [saving, setSaving] = useState(false)
  const [geocoding, setGeocoding] = useState(false)

  useEffect(() => {
    if (initial?.id) setForm({ ...EMPTY, ...initial })
  }, [initial])

  const set = (key, val) => setForm(f => ({ ...f, [key]: val }))

  const searchAddress = () => {
    new window.daum.Postcode({
      oncomplete: async (data) => {
        const addr = data.roadAddress || data.autoRoadAddress || data.jibunAddress
        set('road_address', addr)
        setGeocoding(true)
        const coords = await geocode(addr)
        if (coords) {
          setForm(f => ({ ...f, road_address: addr, lat: coords.lat, lng: coords.lng }))
        } else {
          setForm(f => ({ ...f, road_address: addr }))
        }
        setGeocoding(false)
      },
    }).open()
  }

  const toggleFeature = (f) =>
    set('features', form.features.includes(f) ? form.features.filter(x => x !== f) : [...form.features, f])

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!form.road_address) return alert('주소를 검색해주세요')
    setSaving(true)
    try {
      await onSave({
        ...form,
        price: form.price ? parseInt(form.price) : null,
        deposit: form.deposit ? parseInt(form.deposit) : null,
        monthly_rent: form.monthly_rent ? parseInt(form.monthly_rent) : null,
        area: form.area ? parseFloat(form.area) : null,
        floor: form.floor ? parseInt(form.floor) : null,
      })
      onClose()
    } finally {
      setSaving(false)
    }
  }

  return (
    <div className="modal-backdrop" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2>{initial?.id ? '수정' : '매물 추가'}</h2>
          <button className="btn-icon" onClick={onClose}>✕</button>
        </div>

        <form onSubmit={handleSubmit} className="property-form">

          {/* 주소 */}
          <div className="form-section">
            <label>주소 *</label>
            <div className="address-row">
              <input readOnly value={form.road_address} placeholder="검색 버튼을 눌러주세요" className="input" />
              <button type="button" className="btn-secondary" onClick={searchAddress}>🔍 검색</button>
            </div>
            {geocoding && <p className="hint">📍 좌표 가져오는 중...</p>}
            {form.lat && !geocoding && <p className="hint">📍 지도 핀 등록됨</p>}
          </div>

          {/* 링크 */}
          <div className="form-section">
            <label>매물 링크</label>
            <input className="input" type="url" value={form.link}
              onChange={e => set('link', e.target.value)} placeholder="네이버·카카오·직방 URL" />
          </div>

          {/* 이름 + 상태 */}
          <div className="form-row">
            <div className="form-section">
              <label>별칭</label>
              <input className="input" value={form.title}
                onChange={e => set('title', e.target.value)} placeholder="예: 역삼 투룸" />
            </div>
            <div className="form-section" style={{ maxWidth: 130 }}>
              <label>상태</label>
              <select className="input" value={form.status} onChange={e => set('status', e.target.value)}>
                {STATUSES.map(s => <option key={s.value} value={s.value}>{s.label}</option>)}
              </select>
            </div>
          </div>

          {/* 거래유형 + 가격 */}
          <div className="form-row">
            <div className="form-section" style={{ maxWidth: 160 }}>
              <label>거래유형</label>
              <div className="btn-group">
                {DEAL_TYPES.map(t => (
                  <button key={t} type="button"
                    className={`btn-toggle ${form.deal_type === t ? 'active' : ''}`}
                    onClick={() => set('deal_type', t)}>{t}</button>
                ))}
              </div>
            </div>
            {form.deal_type === '월세' ? (
              <>
                <div className="form-section">
                  <label>보증금 (만원)</label>
                  <input className="input" type="number" value={form.deposit}
                    onChange={e => set('deposit', e.target.value)} placeholder="1000" />
                </div>
                <div className="form-section">
                  <label>월세 (만원)</label>
                  <input className="input" type="number" value={form.monthly_rent}
                    onChange={e => set('monthly_rent', e.target.value)} placeholder="80" />
                </div>
              </>
            ) : (
              <div className="form-section">
                <label>{form.deal_type === '매매' ? '매매가' : '전세금'} (만원)</label>
                <input className="input" type="number" value={form.price}
                  onChange={e => set('price', e.target.value)} placeholder="30000" />
              </div>
            )}
          </div>

          {/* 평수 + 층 */}
          <div className="form-row">
            <div className="form-section">
              <label>평수</label>
              <input className="input" type="number" value={form.area}
                onChange={e => set('area', e.target.value)} placeholder="24" />
            </div>
            <div className="form-section">
              <label>층</label>
              <input className="input" type="number" value={form.floor}
                onChange={e => set('floor', e.target.value)} placeholder="3" />
            </div>
          </div>

          {/* 특징 태그 */}
          <div className="form-section">
            <label>특징</label>
            <div className="feature-tags">
              {FEATURES.map(f => (
                <button key={f} type="button"
                  className={`tag ${form.features.includes(f) ? 'active' : ''}`}
                  onClick={() => toggleFeature(f)}>{f}</button>
              ))}
            </div>
          </div>

          {/* 메모 */}
          <div className="form-section">
            <label>메모</label>
            <textarea className="input" rows={2} value={form.notes}
              onChange={e => set('notes', e.target.value)} placeholder="장단점, 특이사항..." />
          </div>

          <div className="modal-footer">
            <button type="button" className="btn-secondary" onClick={onClose}>취소</button>
            <button type="submit" className="btn-primary" disabled={saving || geocoding}>
              {saving ? '저장 중...' : '저장'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
