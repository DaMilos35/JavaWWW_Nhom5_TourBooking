import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaMapMarkerAlt, FaChevronLeft, FaChevronRight, FaBolt, FaEye, FaHotel } from 'react-icons/fa';
import FallbackImage from '../common/FallbackImage';

const HOTSPOTS = [
  { id: 'hanoi', label: 'Hà Nội & Miền Bắc', keyword: 'Hà Nội', x: 52, y: 18, badge: 'Sa Pa · Hạ Long' },
  { id: 'danang', label: 'Đà Nẵng & Hội An', keyword: 'Đà Nẵng', x: 64, y: 45, badge: 'Bà Nà · Phố Cổ' },
  { id: 'dalat', label: 'Đà Lạt & Tây Nguyên', keyword: 'Đà Lạt', x: 58, y: 67, badge: 'Săn mây · Resort' },
  { id: 'hcm', label: 'TP. Hồ Chí Minh', keyword: 'Hồ Chí Minh', x: 48, y: 78, badge: 'Trụ sở chính' },
  { id: 'phuquoc', label: 'Đảo Ngọc Phú Quốc', keyword: 'Phú Quốc', x: 30, y: 85, badge: 'Resort 5★ · Biển' },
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
              background: 'rgba(15, 23, 42, 0.42)',
              border: '1px solid rgba(255,255,255,0.18)',
              borderRadius: '14px',
              height: '250px',
              overflow: 'hidden',
            }}
          >
            {/* Đường nối tuyến bay/xe du lịch */}
            <svg viewBox="0 0 100 100" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', opacity: 0.45 }}>
              <path d="M52,18 Q62,32 64,45 T58,67 T48,78 T30,85" fill="none" stroke="#38bdf8" strokeWidth="0.9" strokeDasharray="2.5 2" />
            </svg>

            {HOTSPOTS.map((spot) => {
              const active = spot.id === selectedSpot.id;
              return (
                <button
                  key={spot.id}
                  type="button"
                  onClick={() => {
                    setSelectedSpot(spot);
                    setSlideIdx(0);
                  }}
                  style={{
                    position: 'absolute',
                    left: `${spot.x}%`,
                    top: `${spot.y}%`,
                    transform: 'translate(-50%, -50%)',
                    background: active ? '#ff5e1f' : 'rgba(1, 148, 243, 0.92)',
                    color: '#fff',
                    border: active ? '2px solid #fde047' : '1.5px solid #fff',
                    borderRadius: '999px',
                    padding: '4px 10px',
                    fontSize: '0.74rem',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    boxShadow: active ? '0 0 16px rgba(255, 94, 31, 0.8)' : '0 2px 8px rgba(0,0,0,0.3)',
                    zIndex: active ? 4 : 2,
                    whiteSpace: 'nowrap',
                  }}
                >
                  <FaMapMarkerAlt /> {spot.label}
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
