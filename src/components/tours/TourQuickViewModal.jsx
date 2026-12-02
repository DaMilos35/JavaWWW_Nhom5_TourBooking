import React, { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { FaTimes, FaMapMarkerAlt, FaShieldAlt, FaUsers, FaCalendarAlt, FaHotel, FaCheckCircle } from 'react-icons/fa';
import FallbackImage from '../common/FallbackImage';
import { isInternationalTour } from '../../utils/travelBusinessRules';
import { formatTourCode, formatPartnerLicense } from '../../utils/contractDispatch';
import { useAuth } from '../../context/AuthContext';

/**
 * Modal Xem Nhanh Tour/Khách sạn kèm Bộ Tính Giá Bậc Thang (1-9, 10-19 -5%, >=20 -10%) & Cọc 30%/50%
 */
export default function TourQuickViewModal({ tour, onClose }) {
  const [guests, setGuests] = useState(2);
  const { user } = useAuth();
  const showInternalIds = Boolean(
    user && (
      String(user.role || '').toUpperCase().includes('ADMIN') ||
      String(user.role || '').toUpperCase().includes('PROVIDER') ||
      user.accountType === 'ENTERPRISE' ||
      user.username === 'fpt_corp'
    )
  );

  useEffect(() => {
    if (!tour) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose?.();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [tour, onClose]);

  if (!tour) return null;

  const basePrice = Number(tour.price || 0);
  const discountPct = guests >= 20 ? 10 : guests >= 10 ? 5 : 0;
  const subtotal = basePrice * guests;
  const totalAfterDiscount = Math.round(subtotal * (100 - discountPct) / 100);
  const isIntl = isInternationalTour(tour);
  const depositPct = isIntl ? 50 : 30;
  const depositNow = Math.round(totalAfterDiscount * depositPct / 100);
  const formatPrice = (v) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(v);

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Xem nhanh tour và tính cọc"
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.6)',
        display: 'flex', alignItems: 'center', justifyContent: 'center',
        zIndex: 1300, padding: '16px'
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: '#fff', borderRadius: '18px', maxWidth: '880px', width: '100%',
          maxHeight: '90vh', overflowY: 'auto', padding: '24px',
          boxShadow: '0 24px 50px rgba(15, 23, 42, 0.25)', position: 'relative'
        }}
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Đóng"
          style={{
            position: 'absolute', top: '14px', right: '14px',
            background: '#f1f5f9', border: 'none', borderRadius: '999px',
            width: '34px', height: '34px', cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#334155'
          }}
        >
          <FaTimes />
        </button>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '22px' }}>
          {/* Cột trái: Ảnh + Bảo chứng */}
          <div>
            <div style={{ borderRadius: '14px', overflow: 'hidden', height: '240px', border: '1px solid #e2e8f0' }}>
              <FallbackImage
                src={tour.imageUrl}
                alt={tour.name}
                style={{ width: '100%', height: '100%', objectFit: 'cover' }}
              />
            </div>
            <div style={{
              marginTop: '12px', background: '#eff6ff', border: '1px solid #bfdbfe',
              borderRadius: '12px', padding: '12px 14px', fontSize: '0.84rem', color: '#1e3a8a'
            }}>
              <div style={{ fontWeight: 700, display: 'flex', alignItems: 'center', gap: '6px', marginBottom: '4px' }}>
                <FaShieldAlt style={{ color: '#0194F3' }} /> Bảo chứng Đặt cọc & Bảo hiểm Du lịch
              </div>
              <span>
                {isIntl
                  ? 'Hành trình Quốc tế: Đặt cọc 50% giữ chỗ · Bảo hiểm Chubb tối đa 1 Tỷ VNĐ.'
                  : 'Hành trình Nội địa: Đặt cọc 30% giữ chỗ · Bảo hiểm Bảo Việt tối đa 100 Triệu VNĐ.'}
              </span>
            </div>
          </div>

          {/* Cột phải: Thông tin + 3 bậc giá + Bộ tính nhanh */}
          <div>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '8px' }}>
              {showInternalIds && (
                <span style={{ background: '#f1f5f9', color: '#0f172a', fontSize: '0.75rem', fontWeight: 800, padding: '3px 9px', borderRadius: '999px', fontFamily: 'monospace', border: '1px solid #cbd5e1' }}>
                  {formatTourCode(tour)}
                </span>
              )}
              <span style={{ background: '#e0f2fe', color: '#0369a1', fontSize: '0.75rem', fontWeight: 700, padding: '3px 9px', borderRadius: '999px' }}>
                <FaMapMarkerAlt /> {tour.departureLocation || 'TP. Hồ Chí Minh'}
              </span>
              <span style={{ background: '#fef3c7', color: '#b45309', fontSize: '0.75rem', fontWeight: 700, padding: '3px 9px', borderRadius: '999px' }}>
                <FaHotel /> Khách sạn 4★–5★
              </span>
              <span style={{ background: '#dcfce7', color: '#15803d', fontSize: '0.75rem', fontWeight: 700, padding: '3px 9px', borderRadius: '999px' }}>
                Còn {tour.availableSeats ?? 12} chỗ
              </span>
            </div>

            <h3 style={{ margin: '0 0 10px', fontSize: '1.22rem', fontWeight: 800, color: '#0f172a', lineHeight: 1.35 }}>
              {tour.name}
            </h3>

            <div style={{ fontSize: '0.84rem', color: '#475569', marginBottom: '12px', display: 'flex', gap: '14px', flexWrap: 'wrap' }}>
              <span><FaCalendarAlt /> Thời lượng: <b>{tour.duration || 3} ngày</b></span>
              <span><FaUsers /> Khởi hành: <b>{tour.startDate || 'Linh hoạt'}</b></span>
              {showInternalIds && (
                <span>Giấy phép ĐT: <b style={{ fontFamily: 'monospace', color: '#0369a1' }}>{formatPartnerLicense(tour.providerName || tour.provider?.fullName)}</b></span>
              )}
            </div>

            {/* 3 thẻ bậc giá */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '8px', marginBottom: '14px' }}>
              {[
                { label: 'Cá nhân', sub: '1–9 khách', pct: 0, active: discountPct === 0 },
                { label: 'Đoàn B2B', sub: '10–19 khách', pct: 5, active: discountPct === 5 },
                { label: 'Đoàn lớn', sub: '≥ 20 khách', pct: 10, active: discountPct === 10 },
              ].map((tier) => (
                <div
                  key={tier.label}
                  style={{
                    padding: '8px 10px', borderRadius: '10px', textAlign: 'center',
                    border: tier.active ? '2px solid #0194F3' : '1px solid #e2e8f0',
                    background: tier.active ? '#f0f9ff' : '#f8fafc',
                  }}
                >
                  <div style={{ fontSize: '0.76rem', fontWeight: 700, color: tier.active ? '#0369a1' : '#334155' }}>
                    {tier.label} {tier.pct > 0 && `(-${tier.pct}%)`}
                  </div>
                  <div style={{ fontSize: '0.72rem', color: '#64748b' }}>{tier.sub}</div>
                  <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#ff5e1f', marginTop: '2px' }}>
                    {formatPrice(Math.round(basePrice * (100 - tier.pct) / 100))}
                  </div>
                </div>
              ))}
            </div>

            {/* Chọn nhanh số khách */}
            <div style={{ marginBottom: '12px' }}>
              <div style={{ fontSize: '0.8rem', fontWeight: 600, color: '#334155', marginBottom: '6px' }}>
                Chọn nhanh số lượng khách:
              </div>
              <div style={{ display: 'flex', gap: '6px', flexWrap: 'wrap', alignItems: 'center' }}>
                {[1, 2, 5, 10, 20].map((num) => (
                  <button
                    key={num}
                    type="button"
                    onClick={() => setGuests(num)}
                    style={{
                      padding: '5px 11px', borderRadius: '8px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 700,
                      border: guests === num ? '1.5px solid #0194F3' : '1px solid #cbd5e1',
                      background: guests === num ? '#0194F3' : '#fff',
                      color: guests === num ? '#fff' : '#334155'
                    }}
                  >
                    {num} khách
                  </button>
                ))}
                <input
                  type="number"
                  min={1}
                  max={Math.max(1, tour.availableSeats || 40)}
                  value={guests}
                  onChange={(e) => setGuests(Math.max(1, Number(e.target.value) || 1))}
                  style={{ width: '68px', padding: '5px 8px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.84rem', fontWeight: 700 }}
                />
              </div>
            </div>

            {/* Tóm tắt tính tiền & tiền cọc */}
            <div style={{ background: '#f8fafc', borderRadius: '12px', padding: '12px 14px', border: '1px solid #e2e8f0', marginBottom: '14px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.86rem', marginBottom: '4px' }}>
                <span>Tổng tiền tạm tính ({guests} khách):</span>
                <strong style={{ color: '#0f172a' }}>{formatPrice(totalAfterDiscount)}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.9rem', color: '#0194F3' }}>
                <span>Đặt cọc giữ chỗ ngay ({depositPct}%):</span>
                <strong>{formatPrice(depositNow)}</strong>
              </div>
            </div>

            <div style={{ display: 'flex', gap: '10px' }}>
              <Link
                to={`/tours/${tour.id}`}
                onClick={onClose}
                style={{
                  flex: 1, textAlign: 'center', padding: '11px 16px', borderRadius: '10px',
                  background: '#ff5e1f', color: '#fff', fontWeight: 700, textDecoration: 'none',
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px'
                }}
              >
                <FaCheckCircle /> Xem chi tiết & Đặt chỗ
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
