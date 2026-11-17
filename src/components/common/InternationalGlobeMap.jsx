import React, { useEffect, useMemo, useRef, useState } from 'react';
import { geoOrthographic, geoPath, geoGraticule10, geoContains } from 'd3-geo';
import { feature } from 'topojson-client';
import worldAtlas from 'world-atlas/countries-110m.json';

/**
 * Danh sách các Quốc gia / Vùng lãnh thổ Du lịch Quốc tế nổi bật
 * Ánh xạ tới mã ISO 3166-1 numeric trong world-atlas (d3-geo + topojson-client)
 */
export const INTL_COUNTRIES = [
  {
    id: 'thailan',
    name: 'Thái Lan',
    keyword: 'Thái Lan',
    lat: 13.75,
    lng: 100.5,
    isoIds: ['764'],
    cities: ['Bangkok', 'Pattaya', 'Phuket', 'Chiang Mai'],
    badge: 'Bay thẳng 1h45p • Miễn Visa',
  },
  {
    id: 'singapore',
    name: 'Singapore & Malaysia',
    keyword: 'Singapore',
    lat: 2.5,
    lng: 102.5,
    isoIds: ['702', '458'],
    cities: ['Marina Bay', 'Sentosa', 'Kuala Lumpur', 'Genting'],
    badge: '2 Quốc Gia • 5N4Đ',
  },
  {
    id: 'nhatban',
    name: 'Nhật Bản',
    keyword: 'Nhật Bản',
    lat: 35.68,
    lng: 139.76,
    isoIds: ['392'],
    cities: ['Tokyo', 'Núi Phú Sĩ', 'Kyoto', 'Osaka'],
    badge: 'Mùa Hoa Anh Đào & Lá Đỏ',
  },
  {
    id: 'hanquoc',
    name: 'Hàn Quốc',
    keyword: 'Hàn Quốc',
    lat: 37.56,
    lng: 126.97,
    isoIds: ['410'],
    cities: ['Seoul', 'Đảo Nami', 'Everland', 'Busan'],
    badge: 'K-Culture • Trượt Tuyết',
  },
  {
    id: 'trungquoc',
    name: 'Trung Quốc',
    keyword: 'Trung Quốc',
    lat: 35.86,
    lng: 112.0,
    isoIds: ['156'],
    cities: ['Bắc Kinh', 'Thượng Hải', 'Phượng Hoàng Cổ Trấn', 'Lệ Giang'],
    badge: 'Cảnh Sắc Thiên Hạ',
  },
  {
    id: 'dailoan',
    name: 'Đài Loan',
    keyword: 'Đài Loan',
    lat: 23.7,
    lng: 121.0,
    isoIds: ['158'],
    cities: ['Đài Bắc', 'Cửu Phần', 'Hồ Nhật Nguyệt', 'Cao Hùng'],
    badge: 'Visa Quan Hồng Nhanh',
  },
  {
    id: 'dubai',
    name: 'Dubai (UAE)',
    keyword: 'Dubai',
    lat: 25.2,
    lng: 55.27,
    isoIds: ['784'],
    cities: ['Burj Khalifa', 'Sa Mạc Safari', 'Abu Dhabi'],
    badge: 'Đẳng Cấp 5 Sao Trung Đông',
  },
  {
    id: 'chauau',
    name: 'Châu Âu',
    keyword: 'Châu Âu',
    lat: 47.5,
    lng: 8.5,
    isoIds: ['250', '756', '380', '276', '724', '826'],
    cities: ['Paris (Pháp)', 'Lucerne (Thụy Sĩ)', 'Rome (Ý)', 'Vatican'],
    badge: 'Liên Tuyến 4-5 Nước',
  },
  {
    id: 'hoaky',
    name: 'Hoa Kỳ',
    keyword: 'Hoa Kỳ',
    lat: 37.0,
    lng: -102.0,
    isoIds: ['840'],
    cities: ['Los Angeles', 'Las Vegas', 'San Francisco', 'New York'],
    badge: 'Bờ Tây & Bờ Đông Mỹ',
  },
  {
    id: 'uc',
    name: 'Châu Úc',
    keyword: 'Châu Úc',
    lat: -25.27,
    lng: 133.77,
    isoIds: ['036'],
    cities: ['Sydney', 'Melbourne', 'Blue Mountains'],
    badge: 'Xứ Sở Chuột Túi',
  },
];

