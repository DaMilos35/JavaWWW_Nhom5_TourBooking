import React, { useEffect, useRef, useState } from 'react';

export const INTL_COUNTRIES = [
  {
    id: 'thailan',
    name: 'Thái Lan',
    keyword: 'Thái Lan',
    lat: 13.75,
    lng: 100.5,
    cities: ['Bangkok', 'Pattaya', 'Đảo Coral', 'Chợ nổi 4 miền'],
    badge: 'Xứ sở Chùa Vàng · Bay thẳng',
  },
  {
    id: 'singapore',
    name: 'Singapore & Malaysia',
    keyword: 'Singapore',
    lat: 2.5,
    lng: 102.5,
    cities: ['Marina Bay Sands', 'Garden By The Bay', 'Kuala Lumpur', 'Genting'],
    badge: 'Đảo quốc Sư Tử · Liên tuyến 2 nước',
  },
  {
    id: 'nhatban',
    name: 'Nhật Bản',
    keyword: 'Nhật Bản',
    lat: 35.68,
    lng: 139.76,
    cities: ['Tokyo', 'Núi Phú Sĩ', 'Kyoto', 'Osaka'],
    badge: 'Cung đường Vàng · Hoa anh đào',
  },
  {
    id: 'hanquoc',
    name: 'Hàn Quốc',
    keyword: 'Hàn Quốc',
    lat: 37.56,
    lng: 126.97,
    cities: ['Seoul', 'Đảo Nami', 'Lotte World', 'Tháp Namsan'],
    badge: 'Xứ sở Kim Chi · K-Culture',
  },
  {
    id: 'trungquoc',
    name: 'Trung Quốc',
    keyword: 'Bắc Kinh',
    lat: 35.86,
    lng: 112.0,
    cities: ['Bắc Kinh', 'Vạn Lý Trường Thành', 'Thượng Hải', 'Trương Gia Giới'],
    badge: 'Di sản nghìn năm · Phượng Hoàng Cổ Trấn',
  },
  {
    id: 'dailoan',
    name: 'Đài Loan',
    keyword: 'Đài Loan',
    lat: 25.03,
    lng: 121.56,
    cities: ['Đài Bắc (Taipei 101)', 'Làng cổ Cửu Phần', 'Hồ Nhật Nguyệt'],
    badge: 'Đảo ngọc Formosa · Ẩm thực đêm',
  },
  {
    id: 'dubai',
    name: 'Dubai (UAE)',
    keyword: 'Dubai',
    lat: 25.2,
    lng: 55.27,
    cities: ['Burj Khalifa', 'Abu Dhabi', 'Sa mạc Safari', 'Emirates Palace'],
    badge: 'Xa hoa Trung Đông 5★',
  },
  {
    id: 'chauau',
    name: 'Châu Âu',
    keyword: 'Châu Âu',
    lat: 47.5,
    lng: 8.5,
    cities: ['Paris (Pháp)', 'Đỉnh Titlis (Thụy Sĩ)', 'Rome & Vatican (Ý)'],
    badge: 'Liên tuyến Tây Âu Schengen',
  },
  {
    id: 'hoaky',
    name: 'Hoa Kỳ',
    keyword: 'Hoa Kỳ',
    lat: 36.1,
    lng: -115.1,
    cities: ['Los Angeles', 'Las Vegas', 'San Francisco', 'Grand Canyon'],
    badge: 'Bờ Tây Nước Mỹ 7–8 ngày',
  },
  {
    id: 'uc',
    name: 'Châu Úc',
    keyword: 'Sydney',
    lat: -33.86,
    lng: 151.2,
    cities: ['Sydney Opera House', 'Melbourne', 'Blue Mountains'],
    badge: 'Xứ sở Chuột Túi',
  },
];

// Đường viền đơn giản hóa các châu lục (lat, lng) để vẽ trên quả địa cầu 3D
const CONTINENT_POLYGONS = [
  // Á - Âu
  [[70, 20], [68, 60], [72, 110], [65, 165], [50, 142], [35, 130], [22, 114], [10, 106], [1, 103], [15, 97], [22, 88], [8, 77], [23, 68], [26, 56], [13, 44], [30, 34], [36, 26], [38, 12], [36, -6], [43, -9], [50, 2], [58, 8], [70, 20]],
  // Châu Phi
  [[35, -6], [37, 10], [31, 32], [12, 44], [10, 51], [-10, 40], [-34, 20], [-22, 14], [4, 9], [5, -8], [15, -17], [35, -6]],
  // Châu Úc
  [[-12, 130], [-14, 142], [-25, 153], [-38, 148], [-35, 136], [-32, 115], [-20, 118], [-12, 130]],
  // Bắc Mỹ
  [[70, -162], [70, -90], [60, -64], [45, -66], [30, -81], [25, -80], [21, -87], [15, -84], [8, -79], [18, -104], [32, -117], [48, -124], [60, -148], [70, -162]],
  // Nam Mỹ
  [[11, -74], [10, -62], [-5, -35], [-23, -43], [-54, -68], [-42, -74], [-18, -71], [-2, -80], [11, -74]],
];

