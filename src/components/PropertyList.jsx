import './PropertyList.css'

const STATUS_META = {
  viewing:    { label: '검토중', color: '#4f8ef7' },
  liked:      { label: '찜',    color: '#e84393' },
  rejected:   { label: '탈락',  color: '#999' },
  contracted: { label: '계약',  color: '#22c55e' },
}

const FILTER_OPTIONS = [
  { value: 'all', label: '전체' },
  { value: 'viewing', label: '🔍 검토중' },
  { value: 'liked', label: '❤️ 찜' },
  { value: 'rejected', label: '❌ 탈락' },
  { value: 'contracted', label: '✅ 계약' },
]

function formatPrice(p) {
  if (!p) return null
  if (p >= 10000) return `${(p / 10000).toFixed(p % 10000 === 0 ? 0 : 1)}억`
  return `${p.toLocaleString()}만`
}

function priceLabel(prop) {
  if (prop.deal_type === '월세') {
    const d = formatPrice(prop.deposit)
    const m = prop.monthly_rent ? `${prop.monthly_rent}만` : null
    return d && m ? `${d}/${m}` : d || m
  }
  return formatPrice(prop.price)
}

export default function PropertyList({ properties, selectedId, onSelect, onAdd, onEdit, onDelete, filter, onFilterChange }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-header">
        <h1>🏠 이사갈집</h1>
        <button className="add-btn" onClick={onAdd}>+ 추가</button>
      </div>

      <div className="filter-row">
        {FILTER_OPTIONS.map(f => (
          <button
            key={f.value}
            className={`filter-btn ${filter === f.value ? 'active' : ''}`}
            onClick={() => onFilterChange(f.value)}
          >{f.label}</button>
        ))}
      </div>

      <div className="property-count">{properties.length}개 매물</div>

      <ul className="property-list">
        {properties.length === 0 && (
          <li className="empty">
            <p>매물이 없어요</p>
            <p>+ 추가를 눌러 등록해보세요</p>
          </li>
        )}
        {properties.map(p => {
          const meta = STATUS_META[p.status] || STATUS_META.viewing
          return (
            <li
              key={p.id}
              className={`property-item ${selectedId === p.id ? 'selected' : ''}`}
              onClick={() => onSelect(p)}
            >
              <div className="item-top">
                <span className="item-title">{p.title || p.road_address || p.address}</span>
                <span className="status-dot" style={{ background: meta.color }}>{meta.label}</span>
              </div>
              <div className="item-addr">{p.road_address || p.address}</div>
              <div className="item-bottom">
                <span className="deal-badge">{p.deal_type}</span>
                {priceLabel(p) && <span className="price">{priceLabel(p)}</span>}
                {p.area && <span className="area">{p.area}평</span>}
                {p.floor && <span className="floor">{p.floor}층</span>}
              </div>
              {p.features?.length > 0 && (
                <div className="item-features">
                  {p.features.slice(0, 4).map(f => <span key={f} className="feature-chip">{f}</span>)}
                </div>
              )}
              <div className="item-actions" onClick={e => e.stopPropagation()}>
                <button onClick={() => onEdit(p)}>수정</button>
                <button className="delete-btn" onClick={() => { if (confirm('삭제할까요?')) onDelete(p.id) }}>삭제</button>
              </div>
            </li>
          )
        })}
      </ul>
    </aside>
  )
}
