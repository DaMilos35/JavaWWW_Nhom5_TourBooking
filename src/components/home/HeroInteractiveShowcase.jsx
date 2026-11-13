import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaMapMarkerAlt, FaChevronLeft, FaChevronRight, FaBolt, FaEye, FaHotel } from 'react-icons/fa';
import FallbackImage from '../common/FallbackImage';

const HOTSPOTS = [
  { id: 'sapa', label: 'Sa Pa / Lào Cai', keyword: 'Sa Pa', x: 24, y: 10, badge: 'Fansipan · Mây' },
  { id: 'hanoi', label: 'Hà Nội', keyword: 'Hà Nội', x: 34, y: 17, badge: 'Thủ đô · Phố Cổ' },
  { id: 'halong', label: 'Hạ Long / Quảng Ninh', keyword: 'Hạ Long', x: 44, y: 18, badge: 'Du thuyền 5★' },
  { id: 'quangbinh', label: 'Quảng Bình', keyword: 'Quảng Bình', x: 38, y: 39, badge: 'Hang Én · Phong Nha' },
  { id: 'hue', label: 'Huế', keyword: 'Huế', x: 46, y: 45, badge: 'Cố đô Di sản' },
  { id: 'danang', label: 'Đà Nẵng / Hội An', keyword: 'Đà Nẵng', x: 52, y: 50, badge: 'Bà Nà · Phố Cổ' },
  { id: 'quynhon', label: 'Quy Nhơn', keyword: 'Quy Nhơn', x: 60, y: 63, badge: 'Kỳ Co · Eo Gió' },
  { id: 'nhatrang', label: 'Nha Trang', keyword: 'Nha Trang', x: 61, y: 71, badge: 'Vịnh Biển Đẹp' },
  { id: 'dalat', label: 'Đà Lạt / Tây Nguyên', keyword: 'Đà Lạt', x: 51, y: 73, badge: 'Ngàn hoa · Săn mây' },
  { id: 'hcm', label: 'TP. Hồ Chí Minh', keyword: 'Hồ Chí Minh', x: 43, y: 80, badge: 'Trung tâm miền Nam' },
  { id: 'cantho', label: 'Cần Thơ / Miền Tây', keyword: 'Cần Thơ', x: 34, y: 85, badge: 'Chợ nổi · Miệt vườn' },
  { id: 'phuquoc', label: 'Phú Quốc', keyword: 'Phú Quốc', x: 18, y: 82, badge: 'Đảo Ngọc 5★' },
];

/**
 * Khối Bản đồ Tuyến Điểm Đến Tương Tác + Carousel Tour/Resort Nổi Bật (phong cách OTA)
 */
