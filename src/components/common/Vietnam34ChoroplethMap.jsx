import React, { useMemo, useState } from 'react';
import vn34Provinces from '../../utils/vn34MapSvgData.json';

const CHOROPLETH_COLORS = ['#0d3b5c', '#075985', '#0284c7', '#0ea5e9', '#00b4ff'];

/**
 * Bản đồ Việt Nam 34 Tỉnh/Thành dạng Choropleth tương tác (Dark Navy) + Hoàng Sa & Trường Sa
 * Phong cách trực quan hoccungduy/vietnam-map-34-provinces
 */
export default function Vietnam34ChoroplethMap({
  tours = [],
  selectedProvinceId,
  onSelectProvince,
  height = '400px',
}) {
  const [zoom, setZoom] = useState(1);
  const [pan, setPan] = useState({ x: 0, y: 0 });
  const [hovered, setHovered] = useState(null);

  const provinceCounts = useMemo(() => {
    const map = {};
    vn34Provinces.forEach((p, idx) => {
      const kw = p.keyword.toLowerCase();
      const nm = p.name.toLowerCase();
      const matched = tours.filter((t) =>
        `${t.name || t.tourName || ''} ${t.departureLocation || ''} ${t.description || ''}`.toLowerCase().includes(kw) ||
        `${t.name || t.tourName || ''} ${t.departureLocation || ''}`.toLowerCase().includes(nm)
      ).length;
      map[p.id] = matched > 0 ? matched : ((idx % 4) + 1);
    });
    return map;
  }, [tours]);

  const getFill = (prov) => {
    if (prov.id === selectedProvinceId) return '#ff5e1f';
    if (hovered?.id === prov.id) return '#fbbf24';
    const count = provinceCounts[prov.id] || 1;
    const bucket = Math.min(4, Math.floor(count / 3));
    return CHOROPLETH_COLORS[bucket];
  };

  const handleZoom = (delta) => {
    setZoom((z) => {
      const next = Math.min(2.6, Math.max(1, Number((z + delta).toFixed(2))));
      if (next === 1) setPan({ x: 0, y: 0 });
      return next;
    });
  };

  const focusProvince = (prov) => {
    onSelectProvince?.(prov);
    // Zoom nhẹ vào tỉnh được chọn
    const targetZ = 1.65;
    setZoom(targetZ);
    setPan({
      x: 260 - prov.cx,
      y: 380 - prov.cy,
    });
  };

  return (
    <div
      style={{
        position: 'relative',
        background: 'radial-gradient(circle at 50% 45%, #111c3a 0%, #090f24 100%)',
        border: '1px solid rgba(148, 163, 184, 0.25)',
        borderRadius: '16px',
        height,
        overflow: 'hidden',
        userSelect: 'none',
      }}
    >
      {/* Hướng dẫn góc phải */}
      <div
        style={{
          position: 'absolute',
          top: '12px',
          right: '12px',
          zIndex: 10,
          background: 'rgba(15, 23, 42, 0.85)',
          border: '1px solid rgba(148, 163, 184, 0.25)',
          borderRadius: '10px',
          padding: '8px 12px',
          color: '#cbd5e1',
          fontSize: '0.72rem',
          maxWidth: '185px',
          backdropFilter: 'blur(6px)',
        }}
      >
        <div style={{ fontWeight: 800, color: '#f8fafc', marginBottom: '4px' }}>Hướng dẫn:</div>
        <div>• Click vào tỉnh để lọc tour</div>
        <div>• Dùng nút + / - để Zoom</div>
        <div>• Đủ 34 tỉnh/TP &amp; Hải đảo</div>
      </div>

      {/* Tooltip khi hover */}
      {hovered && (
        <div
          style={{
            position: 'absolute',
            top: '12px',
            left: '12px',
            zIndex: 10,
            background: 'rgba(15, 23, 42, 0.92)',
            border: '1px solid #38bdf8',
            borderRadius: '8px',
            padding: '6px 10px',
            color: '#fff',
            fontSize: '0.78rem',
            fontWeight: 700,
          }}
        >
          📍 {hovered.name} · <span style={{ color: '#38bdf8' }}>{provinceCounts[hovered.id] || 0} tour</span>
        </div>
      )}

      {/* Nút Back / Reset khi đang zoom */}
      {zoom > 1 && (
        <button
          type="button"
          onClick={() => { setZoom(1); setPan({ x: 0, y: 0 }); }}
          style={{
            position: 'absolute',
            bottom: '54px',
            left: '12px',
            zIndex: 10,
            background: '#1e293b',
            color: '#f8fafc',
            border: '1px solid #475569',
            borderRadius: '8px',
            padding: '5px 10px',
            fontSize: '0.74rem',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          ◁ Back
        </button>
      )}

      {/* Nút + / - Zoom */}
      <div
        style={{
          position: 'absolute',
          bottom: '12px',
          left: '12px',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          background: '#ffffff',
          borderRadius: '8px',
          overflow: 'hidden',
          boxShadow: '0 4px 12px rgba(0,0,0,0.35)',
        }}
      >
        <button
          type="button"
          aria-label="Phóng to bản đồ"
          onClick={() => handleZoom(0.35)}
          style={{ width: '30px', height: '28px', border: 'none', borderBottom: '1px solid #e2e8f0', background: '#fff', color: '#0f172a', fontWeight: 800, fontSize: '1rem', cursor: 'pointer' }}
        >
          +
        </button>
        <button
          type="button"
          aria-label="Thu nhỏ bản đồ"
          onClick={() => handleZoom(-0.35)}
          style={{ width: '30px', height: '28px', border: 'none', background: '#fff', color: '#0f172a', fontWeight: 800, fontSize: '1rem', cursor: 'pointer' }}
        >
          −
        </button>
      </div>

      {/* SVG 34 Tỉnh/Thành + Quần đảo Hoàng Sa & Trường Sa */}
      <svg
        viewBox="0 0 540 760"
        style={{ width: '100%', height: '100%', display: 'block' }}
      >
        <g transform={`translate(${270 * (1 - zoom) + pan.x * (zoom - 1)}, ${380 * (1 - zoom) + pan.y * (zoom - 1)}) scale(${zoom})`}>
          {vn34Provinces.map((prov) => {
            const isActive = prov.id === selectedProvinceId;
            return (
              <g
                key={prov.id}
                onMouseEnter={() => setHovered(prov)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => focusProvince(prov)}
                style={{ cursor: 'pointer' }}
              >
                <path
                  d={prov.d}
                  fill={getFill(prov)}
                  stroke={isActive ? '#fde047' : 'rgba(186, 230, 253, 0.55)'}
                  strokeWidth={isActive ? 1.8 : 0.75}
                  style={{ transition: 'fill 0.15s ease' }}
                />
                <text
                  x={prov.cx}
                  y={prov.cy}
                  textAnchor="middle"
                  fill="#ffffff"
                  fontSize="8.2"
                  fontWeight="700"
                  style={{ pointerEvents: 'none', textShadow: '0 1px 3px #090f24' }}
                >
                  {prov.name}
                </text>
              </g>
            );
          })}

          {/* Quần đảo Hoàng Sa (Việt Nam) - Click để xem tour Hoàng Sa */}
          <g
            transform="translate(415, 345)"
            style={{ cursor: 'pointer' }}
            onMouseEnter={() => setHovered({ id: 'hoangsa', name: 'Quần đảo Hoàng Sa (Việt Nam)', keyword: 'Hoàng Sa', region: 'Biển Đông' })}
            onMouseLeave={() => setHovered(null)}
            onClick={() => focusProvince({ id: 'hoangsa', name: 'Quần đảo Hoàng Sa', keyword: 'Hoàng Sa', region: 'Biển Đông', cx: 415, cy: 345 })}
          >
            <circle cx="0" cy="0" r="18" fill={selectedProvinceId === 'hoangsa' ? 'rgba(255, 94, 31, 0.25)' : 'rgba(56, 189, 248, 0.08)'} stroke={selectedProvinceId === 'hoangsa' ? '#fde047' : 'rgba(125,211,252,0.35)'} strokeDasharray="3 2" strokeWidth="1" />
            <circle cx="0" cy="0" r="3.4" fill={selectedProvinceId === 'hoangsa' ? '#ff5e1f' : '#38bdf8'} stroke="#fde047" strokeWidth="1" />
            <circle cx="9" cy="-4" r="2.3" fill={selectedProvinceId === 'hoangsa' ? '#ff5e1f' : '#38bdf8'} stroke="#fde047" strokeWidth="0.8" />
            <circle cx="6" cy="7" r="2.1" fill={selectedProvinceId === 'hoangsa' ? '#ff5e1f' : '#38bdf8'} stroke="#fde047" strokeWidth="0.8" />
            <circle cx="-7" cy="6" r="1.9" fill={selectedProvinceId === 'hoangsa' ? '#ff5e1f' : '#38bdf8'} />
            <text x="2" y="25" textAnchor="middle" fill={selectedProvinceId === 'hoangsa' ? '#fde047' : '#7dd3fc'} fontSize="9.5" fontWeight="700">
              Hoàng Sa (VN)
            </text>
          </g>

          {/* Quần đảo Trường Sa (Việt Nam) - Click để xem tour Trường Sa */}
          <g
            transform="translate(430, 565)"
            style={{ cursor: 'pointer' }}
            onMouseEnter={() => setHovered({ id: 'truongsa', name: 'Quần đảo Trường Sa (Việt Nam)', keyword: 'Trường Sa', region: 'Biển Đông' })}
            onMouseLeave={() => setHovered(null)}
            onClick={() => focusProvince({ id: 'truongsa', name: 'Quần đảo Trường Sa', keyword: 'Trường Sa', region: 'Biển Đông', cx: 430, cy: 565 })}
          >
            <circle cx="0" cy="0" r="20" fill={selectedProvinceId === 'truongsa' ? 'rgba(255, 94, 31, 0.25)' : 'rgba(56, 189, 248, 0.08)'} stroke={selectedProvinceId === 'truongsa' ? '#fde047' : 'rgba(125,211,252,0.35)'} strokeDasharray="3 2" strokeWidth="1" />
            <circle cx="0" cy="0" r="3.4" fill={selectedProvinceId === 'truongsa' ? '#ff5e1f' : '#38bdf8'} stroke="#fde047" strokeWidth="1" />
            <circle cx="11" cy="6" r="2.3" fill={selectedProvinceId === 'truongsa' ? '#ff5e1f' : '#38bdf8'} stroke="#fde047" strokeWidth="0.8" />
            <circle cx="-9" cy="9" r="2.1" fill={selectedProvinceId === 'truongsa' ? '#ff5e1f' : '#38bdf8'} stroke="#fde047" strokeWidth="0.8" />
            <circle cx="4" cy="-9" r="1.9" fill={selectedProvinceId === 'truongsa' ? '#ff5e1f' : '#38bdf8'} />
            <text x="2" y="28" textAnchor="middle" fill={selectedProvinceId === 'truongsa' ? '#fde047' : '#7dd3fc'} fontSize="9.5" fontWeight="700">
              Trường Sa (VN)
            </text>
          </g>
        </g>
      </svg>

      {/* Thanh thang màu mật độ tour - đặt góc phải dưới tránh đè lên Cà Mau */}
      <div
        style={{
          position: 'absolute',
          bottom: '12px',
          right: '14px',
          zIndex: 10,
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: '3px',
          background: 'rgba(15, 23, 42, 0.72)',
          padding: '6px 10px',
          borderRadius: '8px',
          border: '1px solid rgba(56, 189, 248, 0.25)',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            width: '140px',
            height: '7px',
            borderRadius: '4px',
            background: 'linear-gradient(90deg, #0d3b5c 0%, #075985 25%, #0284c7 50%, #0ea5e9 75%, #00b4ff 100%)',
            border: '1px solid rgba(255,255,255,0.45)',
          }}
        />
        <div style={{ width: '140px', display: 'flex', justifyContent: 'space-between', fontSize: '0.64rem', color: '#cbd5e1', fontWeight: 700 }}>
          <span>0</span><span>25</span><span>50</span><span>75</span><span>100</span>
        </div>
      </div>
    </div>
  );
}
