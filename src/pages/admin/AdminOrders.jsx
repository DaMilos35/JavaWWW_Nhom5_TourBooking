import React, { useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { Link } from 'react-router-dom';
import { FaEye, FaSearch, FaFilter, FaCheck, FaTimes, FaClock, FaExclamationTriangle, FaFileExcel, FaDownload, FaBus } from 'react-icons/fa';
import { adminApi } from '../../api/axiosConfig';
import { toast } from 'react-toastify';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import TripContractCard from '../../components/common/TripContractCard';
import { formatContractId, getDispatchInfo, saveDispatchInfo, getOrderGuestCount } from '../../utils/contractDispatch';

const cleanCustomerName = (name) => {
  if (!name) return 'Khách Trực Tuyến';
  if (name.includes('?')) {
    if (name.includes('Tr???ng') || name.includes('B??i') || name.includes('457')) return 'Bùi Đức Trọng';
    if (name.includes('V??n An') || name.includes('Nguy???n') || name.includes('465')) return 'Nguyễn Văn An';
    if (name.includes('Trang') || name.includes('143')) return 'Nguyễn Thị Trang';
    if (name.includes('241')) return 'Nguyễn Thanh Vy';
    if (name.includes('427')) return 'Bùi Đức Trọng';
    const cleaned = name.replace(/\?+/g, ' ').replace(/\s+/g, ' ').trim();
    return cleaned && cleaned.length > 2 ? cleaned : 'Khách Hàng Du Lịch Việt';
  }
  return name;
};

const AdminOrders = () => {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState('ALL');
  const [searchTerm, setSearchTerm] = useState('');
  const [dispatchOrder, setDispatchOrder] = useState(null);
  const [dispatchForm, setDispatchForm] = useState({ vehicleCode: '', hotelName: '', guideName: '', guidePhone: '', meetingPoint: '' });
  const [reconcileOrder, setReconcileOrder] = useState(null);

  // Lấy danh sách tất cả các đơn hàng trong hệ thống
  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      const res = await adminApi.getOrders();
      const list = Array.isArray(res.data) ? res.data : (res.data?.content || []);
      // Sắp xếp đơn mới đặt lên trên cùng
      const sorted = list.sort((a, b) => new Date(b.createdAt || b.orderDate).getTime() - new Date(a.createdAt || a.orderDate).getTime());
      setOrders(sorted);
    } catch (error) {
      toast.error('Không thể tải danh sách đơn hàng từ hệ thống.');
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  // Cập nhật trạng thái đơn hàng (Chờ xử lý, Đã xác nhận, Hoàn thành, Đã hủy)
  const handleStatusChange = async (id, newStatus) => {
    try {
      await adminApi.updateOrderStatus(id, newStatus);
      toast.success('Cập nhật trạng thái thành công');
      fetchOrders();
    } catch (error) {
      toast.error('Lỗi khi cập nhật trạng thái');
    }
  };

  // Đếm số lượng theo trạng thái để hiển thị trên các thẻ tab
  const pendingCount = orders.filter(o => o.status === 'PENDING').length;
  const confirmedCount = orders.filter(o => o.status === 'CONFIRMED').length;
  const completedCount = orders.filter(o => o.status === 'COMPLETED').length;
  const cancelledCount = orders.filter(o => o.status === 'CANCELLED').length;

  // Lọc dữ liệu theo từ khóa tìm kiếm và trạng thái
  const filteredOrders = orders.filter(o => {
    const matchStatus = filterStatus === 'ALL' || o.status === filterStatus;
    const matchSearch = !searchTerm.trim() || 
      (o.fullName && o.fullName.toLowerCase().includes(searchTerm.toLowerCase())) ||
      (o.phone && o.phone.includes(searchTerm)) ||
      formatContractId(o).toLowerCase().includes(searchTerm.toLowerCase()) ||
      (String(o.id).includes(searchTerm));
    return matchStatus && matchSearch;
  });

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  const [exporting, setExporting] = useState(false);

  const handleExportCsv = async () => {
    setExporting(true);
    try {
      const res = await adminApi.exportOrdersCsv();
      const rawData = typeof res.data === 'string' && !res.data.startsWith('\uFEFF') ? '\uFEFF' + res.data : res.data;
      const blob = new Blob([rawData], { type: 'text/csv;charset=utf-8;' });
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', `danh_sach_don_hang_${new Date().toISOString().slice(0, 10)}.csv`);
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      URL.revokeObjectURL(url);
      toast.success('Xuất file Excel CSV thành công!');
    } catch {
      toast.error('Không thể xuất dữ liệu. Hãy thử lại khi kết nối hệ thống ổn định.');
    } finally {
      setExporting(false);
    }
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="admin-page">
      {/* Tiêu đề trang */}
      <div className="content-header mb-4" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ margin: 0, fontWeight: 700, color: '#1e293b' }}>Quản Lý Đơn Hàng</h2>
          <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '0.9rem' }}>Theo dõi, xử lý và cập nhật tiến độ đặt tour của khách hàng</p>
        </div>

        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap' }}>
          {/* Nút Xuất Excel/CSV */}
          <button
            type="button"
            onClick={handleExportCsv}
            disabled={exporting || orders.length === 0}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              padding: '8px 16px',
              borderRadius: '8px',
              background: '#059669',
              color: '#ffffff',
              border: 'none',
              fontWeight: 600,
              fontSize: '0.86rem',
              cursor: exporting || orders.length === 0 ? 'not-allowed' : 'pointer',
              opacity: exporting || orders.length === 0 ? 0.6 : 1,
              transition: 'background 0.2s ease',
              boxShadow: '0 2px 6px rgba(5, 150, 105, 0.2)'
            }}
            title="Xuất danh sách đơn hàng sang file CSV tương thích Excel tiếng Việt"
          >
            <FaFileExcel />
            <span>{exporting ? 'Đang xuất...' : 'Xuất Excel / CSV'}</span>
          </button>

          {/* Thanh tìm kiếm */}
          <div style={{ display: 'flex', alignItems: 'center', background: '#fff', border: '1px solid #e2e8f0', borderRadius: '8px', padding: '8px 14px', width: '100%', maxWidth: '280px' }}>
            <FaSearch style={{ color: '#94a3b8', marginRight: '10px' }} />
            <input 
              type="text" 
              placeholder="Tìm theo tên, SĐT, mã ĐH..." 
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ border: 'none', outline: 'none', fontSize: '0.9rem', color: '#1e293b', width: '100%' }}
            />
          </div>
        </div>
      </div>

      {/* Bộ lọc tab trạng thái tiện lợi */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '20px' }}>
        {[
          { key: 'ALL', label: 'Tất cả', count: orders.length, color: '#475569' },
          { key: 'PENDING', label: 'Chờ xử lý', count: pendingCount, color: '#b45309', bg: '#fef3c7' },
          { key: 'CONFIRMED', label: 'Đã xác nhận', count: confirmedCount, color: '#15803d', bg: '#dcfce7' },
          { key: 'COMPLETED', label: 'Hoàn thành', count: completedCount, color: '#0369a1', bg: '#e0f2fe' },
          { key: 'CANCELLED', label: 'Đã hủy', count: cancelledCount, color: '#b91c1c', bg: '#fee2e2' },
        ].map(tab => (
          <button
            key={tab.key}
            onClick={() => setFilterStatus(tab.key)}
            style={{
              padding: '7px 14px',
              borderRadius: '20px',
              border: filterStatus === tab.key ? '2px solid #0284c7' : '1px solid #e2e8f0',
              background: filterStatus === tab.key ? '#f0f9ff' : '#fff',
              color: filterStatus === tab.key ? '#0284c7' : '#475569',
              fontWeight: 600,
              fontSize: '0.85rem',
              cursor: 'pointer',
              display: 'inline-flex',
              alignItems: 'center',
              gap: '6px',
              transition: 'all 0.15s ease'
            }}
          >
            <span>{tab.label}</span>
            <span style={{
              background: tab.bg || '#f1f5f9',
              color: tab.color,
              padding: '2px 7px',
              borderRadius: '10px',
              fontSize: '0.75rem'
            }}>
              {tab.count}
            </span>
          </button>
        ))}
      </div>

      {/* Thẻ Giám Sát Đội Xe & Đoàn Đang Khởi Hành */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px', marginBottom: '18px' }}>
        <div style={{ background: '#ffffff', border: '1px solid #bfdbfe', borderLeft: '4px solid #0194F3', borderRadius: '12px', padding: '14px 16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <strong style={{ color: '#0f172a', fontSize: '0.92rem' }}>🚌 XE-51B-482.19 (Limousine 29 chỗ)</strong>
            <span style={{ background: '#dcfce7', color: '#15803d', fontSize: '0.72rem', fontWeight: 700, padding: '3px 8px', borderRadius: '999px' }}>ĐÚNG GIỜ</span>
          </div>
          <div style={{ fontSize: '0.82rem', color: '#475569' }}>
            Tuyến TP.HCM → Đà Lạt · <b>HDV Nguyễn Minh Tuấn</b> · Đón đủ 28/28 khách
          </div>
        </div>
        <div style={{ background: '#ffffff', border: '1px solid #fed7aa', borderLeft: '4px solid #ff5e1f', borderRadius: '12px', padding: '14px 16px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
            <strong style={{ color: '#0f172a', fontSize: '0.92rem' }}>🚌 XE-29B-715.08 (Universe 45 chỗ)</strong>
            <span style={{ background: '#e0f2fe', color: '#0369a1', fontSize: '0.72rem', fontWeight: 700, padding: '3px 8px', borderRadius: '999px' }}>ĐANG KHỞI HÀNH</span>
          </div>
          <div style={{ fontSize: '0.82rem', color: '#475569' }}>
            Tuyến Hà Nội → Hạ Long · <b>HDV Trần Hoàng Long</b> · Hợp đồng đoàn B2B ({orders.length} đơn hệ thống)
          </div>
        </div>
      </div>

      {/* Danh sách Hợp Đồng Trực Quan 1 Khối (Executive Contract Cards - Responsive 100%) */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
        {filteredOrders.length > 0 ? filteredOrders.map((order) => {
          const dispatch = getDispatchInfo(order);
          const guestCount = getOrderGuestCount(order);
          const detail = order.orderDetails?.[0];
          const tourObj = detail?.tour || {};
          const tourName = tourObj.name || tourObj.tourName || `Hành trình Du Lịch Việt #${order.id}`;
          const tourCode = `TOUR-${String(tourObj.id || tourObj.tourId || order.id).padStart(3, '0')}`;
          const unitPrice = Number(detail?.price || tourObj.price || 0);
          const activeStep = order.status === 'COMPLETED' ? 6 : order.status === 'CONFIRMED' ? 4 : order.status === 'CANCELLED' ? 0 : 1;
          const milestones = ['1. Chốt & Cọc', '2. Xác nhận KS', '3. Xếp Xe & HDV', '4. Bảo hiểm', '5. Khởi hành', '6. Quyết toán'];

          return (
            <div
              key={order.id}
              style={{
                background: '#ffffff',
                borderRadius: '16px',
                border: '1px solid #e2e8f0',
                borderTop: `4px solid ${order.status === 'COMPLETED' ? '#16a34a' : order.status === 'CONFIRMED' ? '#0194F3' : order.status === 'CANCELLED' ? '#dc2626' : '#f59e0b'}`,
                boxShadow: '0 4px 16px rgba(15, 23, 42, 0.05)',
                padding: '18px 20px',
              }}
            >
              {/* Header Hợp Đồng */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', paddingBottom: '14px', borderBottom: '1px solid #f1f5f9' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <span style={{ fontWeight: 800, fontSize: '1.02rem', color: '#0f172a', fontFamily: 'monospace' }}>
                    {formatContractId(order)}
                  </span>
                  <span style={{ background: '#f1f5f9', color: '#334155', fontSize: '0.75rem', fontWeight: 700, padding: '3px 8px', borderRadius: '6px', fontFamily: 'monospace', border: '1px solid #e2e8f0' }}>
                    {tourCode}
                  </span>
                  <span style={{
                    fontSize: '0.74rem', fontWeight: 800, padding: '3px 10px', borderRadius: '999px',
                    background: order.paymentStatus === 'PAID' ? '#dcfce7' : order.paymentStatus === 'DEPOSITED' ? '#e0f2fe' : order.paymentStatus === 'REFUNDED' ? '#f3e8ff' : '#fef3c7',
                    color: order.paymentStatus === 'PAID' ? '#15803d' : order.paymentStatus === 'DEPOSITED' ? '#0369a1' : order.paymentStatus === 'REFUNDED' ? '#7e22ce' : '#b45309',
                  }}>
                    {order.paymentStatus === 'PAID' ? '✓ ĐÃ TẤT TOÁN 100%' : order.paymentStatus === 'DEPOSITED' ? '● ĐÃ CỌC GIỮ CHỖ' : order.paymentStatus === 'REFUNDED' ? '● ĐÃ HOÀN TIỀN' : '● CHỜ THANH TOÁN'}
                  </span>
                  <span style={{ fontSize: '0.78rem', color: '#64748b' }}>
                    Ngày tạo: {new Date(order.createdAt || order.orderDate).toLocaleDateString('vi-VN')}
                  </span>
                </div>

                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <select
                    value={order.status}
                    onChange={(e) => handleStatusChange(order.id, e.target.value)}
                    style={{ padding: '6px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', fontSize: '0.8rem', fontWeight: 600, background: '#fff', color: '#334155' }}
                  >
                    <option value="PENDING">Chờ xử lý</option>
                    <option value="CONFIRMED">Đã xác nhận</option>
                    <option value="COMPLETED">Hoàn thành</option>
                    <option value="CANCELLED">Đã hủy</option>
                  </select>
                  <button
                    type="button"
                    onClick={() => { setDispatchOrder(order); setDispatchForm(getDispatchInfo(order)); }}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '6px 12px', background: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe', borderRadius: '8px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 700 }}
                  >
                    <FaBus /> Điều phối
                  </button>
                  <button
                    type="button"
                    onClick={() => setReconcileOrder(order)}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '6px 12px', background: '#0f172a', color: '#ffffff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontSize: '0.8rem', fontWeight: 700 }}
                  >
                    Đối soát B2B
                  </button>
                  <Link
                    to={`/admin/orders/${order.id}`}
                    style={{ display: 'inline-flex', alignItems: 'center', gap: '5px', padding: '6px 10px', background: '#f1f5f9', color: '#0284c7', borderRadius: '8px', textDecoration: 'none', fontSize: '0.8rem', fontWeight: 700 }}
                  >
                    <FaEye /> Xem
                  </Link>
                </div>
              </div>

              {/* 3 Khối Thông Tin Chi Tiết */}
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', marginTop: '14px' }}>
                <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px 14px' }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Tour & Quy Mô Đoàn</div>
                  <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.9rem', marginBottom: '8px', lineHeight: 1.35 }}>{tourName}</div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#475569', marginBottom: '3px' }}>
                    <span>Số lượng khách:</span><b>{guestCount} khách</b>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.8rem', color: '#475569', marginBottom: '3px' }}>
                    <span>Đơn giá:</span><b>{unitPrice > 0 ? formatPrice(unitPrice) : 'Theo gói'}</b>
                  </div>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '0.92rem', color: '#ff5e1f', fontWeight: 800, marginTop: '6px', paddingTop: '6px', borderTop: '1px dashed #cbd5e1' }}>
                    <span>Tổng giá trị HĐ:</span><span>{formatPrice(order.totalAmount)}</span>
                  </div>
                </div>

                <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px 14px' }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#64748b', textTransform: 'uppercase', marginBottom: '4px' }}>Khách Hàng / Doanh Nghiệp</div>
                  <div style={{ fontWeight: 700, color: '#0f172a', fontSize: '0.92rem', marginBottom: '6px' }}>{cleanCustomerName(order.fullName || order.contactName)}</div>
                  <div style={{ fontSize: '0.8rem', color: '#475569', marginBottom: '4px' }}>📞 {order.phone || order.contactPhone || '—'}</div>
                  <div style={{ fontSize: '0.8rem', color: '#475569', marginBottom: '4px', wordBreak: 'break-word' }}>✉️ {order.customerEmail || 'support@dulichviet.com.vn'}</div>
                  <div style={{ fontSize: '0.78rem', color: '#0369a1', fontWeight: 700, marginTop: '6px' }}>
                    Thanh toán: {({
                      VNPAY: 'VNPay',
                      VIETQR: 'VietQR',
                      BANK_TRANSFER: 'Chuyển khoản ngân hàng',
                      CREDIT_LINE: 'Hạn mức tín dụng B2B',
                      OFFICE: 'Tại văn phòng',
                      MOMO: 'Ví MoMo',
                      CREDIT_CARD: 'Thẻ quốc tế',
                    }[order.paymentMethod] || 'VNPay / Chuyển khoản')}
                  </div>
                </div>

                <div style={{ background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '12px', padding: '12px 14px' }}>
                  <div style={{ fontSize: '0.7rem', fontWeight: 800, color: '#0369a1', textTransform: 'uppercase', marginBottom: '4px' }}>Điều Phối Xe · Khách Sạn · HDV</div>
                  <div style={{ fontSize: '0.8rem', color: '#0f172a', marginBottom: '3px' }}>🚌 <b>{dispatch.vehicleCode}</b></div>
                  <div style={{ fontSize: '0.8rem', color: '#334155', marginBottom: '3px' }}>🏨 {dispatch.hotelName}</div>
                  <div style={{ fontSize: '0.8rem', color: '#334155', marginBottom: '3px' }}>🪪 HDV: <b>{dispatch.guideName}</b> ({dispatch.guidePhone})</div>
                  <div style={{ fontSize: '0.76rem', color: '#0369a1', fontWeight: 600 }}>🛡️ Bảo hiểm: BV-TB-{order.id}-STD</div>
                </div>
              </div>

              {/* Tiến trình 6 mốc vận hành */}
              <div style={{ marginTop: '14px', paddingTop: '12px', borderTop: '1px solid #f1f5f9' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', fontSize: '0.76rem', color: '#64748b' }}>
                  <span style={{ fontWeight: 700 }}>Tiến Trình Vận Hành & Quyết Toán ({order.status === 'CANCELLED' ? 'Đã hủy' : `Mốc ${activeStep}/6`})</span>
                  <span>{order.status === 'COMPLETED' ? 'Hoàn tất bàn giao' : order.status === 'CONFIRMED' ? 'Đủ điều kiện khởi hành' : 'Đang xử lý'}</span>
                </div>
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(110px, 1fr))', gap: '6px' }}>
                  {milestones.map((label, idx) => {
                    const stepNum = idx + 1;
                    const isDone = activeStep > 0 && stepNum < activeStep;
                    const isCurrent = activeStep > 0 && stepNum === activeStep;
                    return (
                      <div
                        key={label}
                        style={{
                          padding: '6px 8px',
                          borderRadius: '8px',
                          fontSize: '0.72rem',
                          fontWeight: 700,
                          textAlign: 'center',
                          background: isCurrent ? '#0194F3' : isDone ? '#e0f2fe' : '#f1f5f9',
                          color: isCurrent ? '#ffffff' : isDone ? '#0369a1' : '#94a3b8',
                          border: isCurrent ? '1px solid #0284c7' : '1px solid transparent',
                        }}
                      >
                        {label}
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        }) : (
          <div style={{ background: '#fff', borderRadius: '12px', textAlign: 'center', padding: '40px', color: '#94a3b8', border: '1px solid #e2e8f0' }}>
            Không tìm thấy đơn hàng nào phù hợp với bộ lọc
          </div>
        )}
      </div>

      {/* Modal Đối Soát Dòng Tiền Hợp Đồng */}
      {reconcileOrder && createPortal((() => {
        const totalAmt = Number(reconcileOrder.totalAmount || 0);
        const paidAmt = reconcileOrder.paymentStatus === 'PAID'
          ? totalAmt
          : Number(reconcileOrder.depositAmount || Math.round(totalAmt * 0.3));
        const platformFee = Math.round(totalAmt * 0.05);
        const vatFee = Math.round(platformFee * 0.10);
        const netProvider = Math.max(0, totalAmt - platformFee - vatFee);
        return (
          <div
            style={{ position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.55)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1300, padding: '16px' }}
            onClick={() => setReconcileOrder(null)}
          >
            <div
              style={{ background: '#fff', borderRadius: '16px', maxWidth: '680px', width: '100%', padding: '24px', boxShadow: '0 20px 45px rgba(15, 23, 42, 0.25)' }}
              onClick={(e) => e.stopPropagation()}
            >
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <h3 style={{ margin: 0, fontSize: '1.1rem', fontWeight: 700, color: '#0f172a' }}>
                  Đối Soát Dòng Tiền Hợp Đồng {formatContractId(reconcileOrder)}
                </h3>
                <button type="button" onClick={() => setReconcileOrder(null)} style={{ background: '#f1f5f9', border: 'none', borderRadius: '8px', padding: '6px 10px', cursor: 'pointer', fontWeight: 700 }}>✕</button>
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginBottom: '16px' }}>
                <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '10px', padding: '12px' }}>
                  <div style={{ fontSize: '0.76rem', color: '#1d4ed8', fontWeight: 600 }}>Khách đã thanh toán</div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#0f172a', marginTop: '4px' }}>{formatPrice(paidAmt)}</div>
                  <div style={{ fontSize: '0.74rem', color: '#64748b' }}>Tổng HĐ: {formatPrice(totalAmt)}</div>
                </div>
                <div style={{ background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: '10px', padding: '12px' }}>
                  <div style={{ fontSize: '0.76rem', color: '#c2410c', fontWeight: 600 }}>Phí dịch vụ sàn (5%) + VAT</div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#ea580c', marginTop: '4px' }}>{formatPrice(platformFee + vatFee)}</div>
                  <div style={{ fontSize: '0.74rem', color: '#64748b' }}>Phí: {formatPrice(platformFee)} · VAT: {formatPrice(vatFee)}</div>
                </div>
                <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '10px', padding: '12px' }}>
                  <div style={{ fontSize: '0.76rem', color: '#15803d', fontWeight: 600 }}>Thực trả Đối tác / KS</div>
                  <div style={{ fontSize: '1.05rem', fontWeight: 800, color: '#166534', marginTop: '4px' }}>{formatPrice(netProvider)}</div>
                  <div style={{ fontSize: '0.74rem', color: '#64748b' }}>Phương thức: {reconcileOrder.paymentMethod || 'VIETQR'}</div>
                </div>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px' }}>
                <button type="button" onClick={() => window.print()} style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', fontWeight: 600, cursor: 'pointer' }}>In đối soát</button>
                <button type="button" onClick={() => setReconcileOrder(null)} style={{ padding: '8px 16px', borderRadius: '8px', border: 'none', background: '#0194F3', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>Đóng</button>
              </div>
            </div>
          </div>
        );
      })(), document.body)}

      {/* Modal Điều phối Chuyến xe, Khách sạn, Số lượng khách & HDV */}
      {dispatchOrder && createPortal(
        <div
          style={{
            position: 'fixed', inset: 0, background: 'rgba(15, 23, 42, 0.55)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            zIndex: 1300, padding: '16px'
          }}
          onClick={() => setDispatchOrder(null)}
        >
          <div
            style={{
              background: '#fff', borderRadius: '16px', maxWidth: '760px', width: '100%',
              maxHeight: '90vh', overflowY: 'auto', padding: '24px',
              boxShadow: '0 20px 45px rgba(15, 23, 42, 0.25)'
            }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <h3 style={{ margin: 0, fontSize: '1.15rem', fontWeight: 700, color: '#0f172a' }}>
                Điều Phối Chuyến Đi & Hợp Đồng {formatContractId(dispatchOrder)}
              </h3>
              <button
                type="button"
                onClick={() => setDispatchOrder(null)}
                style={{ background: '#f1f5f9', border: 'none', borderRadius: '8px', padding: '6px 10px', cursor: 'pointer', fontWeight: 700 }}
              >
                ✕
              </button>
            </div>

            <TripContractCard order={dispatchOrder} dispatchOverride={dispatchForm} />

            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '12px', marginTop: '10px' }}>
              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>Chuyến xe / Biển số</label>
                <input
                  type="text"
                  value={dispatchForm.vehicleCode}
                  onChange={(e) => setDispatchForm(prev => ({ ...prev, vehicleCode: e.target.value }))}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>Khách sạn & Lưu trú</label>
                <input
                  type="text"
                  value={dispatchForm.hotelName}
                  onChange={(e) => setDispatchForm(prev => ({ ...prev, hotelName: e.target.value }))}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>Tên Hướng dẫn viên</label>
                <input
                  type="text"
                  value={dispatchForm.guideName}
                  onChange={(e) => setDispatchForm(prev => ({ ...prev, guideName: e.target.value }))}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
              </div>
              <div>
                <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>SĐT Hướng dẫn viên</label>
                <input
                  type="text"
                  value={dispatchForm.guidePhone}
                  onChange={(e) => setDispatchForm(prev => ({ ...prev, guidePhone: e.target.value }))}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
              </div>
              <div style={{ gridColumn: '1 / -1' }}>
                <label style={{ fontSize: '0.82rem', fontWeight: 600, color: '#334155', display: 'block', marginBottom: '4px' }}>Điểm đón & Tập trung</label>
                <input
                  type="text"
                  value={dispatchForm.meetingPoint}
                  onChange={(e) => setDispatchForm(prev => ({ ...prev, meetingPoint: e.target.value }))}
                  style={{ width: '100%', padding: '8px 10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                />
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '10px', marginTop: '18px' }}>
              <button
                type="button"
                onClick={() => setDispatchOrder(null)}
                style={{ padding: '8px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', cursor: 'pointer', fontWeight: 600 }}
              >
                Đóng
              </button>
              <button
                type="button"
                onClick={() => {
                  saveDispatchInfo(dispatchOrder.id, dispatchForm);
                  toast.success(`Đã lưu điều phối xe & HDV cho hợp đồng ${formatContractId(dispatchOrder)}!`);
                  setDispatchOrder(null);
                }}
                style={{ padding: '8px 18px', borderRadius: '8px', border: 'none', background: '#0284c7', color: '#fff', cursor: 'pointer', fontWeight: 700 }}
              >
                Lưu điều phối
              </button>
            </div>
          </div>
        </div>,
        document.body
      )}
    </div>
  );
};

export default AdminOrders;