export default function HeroInteractiveShowcase({ tours = [], onQuickView }) {
  const [selectedSpot, setSelectedSpot] = useState(HOTSPOTS[0]);
  const [slideIdx, setSlideIdx] = useState(0);

  const featuredTours = useMemo(() => {
    if (!Array.isArray(tours) || tours.length === 0) return [];
    const matched = tours.filter((t) =>
      `${t.name || ''} ${t.departureLocation || ''}`.toLowerCase().includes(selectedSpot.keyword.toLowerCase())
    );
    return (matched.length > 0 ? matched : tours).slice(0, 5);
  }, [tours, selectedSpot]);

  const currentTour = featuredTours[slideIdx % Math.max(1, featuredTours.length)] || null;
  const formatPrice = (v) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(v || 0));

  if (!tours || tours.length === 0) return null;

  return (
    <section className="container" style={{ marginTop: '24px', marginBottom: '28px' }}>
      <div
        style={{
          background: 'linear-gradient(135deg, #0f172a 0%, #1e3a8a 58%, #0369a1 100%)',
          borderRadius: '20px',
          padding: '24px',
          color: '#ffffff',
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(300px, 1fr))',
          gap: '22px',
          alignItems: 'center',
          boxShadow: '0 14px 34px rgba(15, 23, 42, 0.14)',
        }}
      >
        {/* Cột trái: Bản đồ Tuyến Điểm Đến Việt Nam tương tác */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
            <div>
              <span style={{ background: 'rgba(255,255,255,0.16)', padding: '4px 10px', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 700 }}>
                🗺️ BẢN ĐỒ ĐIỂM ĐẾN NỔI BẬT
              </span>
              <h3 style={{ margin: '8px 0 2px', fontSize: '1.2rem', fontWeight: 800, color: '#ffffff', textShadow: '0 1px 2px rgba(15,23,42,0.4)' }}>
                Chọn điểm đến trên bản đồ du lịch
              </h3>
            </div>
            <Link
              to={`/tours?keyword=${encodeURIComponent(selectedSpot.keyword)}`}
              style={{ color: '#fde047', fontSize: '0.84rem', fontWeight: 700, textDecoration: 'none' }}
            >
              Xem tất cả {selectedSpot.label} →
            </Link>
          </div>

          <div
            style={{
              position: 'relative',
              background: '#f8fafc',
              border: '2px solid rgba(255,255,255,0.28)',
              borderRadius: '14px',
              height: '330px',
              overflow: 'hidden',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '8px',
            }}
          >
            <div style={{ position: 'relative', height: '100%', aspectRatio: '485 / 780', maxWidth: '100%' }}>
              <img
                src="/vietnam-map.png"
                alt="Bản đồ Việt Nam hình chữ S"
                style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block', filter: 'drop-shadow(0 4px 10px rgba(15,23,42,0.18))' }}
              />
              {HOTSPOTS.map((spot) => {
                const active = spot.id === selectedSpot.id;
                return (
                  <button
                    key={spot.id}
                    type="button"
                    title={`${spot.label} — ${spot.badge}`}
                    onClick={() => {
                      setSelectedSpot(spot);
                      setSlideIdx(0);
                    }}
                    style={{
                      position: 'absolute',
                      left: `${spot.x}%`,
                      top: `${spot.y}%`,
                      transform: 'translate(-50%, -50%)',
                      width: active ? '18px' : '12px',
                      height: active ? '18px' : '12px',
                      borderRadius: '50%',
                      background: active ? '#ff5e1f' : '#0194F3',
                      border: active ? '3px solid #fde047' : '2px solid #ffffff',
                      cursor: 'pointer',
                      padding: 0,
                      boxShadow: active ? '0 0 14px rgba(255, 94, 31, 0.9)' : '0 2px 6px rgba(15,23,42,0.45)',
                      zIndex: active ? 5 : 2,
                    }}
                  />
                );
              })}
            </div>
            <div style={{ position: 'absolute', right: '10px', bottom: '10px', background: 'rgba(15,23,42,0.85)', color: '#fff', padding: '5px 10px', borderRadius: '8px', fontSize: '0.74rem', fontWeight: 700 }}>
              📍 {selectedSpot.label} · {selectedSpot.badge}
            </div>
          </div>

          {/* Thanh chọn nhanh toàn bộ tỉnh thành */}
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px' }}>
            {HOTSPOTS.map((spot) => {
              const active = spot.id === selectedSpot.id;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => { setSelectedSpot(spot); setSlideIdx(0); }}
                  style={{
                    border: active ? '1px solid #fde047' : '1px solid rgba(255,255,255,0.22)',
                    background: active ? '#ff5e1f' : 'rgba(255,255,255,0.1)',
                    color: '#fff',
                    borderRadius: '999px',
                    padding: '4px 10px',
                    fontSize: '0.73rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                  }}
                >
                  {spot.label.split('/')[0].trim()}
                </button>
              );
            })}
          </div>
        </div>

        {/* Cột phải: Thẻ Carousel Tour / Resort nổi bật */}
        {currentTour && (
          <div
            style={{
              background: '#ffffff',
              color: '#0f172a',
              borderRadius: '16px',
              padding: '16px',
              boxShadow: '0 10px 26px rgba(15, 23, 42, 0.2)',
            }}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
              <span style={{ background: '#fff7ed', color: '#ea580c', fontWeight: 800, fontSize: '0.75rem', padding: '4px 10px', borderRadius: '999px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                <FaBolt /> TOUR / RESORT ĐANG MỞ BÁN
              </span>
              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                <button
                  type="button"
                  onClick={() => setSlideIdx((p) => (p - 1 + featuredTours.length) % featuredTours.length)}
                  aria-label="Trước"
                  style={{ width: '28px', height: '28px', borderRadius: '999px', border: '1px solid #cbd5e1', background: '#f8fafc', cursor: 'pointer' }}
                >
                  <FaChevronLeft size={11} />
                </button>
                <span style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569' }}>
                  {(slideIdx % featuredTours.length) + 1}/{featuredTours.length}
                </span>
                <button
                  type="button"
                  onClick={() => setSlideIdx((p) => (p + 1) % featuredTours.length)}
                  aria-label="Tiếp"
                  style={{ width: '28px', height: '28px', borderRadius: '999px', border: '1px solid #cbd5e1', background: '#f8fafc', cursor: 'pointer' }}
                >
                  <FaChevronRight size={11} />
                </button>
              </div>
            </div>

            <div style={{ position: 'relative', borderRadius: '12px', overflow: 'hidden', height: '148px', marginBottom: '12px' }}>
              <FallbackImage
                src={currentTour.imageUrl}
                alt={currentTour.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
              <span style={{
                position: 'absolute', bottom: '8px', left: '8px',
                background: 'rgba(15, 23, 42, 0.78)', color: '#fff',
                fontSize: '0.74rem', fontWeight: 700, padding: '3px 8px', borderRadius: '6px'
              }}>
                <FaHotel /> {currentTour.duration || 3} ngày · {currentTour.departureLocation || 'TP.HCM'}
              </span>
            </div>

            <h4 style={{ margin: '0 0 8px', fontSize: '1rem', fontWeight: 800, color: '#0f172a', lineHeight: 1.35 }}>
              {currentTour.name}
            </h4>

            {/* Thanh tiến độ số chỗ còn lại */}
            <div style={{ marginBottom: '12px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.76rem', color: '#475569', marginBottom: '4px' }}>
                <span>Số chỗ còn nhận</span>
                <strong style={{ color: '#0194F3' }}>{currentTour.availableSeats ?? 12} chỗ trống</strong>
              </div>
              <div style={{ height: '6px', background: '#e2e8f0', borderRadius: '999px', overflow: 'hidden' }}>
                <div style={{ width: `${Math.min(100, Math.max(18, ((currentTour.availableSeats || 12) / 30) * 100))}%`, height: '100%', background: '#0194F3' }} />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
              <div>
                <div style={{ fontSize: '0.72rem', color: '#64748b' }}>Giá từ</div>
                <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#ff5e1f' }}>{formatPrice(currentTour.price)}</div>
              </div>
              <div style={{ display: 'flex', gap: '8px' }}>
                <button
                  type="button"
                  onClick={() => onQuickView?.(currentTour)}
                  style={{
                    padding: '8px 12px', borderRadius: '8px', border: '1px solid #0194F3',
                    background: '#f0f9ff', color: '#0194F3', fontWeight: 700, fontSize: '0.82rem',
                    cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '5px'
                  }}
                >
                  <FaEye /> Xem nhanh & Tính cọc
                </button>
                <Link
                  to={`/tours/${currentTour.id}`}
                  style={{
                    padding: '8px 14px', borderRadius: '8px', background: '#ff5e1f',
                    color: '#fff', fontWeight: 700, fontSize: '0.82rem', textDecoration: 'none'
                  }}
                >
                  Đặt ngay
                </Link>
              </div>
            </div>
          </div>
        )}
      </div>
    </section>
  );
}
