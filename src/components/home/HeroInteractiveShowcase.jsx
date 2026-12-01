import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaMapMarkerAlt, FaChevronLeft, FaChevronRight, FaBolt, FaEye, FaHotel } from 'react-icons/fa';
import FallbackImage from '../common/FallbackImage';

const HOTSPOTS = [
  { id: 'hanoi', label: 'Hà Nội & Miền Bắc', keyword: 'Hà Nội', x: 46, y: 20, badge: 'Sa Pa · Hạ Long' },
  { id: 'danang', label: 'Đà Nẵng & Hội An', keyword: 'Đà Nẵng', x: 63, y: 46, badge: 'Bà Nà · Phố Cổ' },
  { id: 'dalat', label: 'Đà Lạt & Tây Nguyên', keyword: 'Đà Lạt', x: 61, y: 69, badge: 'Săn mây · Resort' },
  { id: 'hcm', label: 'TP. Hồ Chí Minh', keyword: 'Hồ Chí Minh', x: 48, y: 79, badge: 'Trụ sở chính' },
  { id: 'phuquoc', label: 'Đảo Ngọc Phú Quốc', keyword: 'Phú Quốc', x: 28, y: 86, badge: 'Resort 5★ · Biển' },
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
              background: 'radial-gradient(circle at 55% 45%, rgba(14, 165, 233, 0.22), rgba(15, 23, 42, 0.58))',
              border: '1px solid rgba(255,255,255,0.22)',
              borderRadius: '14px',
              height: '280px',
              overflow: 'hidden',
            }}
          >
            {/* Bản đồ Việt Nam hình chữ S + Hoàng Sa & Trường Sa + Tuyến du lịch */}
            <svg viewBox="0 0 100 100" preserveAspectRatio="xMidYMid meet" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%' }}>
              <defs>
                <linearGradient id="vnSMapFill" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.45" />
                  <stop offset="50%" stopColor="#0ea5e9" stopOpacity="0.38" />
                  <stop offset="100%" stopColor="#0284c7" stopOpacity="0.48" />
                </linearGradient>
              </defs>
              {/* Đường bờ biển hình chữ S Việt Nam */}
              <path
                d="M42,8 L50,8 L57,14 L54,21 L50,24 L48,30 L55,37 L63,44 L66,53 L68,64 L63,74 L54,80 L47,84 L41,92 L37,89 L40,81 L44,75 L46,66 L54,56 L51,45 L44,34 L38,24 L35,15 Z"
                fill="url(#vnSMapFill)"
                stroke="#7dd3fc"
                strokeWidth="1.2"
                strokeLinejoin="round"
              />
              {/* Đảo Phú Quốc */}
              <ellipse cx="29" cy="86" rx="2.4" ry="3.2" fill="#38bdf8" fillOpacity="0.65" stroke="#bae6fd" strokeWidth="0.7" />
              {/* Quần đảo Hoàng Sa & Trường Sa (Việt Nam) */}
              <circle cx="82" cy="44" r="1.3" fill="#fde047" />
              <circle cx="84.5" cy="45.5" r="0.9" fill="#fde047" />
              <text x="82" y="49.5" textAnchor="middle" fill="#bae6fd" fontSize="3.2" fontWeight="700">Hoàng Sa</text>
              <circle cx="84" cy="76" r="1.3" fill="#fde047" />
              <circle cx="86.5" cy="78" r="0.9" fill="#fde047" />
              <text x="84" y="82.5" textAnchor="middle" fill="#bae6fd" fontSize="3.2" fontWeight="700">Trường Sa</text>
              {/* Tuyến kết nối du lịch */}
              <path d="M46,20 Q60,33 63,46 T61,69 T48,79 T28,86" fill="none" stroke="#fde047" strokeWidth="0.9" strokeDasharray="2.5 2" opacity="0.85" />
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
