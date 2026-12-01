/**
 * Chuẩn hóa Mã Hợp Đồng (HD-DDMMYYYY-XXX) & Điều phối Chuyến xe / Khách sạn / HDV
 */
export const formatContractId = (order) => {
  if (!order) return 'HD-01122026-001';
  if (typeof order.orderCode === 'string' && /^HD-\d{8}-\d{3,}$/.test(order.orderCode.trim())) {
    return order.orderCode.trim();
  }
  const rawDate = order.createdAt || order.orderDate;
  const d = rawDate ? new Date(rawDate) : new Date();
  const validDate = Number.isNaN(d.getTime()) ? new Date() : d;
  const dd = String(validDate.getDate()).padStart(2, '0');
  const mm = String(validDate.getMonth() + 1).padStart(2, '0');
  const yyyy = String(validDate.getFullYear());
  const seq = String(order.id || 1).padStart(3, '0');
  return `HD-${dd}${mm}${yyyy}-${seq}`;
};

export const getOrderGuestCount = (order) => {
  const details = order?.details || order?.orderDetails || [];
  const sum = details.reduce((acc, item) => acc + Number(item?.quantity || 0), 0);
  return sum > 0 ? sum : (order?.passengers?.length || 1);
};

export const getDispatchInfo = (order) => {
  const orderId = order?.id || '0';
  const details = order?.details || order?.orderDetails || [];
  const firstTour = details[0]?.tour || {};
  const fallback = {
    vehicleCode: firstTour.transport || `Xe 51B-${String(480 + (Number(orderId) % 90))}.19 (29–45 chỗ)`,
    hotelName: firstTour.hotelInfo || 'Khách sạn 4★ Trung tâm / Resort tiêu chuẩn',
    guideName: 'Nguyễn Minh Tuấn',
    guidePhone: '0909 123 456',
    meetingPoint: firstTour.departureLocation || 'TP. Hồ Chí Minh (Có mặt trước 06:30)',
  };
  try {
    const saved = localStorage.getItem(`tourbooking_dispatch_${orderId}`);
    if (saved) {
      return { ...fallback, ...JSON.parse(saved) };
    }
  } catch (_) {
    // ignore storage errors
  }
  return fallback;
};

export const saveDispatchInfo = (orderId, data) => {
  try {
    localStorage.setItem(`tourbooking_dispatch_${orderId}`, JSON.stringify(data));
    return true;
  } catch (_) {
    return false;
  }
};

export const formatTourCode = (tour) => {
  const id = tour?.id || tour?.tourId || 1;
  return `TOUR-${String(id).padStart(3, '0')}`;
};

export const formatPartnerLicense = (providerName = '') => {
  const n = String(providerName).toLowerCase();
  if (n.includes('vietravel')) return 'GP-LHQT-79-0042/TCDL';
  if (n.includes('saigontourist')) return 'GP-LHQT-79-0018/TCDL';
  return 'GP-LHQT-79-1452/TCDL';
};