const VIETNAM_COORDS = [107.0, 14.5];
const VIETNAM_ISO_ID = '704';

const ALL_DEST_ISO_SET = new Set(INTL_COUNTRIES.flatMap((c) => c.isoIds || []));

export default function InternationalGlobeMap({
  selectedCountryId = 'nhatban',
  onSelectCountry,
  height = '380px',
}) {
  const canvasRef = useRef(null);
  const containerRef = useRef(null);
  const [autoSpin, setAutoSpin] = useState(true);
  const [hoveredName, setHoveredName] = useState('');

  // Góc xoay hiện tại & góc xoay mục tiêu để lerp mượt
  const rotRef = useRef({ lng: 112, lat: 24 });
  const targetRotRef = useRef({ lng: 112, lat: 24 });
  const dragRef = useRef({ active: false, startX: 0, startY: 0, startLng: 0, startLat: 0, moved: false });
  const sizeRef = useRef({ w: 460, h: 380 });

  // Giải mã TopoJSON thành GeoJSON ~177 quốc gia một lần duy nhất
  const worldFeatures = useMemo(() => {
    try {
      const geo = feature(worldAtlas, worldAtlas.objects.countries);
      return geo?.features || [];
    } catch {
      return [];
    }
  }, []);

  const selectedCountry = useMemo(
    () => INTL_COUNTRIES.find((c) => c.id === selectedCountryId) || INTL_COUNTRIES[2],
    [selectedCountryId]
  );

  // Khi người dùng chọn quốc gia -> xoay mượt quả địa cầu về quốc gia đó
  useEffect(() => {
    if (!selectedCountry) return;
    targetRotRef.current = {
      lng: selectedCountry.lng,
      lat: Math.max(-50, Math.min(55, selectedCountry.lat)),
    };
  }, [selectedCountry]);

  // Vòng lặp render 3D d3-geo Orthographic trên HTML5 Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    const container = containerRef.current;
    if (!canvas || !container) return;

    let animId;
    const graticule = geoGraticule10();

    const draw = () => {
      const rect = container.getBoundingClientRect();
      const w = Math.max(300, Math.floor(rect.width));
      const h = Math.max(300, Math.floor(rect.height));
      sizeRef.current = { w, h };

      const dpr = window.devicePixelRatio || 1;
      if (canvas.width !== w * dpr || canvas.height !== h * dpr) {
        canvas.width = w * dpr;
        canvas.height = h * dpr;
      }

      const ctx = canvas.getContext('2d');
      ctx.save();
      ctx.scale(dpr, dpr);
      ctx.clearRect(0, 0, w, h);

      // Cập nhật góc xoay mượt
      if (autoSpin && !dragRef.current.active) {
        targetRotRef.current.lng += 0.14;
      }
      if (!dragRef.current.active) {
        const dLng = targetRotRef.current.lng - rotRef.current.lng;
        const dLat = targetRotRef.current.lat - rotRef.current.lat;
        rotRef.current.lng += dLng * 0.08;
        rotRef.current.lat += dLat * 0.08;
      }

      const cx = w / 2;
      const cy = h / 2 - 14;
      const radius = Math.min(w, h) * 0.41;

      const projection = geoOrthographic()
        .scale(radius)
        .translate([cx, cy])
        .clipAngle(90)
        .rotate([-rotRef.current.lng, -rotRef.current.lat, 0]);

      const path = geoPath(projection, ctx);

      // 1. Vầng hào quang khí quyển
      const glow = ctx.createRadialGradient(cx, cy, radius * 0.85, cx, cy, radius * 1.18);
      glow.addColorStop(0, 'rgba(56, 189, 248, 0.25)');
      glow.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = glow;
      ctx.beginPath();
      ctx.arc(cx, cy, radius * 1.18, 0, Math.PI * 2);
      ctx.fill();

      // 2. Mặt cầu đại dương
      const sphereGrad = ctx.createRadialGradient(
        cx - radius * 0.35,
        cy - radius * 0.35,
        radius * 0.1,
        cx,
        cy,
        radius
      );
      sphereGrad.addColorStop(0, '#0ea5e9');
      sphereGrad.addColorStop(0.42, '#0369a1');
      sphereGrad.addColorStop(1, '#082f49');
      ctx.beginPath();
      path({ type: 'Sphere' });
      ctx.fillStyle = sphereGrad;
      ctx.fill();

      // 3. Lưới kinh vĩ tuyến 3D
      ctx.beginPath();
      path(graticule);
      ctx.strokeStyle = 'rgba(186, 230, 253, 0.13)';
      ctx.lineWidth = 0.7;
      ctx.stroke();

      // 4. Vẽ tất cả ~177 quốc gia thực tế từ world-atlas TopoJSON
      const selectedIsoSet = new Set(selectedCountry?.isoIds || []);
      for (const feat of worldFeatures) {
        const fid = String(feat.id || '').padStart(3, '0');
        const isVietnam = fid === VIETNAM_ISO_ID;
        const isSelected = selectedIsoSet.has(fid);
        const isTourDest = ALL_DEST_ISO_SET.has(fid);

        ctx.beginPath();
        path(feat);

        if (isSelected) {
          ctx.fillStyle = '#ff5e1f';
          ctx.strokeStyle = '#fde047';
          ctx.lineWidth = 1.6;
        } else if (isVietnam) {
          ctx.fillStyle = '#22c55e';
          ctx.strokeStyle = '#bbf7d0';
          ctx.lineWidth = 1.3;
        } else if (isTourDest) {
          ctx.fillStyle = '#2563eb';
          ctx.strokeStyle = 'rgba(186, 230, 253, 0.55)';
          ctx.lineWidth = 0.85;
        } else {
          ctx.fillStyle = '#1e3a5f';
          ctx.strokeStyle = 'rgba(148, 163, 184, 0.35)';
          ctx.lineWidth = 0.6;
        }
        ctx.fill();
        ctx.stroke();
      }

      // 5. Viền khí quyển sắc nét
      ctx.beginPath();
      path({ type: 'Sphere' });
      ctx.strokeStyle = 'rgba(125, 211, 252, 0.45)';
      ctx.lineWidth = 1.5;
      ctx.stroke();

      // 6. Đường bay vòng cung lớn (Great-Circle Arc) từ Việt Nam -> Quốc gia đang chọn
      if (selectedCountry) {
        const arcGeo = {
          type: 'LineString',
          coordinates: [VIETNAM_COORDS, [selectedCountry.lng, selectedCountry.lat]],
        };
        ctx.save();
        ctx.setLineDash([6, 4]);
        ctx.beginPath();
        path(arcGeo);
        ctx.strokeStyle = '#fde047';
        ctx.lineWidth = 2.2;
        ctx.stroke();
        ctx.restore();
      }

      // 7. Ghim điểm các quốc gia & Việt Nam (chỉ vẽ khi nằm ở bán cầu hướng về người nhìn)
      const isVisibleOnFront = (lng, lat) => {
        const λ = (lng * Math.PI) / 180;
        const φ = (lat * Math.PI) / 180;
        const λ0 = (rotRef.current.lng * Math.PI) / 180;
        const φ0 = (rotRef.current.lat * Math.PI) / 180;
        return Math.sin(φ0) * Math.sin(φ) + Math.cos(φ0) * Math.cos(φ) * Math.cos(λ - λ0) > 0.05;
      };

      // Hub Việt Nam
      if (isVisibleOnFront(VIETNAM_COORDS[0], VIETNAM_COORDS[1])) {
        const pt = projection(VIETNAM_COORDS);
        if (pt) {
          ctx.beginPath();
          ctx.arc(pt[0], pt[1], 5, 0, Math.PI * 2);
          ctx.fillStyle = '#22c55e';
          ctx.fill();
          ctx.lineWidth = 1.5;
          ctx.strokeStyle = '#ffffff';
          ctx.stroke();
          ctx.font = '700 10px Inter, sans-serif';
          ctx.fillStyle = '#bbf7d0';
          ctx.textAlign = 'center';
          ctx.fillText('Việt Nam', pt[0], pt[1] - 9);
        }
      }

      // Ghim các điểm đến quốc tế
      INTL_COUNTRIES.forEach((c) => {
        if (!isVisibleOnFront(c.lng, c.lat)) return;
        const pt = projection([c.lng, c.lat]);
        if (!pt) return;
        const isActive = c.id === selectedCountry?.id;
        if (isActive) {
          ctx.beginPath();
          ctx.arc(pt[0], pt[1], 11, 0, Math.PI * 2);
          ctx.fillStyle = 'rgba(253, 224, 71, 0.35)';
          ctx.fill();
        }
        ctx.beginPath();
        ctx.arc(pt[0], pt[1], isActive ? 6 : 4, 0, Math.PI * 2);
        ctx.fillStyle = isActive ? '#fde047' : '#38bdf8';
        ctx.fill();
        ctx.lineWidth = 1.5;
        ctx.strokeStyle = '#ffffff';
        ctx.stroke();

        ctx.font = isActive ? '800 11px Inter, sans-serif' : '700 9.5px Inter, sans-serif';
        ctx.textAlign = 'center';
        ctx.fillStyle = isActive ? '#fde047' : '#e2e8f0';
        ctx.fillText(c.name, pt[0], pt[1] - (isActive ? 11 : 8));
      });

      ctx.restore();
      animId = requestAnimationFrame(draw);
    };

    animId = requestAnimationFrame(draw);
    return () => cancelAnimationFrame(animId);
  }, [autoSpin, selectedCountry, worldFeatures]);

  // Xây dựng projection khớp vị trí chuột để hover & click chọn quốc gia trực tiếp trên quả cầu
  const getProjectionAtCurrent = () => {
    const { w, h } = sizeRef.current;
    const cx = w / 2;
    const cy = h / 2 - 14;
    const radius = Math.min(w, h) * 0.41;
    return geoOrthographic()
      .scale(radius)
      .translate([cx, cy])
      .clipAngle(90)
      .rotate([-rotRef.current.lng, -rotRef.current.lat, 0]);
  };

  const handlePointerDown = (e) => {
    const clientX = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
    const clientY = e.clientY ?? e.touches?.[0]?.clientY ?? 0;
    dragRef.current = {
      active: true,
      startX: clientX,
      startY: clientY,
      startLng: rotRef.current.lng,
      startLat: rotRef.current.lat,
      moved: false,
    };
    setAutoSpin(false);
  };

  const handlePointerMove = (e) => {
    const clientX = e.clientX ?? e.touches?.[0]?.clientX ?? 0;
    const clientY = e.clientY ?? e.touches?.[0]?.clientY ?? 0;

    if (dragRef.current.active) {
      const dx = clientX - dragRef.current.startX;
      const dy = clientY - dragRef.current.startY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
        dragRef.current.moved = true;
      }
      const nextLng = dragRef.current.startLng - dx * 0.42;
      const nextLat = Math.max(-65, Math.min(65, dragRef.current.startLat + dy * 0.42));
      rotRef.current = { lng: nextLng, lat: nextLat };
      targetRotRef.current = { lng: nextLng, lat: nextLat };
      return;
    }

    // Hover: kiểm tra xem con trỏ đang trỏ vào quốc gia nào trên worldFeatures
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const proj = getProjectionAtCurrent();
    const coords = proj.invert?.([x, y]);
    if (!coords || Number.isNaN(coords[0])) {
      if (hoveredName) setHoveredName('');
      return;
    }
    const hit = worldFeatures.find((f) => geoContains(f, coords));
    setHoveredName(hit?.properties?.name || '');
  };

  const handlePointerUp = (e) => {
    const wasClick = dragRef.current.active && !dragRef.current.moved;
    dragRef.current.active = false;
    if (!wasClick) return;

    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return;
    const clientX = e.clientX ?? e.changedTouches?.[0]?.clientX ?? 0;
    const clientY = e.clientY ?? e.changedTouches?.[0]?.clientY ?? 0;
    const x = clientX - rect.left;
    const y = clientY - rect.top;

    const proj = getProjectionAtCurrent();

    // 1. Ưu tiên kiểm tra click vào ghim thành phố/quốc gia tour
    for (const c of INTL_COUNTRIES) {
      const pt = proj([c.lng, c.lat]);
      if (pt && Math.hypot(pt[0] - x, pt[1] - y) <= 22) {
        onSelectCountry?.(c);
        return;
      }
    }

    // 2. Nếu click trực tiếp vào đa giác quốc gia trên bản đồ thế giới -> chọn quốc gia tour tương ứng
    const coords = proj.invert?.([x, y]);
    if (coords && !Number.isNaN(coords[0])) {
      const hit = worldFeatures.find((f) => geoContains(f, coords));
      if (hit) {
        const fid = String(hit.id || '').padStart(3, '0');
        const matched = INTL_COUNTRIES.find((c) => c.isoIds?.includes(fid));
        if (matched) {
          onSelectCountry?.(matched);
        }
      }
    }
  };

  return (
    <div
      ref={containerRef}
      style={{
        position: 'relative',
        width: '100%',
        height,
        borderRadius: '14px',
        background: 'radial-gradient(circle at 50% 42%, #0f2942 0%, #091326 100%)',
        border: '1px solid rgba(56, 189, 248, 0.25)',
        overflow: 'hidden',
        userSelect: 'none',
      }}
    >
      {/* Thanh thông tin trên cùng */}
      <div
        style={{
          position: 'absolute',
          top: '10px',
          left: '12px',
          right: '12px',
          zIndex: 10,
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          gap: '8px',
          pointerEvents: 'none',
        }}
      >
        <div
          style={{
            background: 'rgba(15, 23, 42, 0.85)',
            backdropFilter: 'blur(6px)',
            border: '1px solid rgba(56, 189, 248, 0.3)',
            borderRadius: '10px',
            padding: '5px 10px',
            fontSize: '0.74rem',
            color: '#e2e8f0',
            pointerEvents: 'auto',
          }}
        >
          🌍 <strong style={{ color: '#fde047' }}>{selectedCountry?.name}</strong> •{' '}
          <span style={{ color: '#7dd3fc' }}>{selectedCountry?.badge}</span>
          {hoveredName && (
            <span style={{ color: '#94a3b8', marginLeft: '6px' }}>({hoveredName})</span>
          )}
        </div>

        <button
          type="button"
          onClick={() => setAutoSpin((s) => !s)}
          style={{
            pointerEvents: 'auto',
            border: '1px solid rgba(255,255,255,0.2)',
            background: autoSpin ? '#0284c7' : 'rgba(15,23,42,0.85)',
            color: '#fff',
            borderRadius: '999px',
            padding: '5px 10px',
            fontSize: '0.72rem',
            fontWeight: 700,
            cursor: 'pointer',
          }}
        >
          {autoSpin ? '⏸ Tạm dừng xoay' : '▶ Tự động xoay'}
        </button>
      </div>

      <canvas
        ref={canvasRef}
        onMouseDown={handlePointerDown}
        onMouseMove={handlePointerMove}
        onMouseUp={handlePointerUp}
        onMouseLeave={() => {
          dragRef.current.active = false;
          setHoveredName('');
        }}
        onTouchStart={handlePointerDown}
        onTouchMove={handlePointerMove}
        onTouchEnd={handlePointerUp}
        style={{
          width: '100%',
          height: '100%',
          display: 'block',
          cursor: dragRef.current.active ? 'grabbing' : 'grab',
        }}
      />

      {/* Danh sách thành phố nổi bật của quốc gia đang chọn */}
      {selectedCountry && (
        <div
          style={{
            position: 'absolute',
            bottom: '10px',
            left: '12px',
            right: '12px',
            zIndex: 10,
            display: 'flex',
            flexWrap: 'wrap',
            alignItems: 'center',
            gap: '6px',
            background: 'rgba(15, 23, 42, 0.85)',
            border: '1px solid rgba(255,255,255,0.12)',
            borderRadius: '10px',
            padding: '6px 10px',
            fontSize: '0.72rem',
            color: '#cbd5e1',
          }}
        >
          <span style={{ fontWeight: 700, color: '#fde047' }}>Điểm đến nổi bật:</span>
          {selectedCountry.cities.map((city) => (
            <span
              key={city}
              style={{
                background: 'rgba(56, 189, 248, 0.16)',
                color: '#e0f2fe',
                border: '1px solid rgba(56, 189, 248, 0.32)',
                borderRadius: '999px',
                padding: '2px 8px',
                fontWeight: 600,
              }}
            >
              {city}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}
