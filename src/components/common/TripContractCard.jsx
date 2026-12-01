import React from 'react';
import { FaBus, FaHotel, FaUserTie, FaUsers, FaShieldAlt, FaCopy, FaMapMarkerAlt } from 'react-icons/fa';
import { toast } from 'react-toastify';
import FallbackImage from './FallbackImage';
import { formatContractId, getDispatchInfo, getOrderGuestCount } from '../../utils/contractDispatch';

const DEFAULT_HOTEL_IMG = 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=600&q=80';

/**
 * Thẻ tổng hợp trực quan 1 khối (Hợp đồng HD-DDMMYYYY-XXX, Ảnh Khách sạn/Tour, Chuyến xe, Số khách, HDV, Bảo hiểm)
 */
export default function TripContractCard({ order, dispatchOverride = null }) {
  if (!order) return null;
  const contractId = formatContractId(order);
  const guestCount = getOrderGuestCount(order);
  const dispatch = dispatchOverride || getDispatchInfo(order);
  const details = order.details || order.orderDetails || [];
  const firstDetail = details[0] || {};
  const firstTour = firstDetail.tour || {};
  const tourName = firstTour.name || firstTour.tourName || 'Hành trình Du Lịch Việt';
  const imageSrc = firstTour.imageUrl || DEFAULT_HOTEL_IMG;
  const isIntl = Boolean(order.notes && order.notes.includes('Quốc Tế')) ||
    /nhật|hàn|thái|singapore|châu âu|mỹ|úc|pháp|đài loan/i.test(tourName);
  const isPlusIns = Boolean(order.notes && order.notes.includes('Toàn Diện Plus'));
  const policyNo = `${isIntl ? 'CHUBB' : 'BV'}-TB-${order.id || '01'}-${isPlusIns ? 'PLUS' : 'STD'}`;

  const copyContract = () => {
    navigator.clipboard?.writeText(contractId);
    toast.success(`Đã sao chép mã hợp đồng ${contractId}`);
  };

  return (
    <div
      style={{
        background: '#ffffff',
        border: '1.5px solid #cbd5e1',
        borderRadius: '14px',
        overflow: 'hidden',
        boxShadow: '0 4px 14px rgba(15, 23, 42, 0.06)',
        marginBottom: '16px',
      }}
    >
      {/* Header Hợp Đồng */}
      <div
        style={{
          background: 'linear-gradient(135deg, #0f172a, #1e3a8a)',
          color: '#ffffff',
          padding: '12px 16px',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between',
          flexWrap: 'wrap',
          gap: '10px',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          <span style={{ fontSize: '0.78rem', opacity: 0.85, textTransform: 'uppercase', letterSpacing: '0.5px' }}>
            Mã Hợp Đồng:
          </span>
          <strong style={{ fontSize: '1rem', letterSpacing: '0.5px', color: '#fde047' }}>{contractId}</strong>
          <button
            type="button"
            onClick={copyContract}
            style={{
              background: 'rgba(255,255,255,0.16)',
              border: '1px solid rgba(255,255,255,0.28)',
              color: '#fff',
              borderRadius: '6px',
              padding: '3px 8px',
              fontSize: '0.75rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '4px',
            }}
          >
            <FaCopy /> Sao chép
          </button>
        </div>
        <span
          style={{
            background: '#22c55e',
            color: '#fff',
            fontWeight: 700,
            fontSize: '0.78rem',
            padding: '4px 10px',
            borderRadius: '999px',
            display: 'inline-flex',
            alignItems: 'center',
            gap: '5px',
          }}
        >
          <FaUsers /> {guestCount} hành khách
        </span>
      </div>

      {/* Body: Ảnh Khách sạn/Tour + 4 ô thông tin */}
      <div
        style={{
          padding: '16px',
          display: 'grid',
          gridTemplateColumns: 'minmax(140px, 180px) 1fr',
          gap: '16px',
          alignItems: 'center',
        }}
      >
        <div style={{ borderRadius: '10px', overflow: 'hidden', border: '1px solid #e2e8f0', height: '132px' }}>
          <FallbackImage
            src={imageSrc}
            alt={tourName}
            style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
          />
        </div>

        <div>
          <div style={{ fontWeight: 700, fontSize: '1rem', color: '#0f172a', marginBottom: '4px' }}>
            {tourName}
          </div>
          <div style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '6px' }}>
            <FaMapMarkerAlt style={{ color: '#ef4444' }} /> Điểm đón: <b>{dispatch.meetingPoint}</b>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: '10px' }}>
            <div style={{ background: '#f8fafc', padding: '9px 12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '0.74rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <FaHotel style={{ color: '#0284c7' }} /> Khách sạn & Lưu trú
              </div>
              <div style={{ fontWeight: 600, fontSize: '0.84rem', color: '#0f172a', marginTop: '2px' }}>
                {dispatch.hotelName}
              </div>
            </div>

            <div style={{ background: '#f8fafc', padding: '9px 12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '0.74rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <FaBus style={{ color: '#ea580c' }} /> Chuyến xe / Phương tiện
              </div>
              <div style={{ fontWeight: 600, fontSize: '0.84rem', color: '#0f172a', marginTop: '2px' }}>
                {dispatch.vehicleCode}
              </div>
            </div>

            <div style={{ background: '#f8fafc', padding: '9px 12px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
              <div style={{ fontSize: '0.74rem', color: '#64748b', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <FaUserTie style={{ color: '#7c3aed' }} /> Hướng dẫn viên
              </div>
              <div style={{ fontWeight: 600, fontSize: '0.84rem', color: '#0f172a', marginTop: '2px' }}>
                {dispatch.guideName} · {dispatch.guidePhone}
              </div>
            </div>

            <div style={{ background: '#f0fdf4', padding: '9px 12px', borderRadius: '8px', border: '1px solid #bbf7d0' }}>
              <div style={{ fontSize: '0.74rem', color: '#15803d', display: 'flex', alignItems: 'center', gap: '5px' }}>
                <FaShieldAlt /> Bảo hiểm Du lịch
              </div>
              <div style={{ fontWeight: 700, fontSize: '0.84rem', color: '#166534', marginTop: '2px' }}>
                {policyNo} ({isPlusIns ? 'Plus' : 'Cơ Bản'})
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
