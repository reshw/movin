import { useEffect, useRef, useState } from 'react'

const STATUS_COLORS = {
  viewing:    '#4f8ef7',
  liked:      '#e84393',
  rejected:   '#aaaaaa',
  contracted: '#22c55e',
}

function formatPrice(p) {
  if (!p) return null
  if (p >= 10000) return `${(p / 10000).toFixed(p % 10000 === 0 ? 0 : 1)}억`
  return `${p.toLocaleString()}만`
}

function priceText(prop) {
  if (prop.deal_type === '월세') {
    const d = formatPrice(prop.deposit)
    const m = prop.monthly_rent ? `${prop.monthly_rent}만` : null
    return d && m ? `${d}/${m}` : d || m || ''
  }
  return formatPrice(prop.price) || ''
}

export default function KakaoMap({ properties, selectedId, onSelect }) {
  const containerRef = useRef(null)
  const mapRef = useRef(null)
  const overlaysRef = useRef([])
  const infoWindowRef = useRef(null)
  const [mapError, setMapError] = useState(null)
  const [mapReady, setMapReady] = useState(false)

  // Wait for kakao to be ready, then init map
  useEffect(() => {
    let tries = 0
    const timer = setInterval(() => {
      tries++
      if (window.kakao?.maps?.Map) {
        clearInterval(timer)
        try {
          mapRef.current = new window.kakao.maps.Map(containerRef.current, {
            center: new window.kakao.maps.LatLng(37.5665, 126.9780),
            level: 8,
          })
          setMapReady(true)
        } catch (e) {
          setMapError('지도 초기화 실패: ' + e.message)
        }
      } else if (tries > 30) {
        clearInterval(timer)
        setMapError('카카오맵 로딩 실패 — 카카오 개발자 콘솔에서\n도메인 등록 확인 (현재: ' + location.origin + ')')
      }
    }, 200)
    return () => clearInterval(timer)
  }, [])

  // Sync markers whenever properties or mapReady changes
  useEffect(() => {
    if (!mapReady || !mapRef.current) return

    overlaysRef.current.forEach(o => o.setMap(null))
    overlaysRef.current = []

    const bounds = new window.kakao.maps.LatLngBounds()
    let count = 0

    properties.forEach(prop => {
      if (!prop.lat || !prop.lng) return
      const pos = new window.kakao.maps.LatLng(prop.lat, prop.lng)
      bounds.extend(pos)
      count++

      const color = STATUS_COLORS[prop.status] || STATUS_COLORS.viewing
      const label = priceText(prop) || prop.title || '매물'
      const isSelected = prop.id === selectedId

      const el = document.createElement('div')
      el.style.cssText = `
        background:${color};color:#fff;padding:5px 12px;border-radius:20px;
        font-size:12px;font-weight:700;white-space:nowrap;cursor:pointer;
        box-shadow:0 2px 8px rgba(0,0,0,0.3);user-select:none;
        border:2px solid ${isSelected ? '#fff' : 'transparent'};
        transform:${isSelected ? 'scale(1.15)' : 'scale(1)'};
      `
      el.textContent = label
      el.onclick = () => {
        onSelect(prop)
        openPopup(prop, pos)
      }

      const overlay = new window.kakao.maps.CustomOverlay({
        position: pos, content: el, yAnchor: 1.5, zIndex: isSelected ? 10 : 1,
      })
      overlay.setMap(mapRef.current)
      overlaysRef.current.push(overlay)
    })

    if (count > 0) {
      count === 1
        ? mapRef.current.setLevel(4)
        : mapRef.current.setBounds(bounds, 80)
    }
  }, [properties, selectedId, mapReady])

  // Pan to selected
  useEffect(() => {
    if (!mapReady || !mapRef.current || !selectedId) return
    const prop = properties.find(p => p.id === selectedId)
    if (prop?.lat && prop?.lng)
      mapRef.current.panTo(new window.kakao.maps.LatLng(prop.lat, prop.lng))
  }, [selectedId, properties, mapReady])

  function openPopup(prop, pos) {
    if (infoWindowRef.current) infoWindowRef.current.close()

    const price = priceText(prop)
    const title = prop.title || prop.road_address || '제목 없음'
    const features = prop.features?.map(f =>
      `<span style="font-size:11px;background:#edf3ff;color:#4f8ef7;padding:2px 7px;border-radius:10px;">${f}</span>`
    ).join('') || ''

    const wrap = document.createElement('div')
    wrap.style.cssText = `
      background:#fff;border-radius:12px;padding:14px 16px;min-width:220px;max-width:280px;
      box-shadow:0 4px 24px rgba(0,0,0,0.18);font-family:-apple-system,sans-serif;
    `
    wrap.innerHTML = `
      <div style="font-size:15px;font-weight:700;color:#1a1a2e;margin-bottom:3px;">${title}</div>
      <div style="font-size:12px;color:#888;margin-bottom:10px;">${prop.road_address || ''}</div>
      <div style="display:flex;gap:6px;align-items:center;flex-wrap:wrap;margin-bottom:${features ? '8px' : '0'};">
        <span style="font-size:11px;background:#f0f0f0;padding:2px 8px;border-radius:4px;font-weight:600;">${prop.deal_type || ''}</span>
        ${price ? `<span style="font-size:15px;font-weight:800;color:#1a1a2e;">${price}</span>` : ''}
        ${prop.area ? `<span style="font-size:12px;color:#888;">${prop.area}평</span>` : ''}
        ${prop.floor ? `<span style="font-size:12px;color:#888;">${prop.floor}층</span>` : ''}
      </div>
      ${features ? `<div style="display:flex;flex-wrap:wrap;gap:4px;margin-bottom:8px;">${features}</div>` : ''}
      ${prop.notes ? `<div style="font-size:12px;color:#666;padding-top:8px;border-top:1px solid #f0f0f0;">${prop.notes}</div>` : ''}
      ${prop.link ? `<a href="${prop.link}" target="_blank" rel="noopener" style="display:block;margin-top:10px;padding:8px;background:#4f8ef7;color:#fff;border-radius:8px;text-align:center;text-decoration:none;font-size:13px;font-weight:600;">매물 링크 열기 →</a>` : ''}
    `

    infoWindowRef.current = new window.kakao.maps.InfoWindow({ position: pos, content: wrap, removable: true })
    infoWindowRef.current.open(mapRef.current)
  }

  if (mapError) {
    return (
      <div style={{ flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', background: '#f5f5f5', padding: 32 }}>
        <div style={{ textAlign: 'center', color: '#666' }}>
          <div style={{ fontSize: 32, marginBottom: 12 }}>🗺️</div>
          <pre style={{ fontSize: 14, whiteSpace: 'pre-wrap', lineHeight: 1.7, fontFamily: 'inherit' }}>{mapError}</pre>
        </div>
      </div>
    )
  }

  return <div ref={containerRef} style={{ flex: 1, height: '100vh' }} />
}