const DEG2RAD = Math.PI / 180;

function project3D(lat, lng, rotLng, rotLat, R, cx, cy) {
  const phi = lat * DEG2RAD;
  const lam = (lng - rotLng) * DEG2RAD;
  const tilt = rotLat * DEG2RAD;

  const x1 = Math.cos(phi) * Math.sin(lam);
  const y1 = Math.sin(phi);
  const z1 = Math.cos(phi) * Math.cos(lam);

  // Xoay theo trục X (pitch)
  const y2 = y1 * Math.cos(tilt) - z1 * Math.sin(tilt);
  const z2 = y1 * Math.sin(tilt) + z1 * Math.cos(tilt);

  return {
    x: cx + R * x1,
    y: cy - R * y2,
    z: z2,
    visible: z2 > -0.05,
  };
}

/**
 * Quả Địa Cầu 3D Tương Tác (Xoay tự do bằng chuột/chạm hoặc bấm chọn Quốc gia để xoay & nổi bật các thành phố)
 */
export default function InternationalGlobeMap({
  selectedCountryId,
  onSelectCountry,
  height = '380px',
}) {
  const canvasRef = useRef(null);
  const [rot, setRot] = useState({ lng: 108, lat: 20 });
  const targetRotRef = useRef(null);
  const draggingRef = useRef({ active: false, lastX: 0, lastY: 0 });
  const [autoSpin, setAutoSpin] = useState(true);

  const selectedCountry = INTL_COUNTRIES.find((c) => c.id === selectedCountryId) || INTL_COUNTRIES[0];

  // Khi chọn quốc gia, xoay mượt quả địa cầu tới quốc gia đó
  useEffect(() => {
    if (!selectedCountry) return;
    targetRotRef.current = { lng: selectedCountry.lng, lat: Math.max(-35, Math.min(45, selectedCountry.lat * 0.7)) };
  }, [selectedCountry]);

  // Animation loop xoay mượt + tự quay nhẹ
  useEffect(() => {
    let rafId;
    const tick = () => {
      setRot((prev) => {
        if (draggingRef.current.active) return prev;
        if (targetRotRef.current) {
          const dLng = targetRotRef.current.lng - prev.lng;
          const dLat = targetRotRef.current.lat - prev.lat;
          if (Math.abs(dLng) < 0.3 && Math.abs(dLat) < 0.3) {
            const snapped = { ...targetRotRef.current };
            targetRotRef.current = null;
            return snapped;
          }
          return {
            lng: prev.lng + dLng * 0.14,
            lat: prev.lat + dLat * 0.14,
          };
        }
        if (autoSpin) {
          return { ...prev, lng: ((prev.lng + 0.18 + 180) % 360) - 180 };
        }
        return prev;
      });
      rafId = requestAnimationFrame(tick);
    };
    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [autoSpin]);

  // Vẽ quả địa cầu 3D trên Canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const W = canvas.width;
    const H = canvas.height;
    const cx = W / 2;
    const cy = H / 2;
    const R = Math.min(W, H) * 0.41;

    ctx.clearRect(0, 0, W, H);

    // Ánh sáng khí quyển
    const atm = ctx.createRadialGradient(cx, cy, R * 0.85, cx, cy, R * 1.18);
    atm.addColorStop(0, 'rgba(56, 189, 248, 0.28)');
    atm.addColorStop(1, 'rgba(15, 23, 42, 0)');
    ctx.fillStyle = atm;
    ctx.beginPath();
    ctx.arc(cx, cy, R * 1.18, 0, Math.PI * 2);
    ctx.fill();

    // Mặt cầu đại dương
    const ocean = ctx.createRadialGradient(cx - R * 0.3, cy - R * 0.3, R * 0.1, cx, cy, R);
    ocean.addColorStop(0, '#0ea5e9');
    ocean.addColorStop(0.55, '#0369a1');
    ocean.addColorStop(1, '#082f49');
    ctx.fillStyle = ocean;
    ctx.beginPath();
    ctx.arc(cx, cy, R, 0, Math.PI * 2);
    ctx.fill();

    // Đường kinh tuyến / vĩ tuyến
    ctx.strokeStyle = 'rgba(186, 230, 253, 0.16)';
    ctx.lineWidth = 1;
    for (let lat = -60; lat <= 60; lat += 30) {
      ctx.beginPath();
      let started = false;
      for (let lng = -180; lng <= 180; lng += 8) {
        const pt = project3D(lat, lng, rot.lng, rot.lat, R, cx, cy);
        if (pt.z > 0) {
          if (!started) { ctx.moveTo(pt.x, pt.y); started = true; }
          else ctx.lineTo(pt.x, pt.y);
        } else {
          started = false;
        }
      }
      ctx.stroke();
    }
    for (let lng = -150; lng <= 180; lng += 30) {
      ctx.beginPath();
      let started = false;
      for (let lat = -85; lat <= 85; lat += 6) {
        const pt = project3D(lat, lng, rot.lng, rot.lat, R, cx, cy);
        if (pt.z > 0) {
          if (!started) { ctx.moveTo(pt.x, pt.y); started = true; }
          else ctx.lineTo(pt.x, pt.y);
        } else {
          started = false;
        }
      }
      ctx.stroke();
    }

    // Vẽ các châu lục
    CONTINENT_POLYGONS.forEach((poly) => {
      ctx.beginPath();
      let anyVisible = false;
      poly.forEach(([lat, lng], idx) => {
        const pt = project3D(lat, lng, rot.lng, rot.lat, R, cx, cy);
        if (pt.z > -0.1) anyVisible = true;
        // Clamp điểm mặt sau ra rìa đường tròn để không bị gãy nét
        const dx = pt.x - cx;
        const dy = pt.y - cy;
        const dist = Math.hypot(dx, dy);
        const fx = pt.z < 0 && dist > 0 ? cx + (dx / dist) * R : pt.x;
        const fy = pt.z < 0 && dist > 0 ? cy + (dy / dist) * R : pt.y;
        if (idx === 0) ctx.moveTo(fx, fy);
        else ctx.lineTo(fx, fy);
      });
      if (anyVisible) {
        ctx.closePath();
        ctx.fillStyle = 'rgba(56, 189, 248, 0.34)';
        ctx.fill();
        ctx.strokeStyle = 'rgba(186, 230, 253, 0.55)';
        ctx.lineWidth = 1;
        ctx.stroke();
      }
    });

    // Đường bay kết nối từ Việt Nam (10.8, 106.7) tới quốc gia đang chọn
    const vn = project3D(14.0, 107.0, rot.lng, rot.lat, R, cx, cy);
    const dst = project3D(selectedCountry.lat, selectedCountry.lng, rot.lng, rot.lat, R, cx, cy);
    if (vn.visible && dst.visible) {
      ctx.beginPath();
      ctx.setLineDash([5, 4]);
      ctx.strokeStyle = '#fde047';
      ctx.lineWidth = 2;
      ctx.moveTo(vn.x, vn.y);
      const midX = (vn.x + dst.x) / 2;
      const midY = Math.min(vn.y, dst.y) - 26;
      ctx.quadraticCurveTo(midX, midY, dst.x, dst.y);
      ctx.stroke();
      ctx.setLineDash([]);
    }

    // Điểm Việt Nam (Xuất phát)
    if (vn.visible) {
      ctx.fillStyle = '#22c55e';
      ctx.beginPath();
      ctx.arc(vn.x, vn.y, 4.5, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = '#fff';
      ctx.lineWidth = 1.5;
      ctx.stroke();
    }

    // Vẽ các quốc gia du lịch quốc tế
    INTL_COUNTRIES.forEach((c) => {
      const pt = project3D(c.lat, c.lng, rot.lng, rot.lat, R, cx, cy);
      if (!pt.visible) return;
      const isActive = c.id === selectedCountry.id;

      if (isActive) {
        ctx.fillStyle = 'rgba(255, 94, 31, 0.28)';
        ctx.beginPath();
        ctx.arc(pt.x, pt.y, 14, 0, Math.PI * 2);
        ctx.fill();
      }

      ctx.fillStyle = isActive ? '#ff5e1f' : '#38bdf8';
      ctx.beginPath();
      ctx.arc(pt.x, pt.y, isActive ? 7 : 4.8, 0, Math.PI * 2);
      ctx.fill();
      ctx.strokeStyle = isActive ? '#fde047' : '#ffffff';
      ctx.lineWidth = isActive ? 2.5 : 1.5;
      ctx.stroke();

      ctx.font = isActive ? 'bold 12px sans-serif' : '600 10.5px sans-serif';
      ctx.fillStyle = isActive ? '#fde047' : '#ffffff';
      ctx.textAlign = 'center';
      ctx.fillText(c.name, pt.x, pt.y - (isActive ? 11 : 8));
    });
  }, [rot, selectedCountry]);

  const handleCanvasClick = (e) => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const rect = canvas.getBoundingClientRect();
    const scaleX = canvas.width / rect.width;
    const scaleY = canvas.height / rect.height;
    const mx = (e.clientX - rect.left) * scaleX;
    const my = (e.clientY - rect.top) * scaleY;
    const cx = canvas.width / 2;
    const cy = canvas.height / 2;
    const R = Math.min(canvas.width, canvas.height) * 0.41;

    let best = null;
    let bestDist = 26;
    INTL_COUNTRIES.forEach((c) => {
      const pt = project3D(c.lat, c.lng, rot.lng, rot.lat, R, cx, cy);
      if (!pt.visible) return;
      const d = Math.hypot(pt.x - mx, pt.y - my);
      if (d < bestDist) {
        bestDist = d;
        best = c;
      }
    });
    if (best) {
      setAutoSpin(false);
      onSelectCountry?.(best);
    }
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
        display: 'flex',
        flexDirection: 'column',
        justifyContent: 'space-between',
      }}
    >
      <div style={{ position: 'absolute', top: '10px', left: '12px', zIndex: 5, fontSize: '0.73rem', color: '#bae6fd', fontWeight: 700 }}>
        🌍 Kéo xoay quả địa cầu hoặc bấm chọn quốc gia
      </div>

      <button
        type="button"
        onClick={() => setAutoSpin((s) => !s)}
        style={{
          position: 'absolute', top: '10px', right: '12px', zIndex: 5,
          background: 'rgba(15, 23, 42, 0.85)', color: '#fde047',
          border: '1px solid rgba(253, 224, 71, 0.4)', borderRadius: '999px',
          padding: '4px 10px', fontSize: '0.7rem', fontWeight: 700, cursor: 'pointer'
        }}
      >
        {autoSpin ? '⏸ Tạm dừng xoay' : '▶ Tự xoay 3D'}
      </button>

      <canvas
        ref={canvasRef}
        width={520}
        height={320}
        onMouseDown={(e) => {
          setAutoSpin(false);
          targetRotRef.current = null;
          draggingRef.current = { active: true, lastX: e.clientX, lastY: e.clientY };
        }}
        onMouseMove={(e) => {
          if (!draggingRef.current.active) return;
          const dx = e.clientX - draggingRef.current.lastX;
          const dy = e.clientY - draggingRef.current.lastY;
          draggingRef.current.lastX = e.clientX;
          draggingRef.current.lastY = e.clientY;
          setRot((prev) => ({
            lng: ((prev.lng - dx * 0.45 + 180) % 360) - 180,
            lat: Math.max(-55, Math.min(55, prev.lat + dy * 0.35)),
          }));
        }}
        onMouseUp={() => { draggingRef.current.active = false; }}
        onMouseLeave={() => { draggingRef.current.active = false; }}
        onClick={handleCanvasClick}
        style={{ width: '100%', height: '275px', cursor: 'grab', display: 'block', marginTop: '14px' }}
      />

      {/* Khối hiển thị các Thành phố & Điểm đến nổi bật của quốc gia đang chọn */}
      <div style={{
        background: 'rgba(15, 23, 42, 0.9)',
        borderTop: '1px solid rgba(56, 189, 248, 0.25)',
        padding: '10px 14px',
        display: 'flex',
        flexDirection: 'column',
        gap: '6px',
      }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '6px' }}>
          <span style={{ fontSize: '0.84rem', fontWeight: 800, color: '#ffffff' }}>
            ✨ {selectedCountry.name} <span style={{ color: '#38bdf8', fontWeight: 600, fontSize: '0.75rem' }}>· {selectedCountry.badge}</span>
          </span>
        </div>
        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px' }}>
          {selectedCountry.cities.map((city) => (
            <span
              key={city}
              style={{
                background: 'rgba(255, 94, 31, 0.18)',
                color: '#fed7aa',
                border: '1px solid rgba(255, 94, 31, 0.45)',
                borderRadius: '999px',
                padding: '2px 9px',
                fontSize: '0.72rem',
                fontWeight: 700,
              }}
            >
              📍 {city}
            </span>
          ))}
        </div>
      </div>
    </div>
  );
}
