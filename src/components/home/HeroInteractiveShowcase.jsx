import React, { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { FaMapMarkerAlt, FaChevronLeft, FaChevronRight, FaBolt, FaEye, FaHotel } from 'react-icons/fa';
import FallbackImage from '../common/FallbackImage';
import Vietnam34ChoroplethMap from '../common/Vietnam34ChoroplethMap';
import InternationalGlobeMap, { INTL_COUNTRIES } from '../common/InternationalGlobeMap';
import { VIETNAM_34_PROVINCES } from '../../utils/vietnam34Provinces';

const QUICK_PIN_IDS = ['hanoi', 'laocai', 'quangninh', 'ninhbinh', 'hue', 'danang', 'khanhhoa', 'lamdong', 'hcm', 'cantho', 'angiang', 'camau'];

const ISLAND_SPOTS = [
  { id: 'hoangsa', name: 'Quần đảo Hoàng Sa', keyword: 'Hoàng Sa', region: 'Biển Đông' },
  { id: 'truongsa', name: 'Quần đảo Trường Sa', keyword: 'Trường Sa', region: 'Biển Đông' },
];

/**
 * Khối Bản đồ Tuyến Điểm Đến Tương Tác + Carousel Tour/Resort Nổi Bật (phong cách OTA)
 */
export default function HeroInteractiveShowcase({ tours = [], onQuickView }) {
  const [mapTab, setMapTab] = useState('domestic'); // 'domestic' | 'intl'
  const [selectedSpot, setSelectedSpot] = useState(VIETNAM_34_PROVINCES[0]);
  const [selectedCountry, setSelectedCountry] = useState(INTL_COUNTRIES[2]); // Nhật Bản mặc định khi mở Quả địa cầu
  const [slideIdx, setSlideIdx] = useState(0);

  const activeTarget = mapTab === 'intl' ? selectedCountry : selectedSpot;

  const featuredTours = useMemo(() => {
    if (!Array.isArray(tours) || tours.length === 0) return [];
    const kw = activeTarget.keyword.toLowerCase();
    const isIntl = mapTab === 'intl';
    const pool = isIntl
      ? tours.filter((t) => Number(t.categoryId || t.category?.id) === 8)
      : tours.filter((t) => Number(t.categoryId || t.category?.id) !== 8);

    const searchPool = pool.length > 0 ? pool : tours;
    const matched = searchPool.filter((t) =>
      `${t.name || t.tourName || ''} ${t.departureLocation || ''} ${t.description || ''}`.toLowerCase().includes(kw)
    );
    if (matched.length > 0) return matched.slice(0, 5);
    return searchPool.slice(0, 5);
  }, [tours, activeTarget, mapTab]);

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
        {/* Cột trái: Bản đồ Việt Nam 34 Tỉnh & Quả Địa Cầu Quốc Tế */}
        <div>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', flexWrap: 'wrap', gap: '8px' }}>
            <div>
              <div style={{ display: 'inline-flex', background: 'rgba(15, 23, 42, 0.55)', padding: '3px', borderRadius: '999px', border: '1px solid rgba(255,255,255,0.2)', marginBottom: '6px' }}>
                <button
                  type="button"
                  onClick={() => { setMapTab('domestic'); setSlideIdx(0); }}
                  style={{
                    border: 'none', borderRadius: '999px', padding: '5px 12px', fontSize: '0.75rem', fontWeight: 800, cursor: 'pointer',
                    background: mapTab === 'domestic' ? '#0194F3' : 'transparent',
                    color: '#ffffff',
                  }}
                >
                  🇻🇳 Việt Nam (34 Tỉnh)
                </button>
                <button
                  type="button"
                  onClick={() => { setMapTab('intl'); setSlideIdx(0); }}
                  style={{
                    border: 'none', borderRadius: '999px', padding: '5px 12px', fontSize: '0.75rem', fontWeight: 800, cursor: 'pointer',
                    background: mapTab === 'intl' ? '#ff5e1f' : 'transparent',
                    color: '#ffffff',
                  }}
                >
                  🌍 Quả Địa Cầu Quốc Tế
                </button>
              </div>
              <h3 style={{ margin: '2px 0', fontSize: '1.18rem', fontWeight: 800, color: '#ffffff', textShadow: '0 1px 2px rgba(15,23,42,0.4)' }}>
                {mapTab === 'intl' ? 'Khám phá Tour Quốc Tế trên Quả Địa Cầu 3D' : 'Bản đồ Du lịch Việt Nam 34 Tỉnh/Thành'}
              </h3>
            </div>
            <Link
              to={`/tours?keyword=${encodeURIComponent(activeTarget.keyword)}`}
              style={{ color: '#fde047', fontSize: '0.84rem', fontWeight: 700, textDecoration: 'none' }}
            >
              Xem tất cả {activeTarget.name} →
            </Link>
          </div>

          {mapTab === 'domestic' ? (
            <>
              <Vietnam34ChoroplethMap
                tours={tours}
                height="380px"
                selectedProvinceId={selectedSpot.id}
                onSelectProvince={(prov) => {
                  const matched = VIETNAM_34_PROVINCES.find((p) => p.id === prov.id) || prov;
                  setSelectedSpot(matched);
                  setSlideIdx(0);
                }}
              />

              {/* Chọn nhanh theo 34 Tỉnh/Thành + Nút nổi bật */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px', alignItems: 'center' }}>
                <select
                  aria-label="Chọn nhanh trong 34 tỉnh thành"
                  value={selectedSpot.id}
                  onChange={(e) => {
                    const found = VIETNAM_34_PROVINCES.find((p) => p.id === e.target.value);
                    if (found) {
                      setSelectedSpot(found);
                      setSlideIdx(0);
                    }
                  }}
                  style={{
                    borderRadius: '999px', padding: '5px 12px', fontSize: '0.75rem', fontWeight: 700,
                    border: '1px solid #fde047', background: '#0f172a', color: '#fde047', cursor: 'pointer'
                  }}
                >
                  {VIETNAM_34_PROVINCES.map((p, idx) => (
                    <option key={p.id} value={p.id}>
                      {idx + 1}. {p.name} ({p.region})
                    </option>
                  ))}
                </select>
                {VIETNAM_34_PROVINCES.filter((p) => QUICK_PIN_IDS.includes(p.id)).map((spot) => {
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
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {spot.name.replace('TP. ', '')}
                    </button>
                  );
                })}
                {ISLAND_SPOTS.map((spot) => {
                  const active = spot.id === selectedSpot.id;
                  return (
                    <button
                      key={spot.id}
                      type="button"
                      onClick={() => { setSelectedSpot(spot); setSlideIdx(0); }}
                      style={{
                        border: active ? '1px solid #fde047' : '1px solid rgba(125,211,252,0.45)',
                        background: active ? '#ff5e1f' : 'rgba(14,165,233,0.2)',
                        color: '#e0f2fe',
                        borderRadius: '999px',
                        padding: '4px 10px',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      🏝 {spot.keyword}
                    </button>
                  );
                })}
              </div>
            </>
          ) : (
            <>
              <InternationalGlobeMap
                selectedCountryId={selectedCountry.id}
                onSelectCountry={(country) => {
                  setSelectedCountry(country);
                  setSlideIdx(0);
                }}
                height="380px"
              />

              {/* Chọn nhanh các Quốc gia Quốc tế */}
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px' }}>
                {INTL_COUNTRIES.map((country) => {
                  const active = country.id === selectedCountry.id;
                  return (
                    <button
                      key={country.id}
                      type="button"
                      onClick={() => { setSelectedCountry(country); setSlideIdx(0); }}
                      style={{
                        border: active ? '1px solid #fde047' : '1px solid rgba(255,255,255,0.22)',
                        background: active ? '#ff5e1f' : 'rgba(255,255,255,0.1)',
                        color: '#fff',
                        borderRadius: '999px',
                        padding: '4px 10px',
                        fontSize: '0.72rem',
                        fontWeight: 700,
                        cursor: 'pointer',
                      }}
                    >
                      {country.name}
                    </button>
                  );
                })}
              </div>
            </>
          )}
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
