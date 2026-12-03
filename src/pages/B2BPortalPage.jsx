import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { toast } from 'react-toastify';
import {
  FaBuilding, FaTachometerAlt, FaClipboardList, FaCreditCard,
  FaCheckCircle, FaSearch, FaPlus, FaHome, FaSignOutAlt,
  FaBars, FaCheck, FaTimes,
  FaFileDownload, FaUsers, FaFileContract, FaEdit, FaTrash, FaUserPlus
} from 'react-icons/fa';
import { useAuth } from '../context/AuthContext';
import api, { orderApi } from '../api/axiosConfig';
import { b2bEcosystemStore } from '../utils/b2bEcosystemStore';
import { downloadCsv, formatCsvDate, formatCsvDateTime, formatCsvMoney } from '../utils/csvExport';
import './admin/AdminLayout.css';
import './admin/AdminB2B.css';
import './B2BPortal.css';

const CORP_ROLE_LABELS = {
  CORP_ADMIN: 'Quản trị Doanh nghiệp',
  MANAGER: 'Quản lý phê duyệt',
  EMPLOYEE: 'Nhân viên',
};

const PAYMENT_METHOD_LABELS = {
  CREDIT_LINE: 'Hạn mức tín dụng B2B',
  BANK_TRANSFER: 'Chuyển khoản ngân hàng',
  VIETQR: 'Chuyển khoản VietQR',
  VNPAY: 'Cổng thanh toán VNPay',
  OFFICE: 'Thanh toán tại văn phòng',
};

const PAYMENT_STATUS_LABELS = {
  PAID: 'Đã thanh toán 100%',
  DEPOSIT_PAID: 'Đã đặt cọc 30%',
  PARTIALLY_PAID: 'Đã đặt cọc 30%',
  PENDING_PAYMENT: 'Chờ xác nhận thanh toán',
  UNPAID: 'Chưa thanh toán',
  REFUND_PENDING: 'Chờ hoàn tiền',
  REFUNDED: 'Đã hoàn tiền',
};

const fmt = (n) => (n != null ? Number(n).toLocaleString('vi-VN') + ' ₫' : '—');

const STATUS_BADGE = {
  PENDING:   { color: '#b45309', bg: '#fffbeb', label: 'Chờ thanh toán' },
  DEPOSITED: { color: '#0369a1', bg: '#e0f2fe', label: 'Đã cọc 30%' },
  CONFIRMED: { color: '#047857', bg: '#ecfdf5', label: 'Đã xác nhận' },
  COMPLETED: { color: '#047857', bg: '#ecfdf5', label: 'Hoàn thành' },
  CANCELLED: { color: '#b91c1c', bg: '#fef2f2', label: 'Đã hủy' },
  APPROVED:  { color: '#047857', bg: '#ecfdf5', label: 'Đã duyệt' },
  REJECTED:  { color: '#b91c1c', bg: '#fef2f2', label: 'Từ chối' },
};

const B2BPortalPage = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 768);
  const [activeSection, setActiveSection] = useState('orders');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [selectedOrder, setSelectedOrder] = useState(null);

  const [rfqs, setRfqs] = useState(() => b2bEcosystemStore.getRfqs());
  const [rfqForm, setRfqForm] = useState({
    destination: 'Đà Nẵng - Hội An',
    guestCount: 50,
    departureDate: new Date(Date.now() + 21 * 86400000).toISOString().slice(0, 10),
    budgetPerGuest: 5500000,
    requirements: 'Cần xe 45 chỗ đời mới, phòng 4 sao, Gala Dinner + xuất hóa đơn VAT.',
  });

  const [companyInfo, setCompanyInfo] = useState(() => b2bEcosystemStore.getCompanyByUser(user));

  const [credit, setCredit] = useState(() => {
    const comp = b2bEcosystemStore.getCompanyByUser(user);
    return {
      creditLimit: comp?.creditLimit ?? 500000000,
      usedCredit: comp?.usedCredit ?? 145000000,
      reservedCredit: comp?.reservedCredit ?? 32000000,
    };
  });

  const [approvals, setApprovals] = useState(() => b2bEcosystemStore.getApprovals());

  const [corpUsers, setCorpUsers] = useState(() =>
    b2bEcosystemStore.getEmployees(b2bEcosystemStore.getCompanyByUser(user)?.companyId || 1)
  );
  const [empSearch, setEmpSearch] = useState('');
  const [showEmpForm, setShowEmpForm] = useState(false);
  const [editingEmpId, setEditingEmpId] = useState(null);
  const [empForm, setEmpForm] = useState({
    name: '',
    email: '',
    phone: '',
    idNumber: '',
    department: 'Khối Kỹ Thuật',
    corpRole: 'EMPLOYEE',
    grade: 'L3',
    createAccount: true,
    username: '',
  });
  const [showBulkImport, setShowBulkImport] = useState(false);
  const [bulkText, setBulkText] = useState('');

  const [policies] = useState([
    {
      id: 1,
      policyName: 'Chính sách Công tác Tiêu chuẩn',
      description: 'Áp dụng cho toàn bộ nhân viên và đoàn team building.',
      isDefault: true,
      maxAmountPerTrip: 15000000,
      requireApprovalAbove: 10000000,
      maxHotelStar: 4,
    },
    {
      id: 2,
      policyName: 'Chính sách Ban Giám Đốc',
      description: 'Hỗ trợ vé hạng thương gia và resort 5 sao.',
      isDefault: false,
      maxAmountPerTrip: 50000000,
      requireApprovalAbove: 35000000,
      maxHotelStar: 5,
    },
  ]);

  const fetchOrders = async () => {
    setLoading(true);
    try {
      const res = await orderApi.getMyOrders();
      const data = Array.isArray(res.data) ? res.data : (res.data?.content || []);
      setOrders(data);
    } catch {
      setOrders([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
    api.get('/corporate/companies')
      .then((res) => {
        if (Array.isArray(res.data) && res.data.length > 0) {
          const comp = res.data[0];
          setCompanyInfo(comp);
          if (comp.companyId) {
            api.get(`/corporate/companies/${comp.companyId}/credit`).then((c) => c.data && setCredit(c.data)).catch(() => {});
            api.get(`/corporate/companies/${comp.companyId}/approvals`).then((a) => {
              const list = Array.isArray(a.data) ? a.data : a.data?.data;
              if (Array.isArray(list) && list.length > 0) setApprovals(list);
            }).catch(() => {});
          }
        }
      })
      .catch(() => {});
  }, []);

  const handlePayOrder = async (order) => {
    try {
      await orderApi.payOrder(order.id, {
        paymentMethod: 'BANK_TRANSFER',
        transactionCode: 'B2B-' + Date.now(),
      });
      toast.success(`Đã thanh toán đơn ${order.orderCode || '#' + order.id}`);
      fetchOrders();
      setSelectedOrder(null);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Thanh toán chưa hoàn tất');
    }
  };

  const handleCancelOrder = async (order) => {
    if (!window.confirm(`Xác nhận hủy hợp đồng ${order.orderCode || '#' + order.id}?`)) return;
    try {
      await orderApi.cancelOrder(order.id, { reason: 'Doanh nghiệp điều chỉnh lịch công tác' });
      toast.success('Đã hủy đơn và hoàn trả chỗ trống');
      fetchOrders();
    } catch (err) {
      toast.error(err.response?.data?.message || 'Không thể hủy đơn này');
    }
  };

  const exportCsv = () => {
    const todayIso = new Date().toISOString().slice(0, 10);

    if (activeSection === 'mice') {
      const miceStatusLabel = (s) => ({
        PENDING: 'Chờ báo giá',
        SUBMITTED: 'Chờ báo giá',
        QUOTED: 'Đã gửi báo giá',
        ACCEPTED: 'Đã chốt đoàn',
        REJECTED: 'Từ chối',
      }[String(s || '').toUpperCase()] || s || 'Chờ báo giá');

      const totalGuests = rfqs.reduce((sum, r) => sum + Number(r.guestCount || 0), 0);
      const totalQuoted = rfqs.reduce((sum, r) => sum + Number(r.quotedPrice || 0), 0);

      downloadCsv({
        filename: `Yeu_Cau_MICE_${todayIso}.csv`,
        headers: [
          'STT',
          'Mã Yêu Cầu',
          'Doanh Nghiệp',
          'Điểm Đến',
          'Ngày Khởi Hành',
          'Số Khách',
          'Ngân Sách/Khách (VNĐ)',
          'Báo Giá Trọn Gói (VNĐ)',
          'Đơn Vị Thực Hiện',
          'Trạng Thái',
          'Yêu Cầu Chi Tiết',
        ],
        rows: rfqs.map((r, idx) => [
          idx + 1,
          r.rfqCode || `MICE-${r.id}`,
          r.companyName || companyInfo.companyName,
          r.destination || '—',
          formatCsvDate(r.departureDate),
          Number(r.guestCount || 0),
          formatCsvMoney(r.budgetPerGuest || 0),
          r.quotedPrice ? formatCsvMoney(r.quotedPrice) : 'Chưa báo giá',
          r.providerName || 'Chưa phân bổ',
          miceStatusLabel(r.status),
          r.requirements || '—',
        ]),
        summaryRow: [
          '',
          'TỔNG CỘNG',
          `${rfqs.length} yêu cầu`,
          '',
          '',
          totalGuests,
          '',
          formatCsvMoney(totalQuoted),
          '',
          '',
          '',
        ],
      });
      toast.success('Đã xuất đầy đủ bảng yêu cầu MICE ra file CSV!');
      return;
    }

    const paymentMethodLabel = (m) => ({
      VIETQR: 'Chuyển khoản VietQR',
      VNPAY: 'Cổng thanh toán VNPay',
      CREDIT_LINE: 'Hạn mức công nợ B2B',
      CASH: 'Tiền mặt / Văn phòng',
    }[String(m || '').toUpperCase()] || m || 'Chuyển khoản');

    const paymentStatusLabel = (p) => ({
      PAID: 'Đã thanh toán đủ',
      PARTIALLY_PAID: 'Đã đặt cọc 30%',
      DEPOSIT_PAID: 'Đã đặt cọc 30%',
      UNPAID: 'Chờ thanh toán',
      REFUNDED: 'Đã hoàn tiền',
    }[String(p || '').toUpperCase()] || p || 'Chờ thanh toán');

    let sumGuests = 0;
    let sumTotal = 0;
    let sumPaid = 0;
    let sumRemain = 0;

    const rows = filteredOrders.map((o, idx) => {
      const details = Array.isArray(o.details) ? o.details : [];
      const tourNames = details.length > 0
        ? details.map((d) => d.tourName || 'Gói tour doanh nghiệp').join(' | ')
        : 'Gói tour doanh nghiệp';
      const depDates = details.length > 0
        ? details.map((d) => formatCsvDate(d.departureDate)).join(' | ')
        : 'Linh hoạt';
      const qty = details.reduce((s, d) => s + Number(d.quantity || 0), 0);
      const total = Number(o.totalAmount || 0);
      const paid = o.paymentStatus === 'PAID'
        ? total
        : (o.status === 'DEPOSITED' ? Number(o.depositAmount || Math.round(total * 0.3)) : 0);
      const remain = o.paymentStatus === 'PAID'
        ? 0
        : Number(o.remainingAmount != null ? o.remainingAmount : Math.max(0, total - paid));

      if (o.status !== 'CANCELLED') {
        sumGuests += qty;
        sumTotal += total;
        sumPaid += paid;
        sumRemain += remain;
      }

      const statusLabel = STATUS_BADGE[o.status]?.label || o.status || 'Chờ xử lý';
      return [
        idx + 1,
        o.orderCode || `HD-${o.id}`,
        tourNames,
        depDates,
        qty,
        o.discountPercent > 0 ? `${o.discountPercent}%` : '0%',
        formatCsvMoney(total),
        formatCsvMoney(paid),
        formatCsvMoney(remain),
        paymentMethodLabel(o.paymentMethod),
        statusLabel,
        paymentStatusLabel(o.paymentStatus),
        o.vatCompanyName || o.companyName || companyInfo.companyName,
        o.vatTaxCode || o.taxCode || companyInfo.taxCode,
        formatCsvDateTime(o.orderDate || o.createdAt),
      ];
    });

    downloadCsv({
      filename: `Don_Hang_B2B_${todayIso}.csv`,
      headers: [
        'STT',
        'Mã Hợp Đồng',
        'Tuyến Tour',
        'Ngày Khởi Hành',
        'Số Khách',
        'Ưu Đãi Đoàn',
        'Tổng Giá Trị (VNĐ)',
        'Đã Cọc / Trả (VNĐ)',
        'Còn Lại (VNĐ)',
        'Hình Thức Thanh Toán',
        'Trạng Thái Đơn',
        'Trạng Thái Thanh Toán',
        'Đơn Vị Xuất VAT',
        'Mã Số Thuế',
        'Ngày Đặt',
      ],
      rows,
      summaryRow: [
        '',
        'TỔNG CỘNG',
        `${filteredOrders.length} hợp đồng`,
        '',
        sumGuests,
        '',
        formatCsvMoney(sumTotal),
        formatCsvMoney(sumPaid),
        formatCsvMoney(sumRemain),
        '',
        '',
        '',
        '',
        '',
        '',
      ],
    });
    toast.success('Đã xuất đầy đủ bảng đơn hàng B2B ra file CSV!');
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const filteredOrders = orders.filter((o) => {
    const matchStatus = statusFilter === 'ALL' || o.status === statusFilter;
    const kw = search.trim().toLowerCase();
    const matchKw =
      !kw ||
      (o.orderCode || '').toLowerCase().includes(kw) ||
      (o.details || []).some((d) => (d.tourName || '').toLowerCase().includes(kw));
    return matchStatus && matchKw;
  });

  const totalOrders = orders.length;
  const depositOrdersCount = orders.filter((o) => o.status === 'DEPOSITED' || o.paymentType === 'DEPOSIT').length;
  const pendingOrdersCount = orders.filter((o) => o.status === 'PENDING' || o.status === 'DEPOSITED').length;
  const pendingApprovalsCount = approvals.filter((a) => a.status === 'PENDING').length;
  const totalAmountSum = orders.filter((o) => o.status !== 'CANCELLED').reduce((s, o) => s + Number(o.totalAmount || 0), 0);
  const remainingSum = orders
    .filter((o) => o.status !== 'CANCELLED' && o.paymentStatus !== 'PAID')
    .reduce((s, o) => s + Number(o.remainingAmount || (o.status === 'PENDING' ? o.totalAmount : 0) || 0), 0);

  const usedPct = Math.round((((credit.usedCredit || 0) + (credit.reservedCredit || 0)) / (credit.creditLimit || 1)) * 100);

  const navItems = [
    { key: 'dashboard', label: 'Tổng quan B2B', icon: <FaTachometerAlt /> },
    { key: 'orders', label: 'Đơn & Cọc', icon: <FaClipboardList />, count: pendingOrdersCount },
    { key: 'rfq', label: 'Tour Đoàn (MICE)', icon: <FaFileContract />, count: rfqs.filter((r) => r.status === 'QUOTED').length },
    { key: 'approvals', label: 'Phê duyệt đoàn', icon: <FaCheckCircle />, count: pendingApprovalsCount },
    { key: 'credit', label: 'Hạn mức & Công nợ', icon: <FaCreditCard /> },
    { key: 'team', label: 'Nhân sự & Chính sách', icon: <FaUsers /> },
  ];

  const sectionTitles = {
    dashboard: 'Tổng quan B2B',
    orders: 'Quản lý Đơn & Cọc',
    rfq: 'Yêu cầu Báo giá Tour Đoàn (MICE / RFQ)',
    approvals: 'Phê duyệt yêu cầu đoàn',
    credit: 'Hạn mức & Công nợ',
    team: 'Nhân sự & Chính sách công tác',
  };

  const monthlySpend = [
    { m: 'T6', val: 45, pct: 42 },
    { m: 'T7', val: 82, pct: 76 },
    { m: 'T8', val: 68, pct: 63 },
    { m: 'T9', val: 54, pct: 50 },
    { m: 'T10', val: 96, pct: 88 },
    { m: 'T11', val: 108, pct: 95, active: true },
  ];

  return (
    <div className="admin-wrapper">
      {sidebarOpen && window.innerWidth <= 768 && (
        <div className="admin-sidebar-backdrop" onClick={() => setSidebarOpen(false)} />
      )}

      {/* Sidebar dùng chung cấu trúc với AdminLayout (khác số lượng chức năng dành riêng B2B) */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-brand">
          <Link to="/b2b-portal" onClick={() => setActiveSection('dashboard')}>
            <img src="/logo-dulichviet.svg" alt="Du Lịch Việt" style={{ width: '32px', height: '32px', borderRadius: '8px', flexShrink: 0 }} />
            {sidebarOpen && <span className="brand-text">B2B Control</span>}
          </Link>
        </div>

        <div className="sidebar-menu-label">
          {sidebarOpen ? 'ĐƠN & CỌC DOANH NGHIỆP' : '---'}
        </div>

        <nav className="sidebar-nav">
          <ul>
            {navItems.map((item) => {
              const isActive = activeSection === item.key;
              return (
                <li key={item.key} className={isActive ? 'active' : ''}>
                  <a
                    href={`#${item.key}`}
                    onClick={(e) => {
                      e.preventDefault();
                      setActiveSection(item.key);
                      if (window.innerWidth <= 768) setSidebarOpen(false);
                    }}
                  >
                    <span className="nav-icon">{item.icon}</span>
                    {sidebarOpen && (
                      <div className="nav-text-group" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8, flex: 1, minWidth: 0 }}>
                        <span
                          className="nav-text"
                          title={item.label}
                          style={{ overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', minWidth: 0 }}
                        >
                          {item.label}
                        </span>
                        {item.count > 0 && (
                          <span style={{
                            background: '#ef4444',
                            color: '#fff',
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            padding: '2px 7px',
                            borderRadius: '10px',
                            flexShrink: 0,
                            lineHeight: 1.4,
                          }}>
                            {item.count}
                          </span>
                        )}
                      </div>
                    )}
                  </a>
                </li>
              );
            })}
          </ul>
        </nav>

        <div className="sidebar-profile-badge" style={{
          padding: sidebarOpen ? '14px 16px' : '12px 8px',
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          marginTop: 'auto',
          display: 'flex',
          alignItems: 'center',
          gap: '10px',
        }}>
          <div className="profile-avatar" style={{ minWidth: '32px', color: '#38bdf8' }}>
            <FaBuilding />
          </div>
          {sidebarOpen && (
            <div className="profile-info" style={{ overflow: 'hidden' }}>
              <div className="profile-name" style={{ fontWeight: 600, fontSize: '0.85rem', color: '#f8fafc', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                {user?.fullName || companyInfo.companyName}
              </div>
              <div className="profile-role" style={{ fontSize: '0.75rem', color: '#38bdf8', fontWeight: 500 }}>
                Doanh nghiệp B2B
              </div>
            </div>
          )}
        </div>
      </aside>

      <div className="admin-main">
        <header className="admin-header">
          <div className="header-left">
            <button
              type="button"
              className="toggle-btn"
              onClick={() => setSidebarOpen((p) => !p)}
              aria-label="Mở hoặc thu gọn thanh điều hướng"
            >
              <FaBars />
            </button>
            <div className="header-page-title" style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', fontWeight: 600, color: '#334155', fontSize: '0.95rem' }}>
              <span>Du Lịch Việt • {sectionTitles[activeSection]}</span>
              <span style={{
                background: '#eff6ff',
                color: '#1d4ed8',
                border: '1px solid #bfdbfe',
                borderRadius: '999px',
                padding: '3px 10px',
                fontSize: '0.76rem',
                fontWeight: 700,
              }}>
                MST: {companyInfo.taxCode}
              </span>
            </div>
          </div>

          <div className="header-right">
            <Link
              to="/"
              className="btn btn-outline admin-view-website-btn"
              style={{
                margin: '0 12px',
                borderRadius: '6px',
                padding: '6px 14px',
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                fontSize: '0.85rem',
                whiteSpace: 'nowrap',
              }}
            >
              <FaHome /> Về Website
            </Link>
            <div className="header-profile">
              <div className="profile-avatar">
                <FaBuilding />
              </div>
              <div className="profile-info">
                <span className="profile-name">{user?.fullName || companyInfo.companyName}</span>
                <span className="profile-role">Doanh nghiệp B2B</span>
              </div>
              <button type="button" onClick={handleLogout} className="logout-btn" title="Đăng xuất khỏi hệ thống">
                <FaSignOutAlt />
              </button>
            </div>
          </div>
        </header>

        <main className="admin-content-area">
          <div className="b2b-container" style={{ maxWidth: '100%', padding: 0 }}>
            <div className="b2b-header">
              <div>
                <h1>Điều khiển Đơn &amp; Cọc B2B</h1>
                <p className="b2b-subtitle">
                  {companyInfo.companyName} · MST {companyInfo.taxCode} · Chiết khấu bậc thang 5%–10% &amp; Theo dõi cọc 30%
                </p>
              </div>
              <div style={{ display: 'flex', gap: 8, flexShrink: 0 }}>
                <button type="button" className="btn-outline" onClick={exportCsv} style={{ whiteSpace: 'nowrap' }}>
                  <FaFileDownload /> Xuất CSV
                </button>
                <Link to="/tours" className="btn-primary" style={{ textDecoration: 'none', whiteSpace: 'nowrap' }}>
                  <FaPlus /> Đặt tour đoàn mới
                </Link>
              </div>
            </div>

            {/* 4 KPI Cards — Clean numbers without decorative icons */}
            <div className="b2b-kpi-row">
              <div className="b2b-kpi-card" onClick={() => setActiveSection('orders')}>
                <div className="b2b-kpi-label">Tổng đơn &amp; hợp đồng</div>
                <div className="b2b-kpi-value">{totalOrders}</div>
                <div className="b2b-kpi-meta">{pendingOrdersCount} đơn đang xử lý</div>
              </div>
              <div className="b2b-kpi-card" onClick={() => setActiveSection('orders')}>
                <div className="b2b-kpi-label">Đơn giữ cọc (30%)</div>
                <div className="b2b-kpi-value">{depositOrdersCount}</div>
                <div className="b2b-kpi-meta">Theo dõi hạn tất toán</div>
              </div>
              <div className="b2b-kpi-card" onClick={() => setActiveSection('credit')}>
                <div className="b2b-kpi-label">Tổng giá trị đã đặt</div>
                <div className="b2b-kpi-value">{fmt(totalAmountSum)}</div>
                <div className="b2b-kpi-meta">Không gồm đơn đã hủy</div>
              </div>
              <div className="b2b-kpi-card" onClick={() => setActiveSection('credit')}>
                <div className="b2b-kpi-label">Còn phải tất toán</div>
                <div className="b2b-kpi-value" style={{ color: remainingSum > 0 ? '#b45309' : '#047857' }}>
                  {fmt(remainingSum)}
                </div>
                <div className="b2b-kpi-meta">{remainingSum === 0 ? 'Đã thanh toán đủ' : 'Cần thanh toán trước ngày đi'}</div>
              </div>
            </div>

            {/* SECTION 0: DASHBOARD */}
            {activeSection === 'dashboard' && (
              <div className="detail-grid">
                <div className="detail-card">
                  <h3>Chi tiêu công tác 6 tháng (triệu VNĐ)</h3>
                  <div style={{ display: 'flex', alignItems: 'flex-end', gap: 16, height: 184, paddingTop: 20, borderBottom: '1px solid rgba(20,23,26,0.08)' }}>
                    {monthlySpend.map((b) => (
                      <div key={b.m} style={{ flex: 1, display: 'flex', flexDirection: 'column', alignItems: 'center', height: '100%', justifyContent: 'flex-end', gap: 6 }}>
                        <span style={{ fontSize: '0.75rem', color: '#5e6670', fontVariantNumeric: 'tabular-nums' }}>{b.val}tr</span>
                        <div style={{ width: '100%', maxWidth: 36, height: `${b.pct}%`, background: b.active ? '#0194f3' : '#e2e8f0', borderRadius: '6px 6px 0 0' }} />
                        <span style={{ fontSize: '0.75rem', fontWeight: 600, color: '#14171a', paddingBottom: 6 }}>{b.m}</span>
                      </div>
                    ))}
                  </div>
                </div>
                <div className="detail-card">
                  <h3>Hạn mức tín dụng &amp; Phê duyệt</h3>
                  <div className="credit-bar-wrap">
                    <div className="credit-bar-track">
                      <div className="credit-bar-fill" style={{ width: `${Math.min(usedPct, 100)}%`, background: usedPct >= 80 ? '#b45309' : '#0194f3' }} />
                    </div>
                    <span className="credit-pct">{usedPct}%</span>
                  </div>
                  <div className="info-rows" style={{ marginTop: 12 }}>
                    <div className="info-row"><span>Hạn mức cấp phép</span><strong>{fmt(credit.creditLimit)}</strong></div>
                    <div className="info-row"><span>Hạn mức khả dụng</span><strong style={{ color: '#047857' }}>{fmt(credit.creditLimit - credit.usedCredit - credit.reservedCredit)}</strong></div>
                    <div className="info-row"><span>Yêu cầu chờ phê duyệt</span><strong>{pendingApprovalsCount} yêu cầu</strong></div>
                  </div>
                  <div style={{ marginTop: 16, display: 'flex', gap: 8 }}>
                    <button type="button" className="btn-primary" onClick={() => setActiveSection('orders')}>Quản lý Đơn &amp; Cọc</button>
                    <button type="button" className="btn-outline" onClick={() => setActiveSection('approvals')}>Xem phê duyệt ({pendingApprovalsCount})</button>
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 1: ĐƠN & CỌC */}
            {activeSection === 'orders' && (
              <div className="b2b-panel">
                <div className="panel-toolbar" style={{ flexWrap: 'wrap' }}>
                  <div className="search-box">
                    <FaSearch />
                    <input
                      type="text"
                      placeholder="Tìm mã hợp đồng (HD-...), tuyến tour..."
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                    />
                  </div>
                  <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap' }}>
                    {[
                      { k: 'ALL', l: 'Tất cả' },
                      { k: 'PENDING', l: 'Chờ thanh toán' },
                      { k: 'DEPOSITED', l: 'Đã cọc 30%' },
                      { k: 'CONFIRMED', l: 'Đã xác nhận' },
                      { k: 'CANCELLED', l: 'Đã hủy' },
                    ].map((f) => (
                      <button
                        key={f.k}
                        type="button"
                        className={`filter-btn ${statusFilter === f.k ? 'active' : ''}`}
                        onClick={() => setStatusFilter(f.k)}
                      >
                        {f.l}
                      </button>
                    ))}
                  </div>
                </div>

                {loading ? (
                  <div className="loading-spinner">Đang tải dữ liệu đơn &amp; cọc...</div>
                ) : filteredOrders.length === 0 ? (
                  <div className="loading-spinner">
                    Chưa có đơn đặt tour nào phù hợp bộ lọc. <Link to="/tours" style={{ color: '#0194f3' }}>Đặt tour ngay</Link>
                  </div>
                ) : (
                  <div className="b2b-table-wrap">
                    <table className="b2b-table">
                      <thead>
                        <tr>
                          <th>Mã hợp đồng</th>
                          <th>Tuyến tour</th>
                          <th>Số khách</th>
                          <th>Tổng giá trị</th>
                          <th>Đã cọc / trả</th>
                          <th>Còn lại</th>
                          <th>Trạng thái</th>
                          <th>Thao tác</th>
                        </tr>
                      </thead>
                      <tbody>
                        {filteredOrders.map((o) => {
                          const badge = STATUS_BADGE[o.status] || { color: '#475569', bg: '#f1f5f9', label: o.status };
                          const mainTour = o.details?.[0]?.tourName || 'Gói tour doanh nghiệp';
                          const totalQty = (o.details || []).reduce((s, d) => s + (d.quantity || 0), 0);
                          const paid = o.paymentStatus === 'PAID' ? o.totalAmount : (o.status === 'DEPOSITED' ? o.depositAmount : 0);
                          const remain = o.paymentStatus === 'PAID' ? 0 : (o.remainingAmount || (o.totalAmount - paid));

                          return (
                            <tr key={o.id}>
                              <td><strong>{o.orderCode || `HD-${o.id}`}</strong></td>
                              <td style={{ maxWidth: 260 }}>{mainTour}</td>
                              <td>{totalQty} khách {o.discountPercent > 0 ? `(-${o.discountPercent}%)` : ''}</td>
                              <td><strong>{fmt(o.totalAmount)}</strong></td>
                              <td style={{ color: '#047857' }}>{fmt(paid)}</td>
                              <td style={{ color: remain > 0 ? '#b45309' : '#5e6670', fontWeight: remain > 0 ? 600 : 400 }}>
                                {fmt(remain)}
                              </td>
                              <td>
                                <span style={{ background: badge.bg, color: badge.color, padding: '3px 10px', borderRadius: 999, fontSize: '0.75rem', fontWeight: 600, whiteSpace: 'nowrap' }}>
                                  {badge.label}
                                </span>
                              </td>
                              <td>
                                <div style={{ display: 'flex', gap: 6 }}>
                                  {(o.status === 'PENDING' || o.status === 'DEPOSITED') && (
                                    <button type="button" className="btn-sm btn-success" onClick={() => handlePayOrder(o)}>
                                      <FaCheck /> {o.status === 'DEPOSITED' ? 'Tất toán' : 'Thanh toán'}
                                    </button>
                                  )}
                                  <button type="button" className="btn-sm" style={{ background: '#f1f5f9', color: '#14171a' }} onClick={() => setSelectedOrder(o)}>
                                    Chi tiết
                                  </button>
                                  {(o.status === 'PENDING' || o.status === 'DEPOSITED') && (
                                    <button type="button" className="btn-sm btn-danger" onClick={() => handleCancelOrder(o)}>
                                      <FaTimes /> Hủy
                                    </button>
                                  )}
                                </div>
                              </td>
                            </tr>
                          );
                        })}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            )}

            {/* SECTION 2: PHÊ DUYỆT ĐOÀN (Chỉ Admin duyệt) */}
            {activeSection === 'approvals' && (
              <div className="b2b-panel">
                <div className="panel-toolbar" style={{ flexWrap: 'wrap', gap: 8 }}>
                  <strong style={{ fontSize: '0.9375rem' }}>Yêu cầu phê duyệt vượt hạn mức ({approvals.length})</strong>
                  <span style={{ fontSize: '0.8125rem', color: '#5e6670' }}>
                    Các yêu cầu vượt hạn mức sẽ do Quản trị viên (Admin) hệ thống xem xét và phê duyệt
                  </span>
                </div>
                <div className="b2b-table-wrap">
                  <table className="b2b-table">
                    <thead>
                      <tr>
                        <th>Mã yêu cầu</th>
                        <th>Người đề xuất</th>
                        <th>Tuyến tour</th>
                        <th>Tổng tiền</th>
                        <th>Vượt chính sách</th>
                        <th>Trạng thái</th>
                        <th>Thẩm định bởi Admin</th>
                      </tr>
                    </thead>
                    <tbody>
                      {approvals.map((a) => {
                        const b = STATUS_BADGE[a.status] || { color: '#475569', bg: '#f1f5f9', label: a.status };
                        return (
                          <tr key={a.id || a.approvalId}>
                            <td><strong>{a.approvalCode}</strong></td>
                            <td>{a.requesterName || a.requester}</td>
                            <td>{a.tourName || a.bookingCode || 'Đoàn B2B'}</td>
                            <td><strong>{fmt(a.bookingAmount)}</strong></td>
                            <td style={{ color: '#b45309' }}>+{fmt(a.exceededAmount)}</td>
                            <td>
                              <span style={{ background: b.bg, color: b.color, padding: '3px 10px', borderRadius: 999, fontSize: '0.75rem', fontWeight: 600 }}>
                                {b.label}
                              </span>
                            </td>
                            <td>
                              {a.status === 'PENDING' ? (
                                <span style={{ color: '#b45309', fontSize: '0.8125rem', fontWeight: 500 }}>
                                  Chờ Admin phê duyệt
                                </span>
                              ) : (
                                <span style={{ color: '#5e6670', fontSize: '0.8125rem' }}>
                                  {a.approverNote || (a.status === 'APPROVED' ? 'Admin đã phê duyệt' : 'Admin đã từ chối')}
                                </span>
                              )}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>
              </div>
            )}

            {/* SECTION 2B: YÊU CẦU TOUR ĐOÀN MICE / RFQ (B2B <-> VIETRAVEL PROVIDER) */}
            {activeSection === 'rfq' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 18 }}>
                <div className="detail-card">
                  <h3><FaFileContract /> Gửi yêu cầu thiết kế &amp; báo giá Tour Đoàn (MICE / Teambuilding)</h3>
                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      const next = b2bEcosystemStore.createRfq({
                        companyId: companyInfo.companyId || 1,
                        companyName: companyInfo.companyName,
                        ...rfqForm,
                      });
                      setRfqs(next);
                      toast.success('Đã gửi yêu cầu báo giá đoàn MICE tới Vietravel & Admin!');
                    }}
                    style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: 12, marginTop: 12 }}
                  >
                    <div>
                      <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569' }}>Tuyến / Điểm đến</label>
                      <input
                        className="b2b-input"
                        required
                        value={rfqForm.destination}
                        onChange={(e) => setRfqForm({ ...rfqForm, destination: e.target.value })}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', marginTop: 4 }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569' }}>Số lượng khách</label>
                      <input
                        type="number"
                        min={10}
                        max={500}
                        required
                        value={rfqForm.guestCount}
                        onChange={(e) => setRfqForm({ ...rfqForm, guestCount: Number(e.target.value) })}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', marginTop: 4 }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569' }}>Ngày khởi hành dự kiến</label>
                      <input
                        type="date"
                        required
                        value={rfqForm.departureDate}
                        onChange={(e) => setRfqForm({ ...rfqForm, departureDate: e.target.value })}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', marginTop: 4 }}
                      />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569' }}>Ngân sách dự kiến / khách (VNĐ)</label>
                      <input
                        type="number"
                        min={1000000}
                        step={500000}
                        required
                        value={rfqForm.budgetPerGuest}
                        onChange={(e) => setRfqForm({ ...rfqForm, budgetPerGuest: Number(e.target.value) })}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', marginTop: 4 }}
                      />
                    </div>
                    <div style={{ gridColumn: '1 / -1' }}>
                      <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#475569' }}>Yêu cầu chi tiết (xe, khách sạn, Gala Dinner, hóa đơn VAT...)</label>
                      <input
                        value={rfqForm.requirements}
                        onChange={(e) => setRfqForm({ ...rfqForm, requirements: e.target.value })}
                        style={{ width: '100%', padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1', marginTop: 4 }}
                      />
                    </div>
                    <div style={{ gridColumn: '1 / -1', display: 'flex', justifyContent: 'flex-end' }}>
                      <button type="submit" className="btn-primary">
                        <FaPlus /> Gửi yêu cầu báo giá cho Nhà cung cấp
                      </button>
                    </div>
                  </form>
                </div>

                <div className="b2b-panel">
                  <div className="panel-toolbar">
                    <strong style={{ fontSize: '0.9375rem' }}>Danh sách yêu cầu báo giá đoàn ({rfqs.length})</strong>
                  </div>
                  <div className="b2b-table-wrap">
                    <table className="b2b-table">
                      <thead>
                        <tr>
                          <th>Mã RFQ</th>
                          <th>Tuyến điểm đến</th>
                          <th>Quy mô</th>
                          <th>Nhà cung cấp</th>
                          <th>Báo giá trọn gói</th>
                          <th>Trạng thái</th>
                          <th>Thao tác</th>
                        </tr>
                      </thead>
                      <tbody>
                        {rfqs.map((r) => (
                          <tr key={r.id}>
                            <td><strong>{r.rfqCode}</strong></td>
                            <td>
                              <div style={{ fontWeight: 600 }}>{r.destination}</div>
                              <div style={{ fontSize: '0.76rem', color: '#64748b' }}>Khởi hành: {r.departureDate}</div>
                            </td>
                            <td>{r.guestCount} khách</td>
                            <td>{r.providerName || 'Vietravel'}</td>
                            <td>
                              {r.quotedPrice ? (
                                <div>
                                  <strong style={{ color: '#0194f3' }}>{fmt(r.quotedPrice)}</strong>
                                  {r.quoteNote && <div style={{ fontSize: '0.74rem', color: '#64748b', maxWidth: 240 }}>{r.quoteNote}</div>}
                                </div>
                              ) : (
                                <span style={{ color: '#94a3b8' }}>Đang chờ báo giá</span>
                              )}
                            </td>
                            <td>
                              <span style={{
                                padding: '3px 10px', borderRadius: 999, fontSize: '0.75rem', fontWeight: 700, whiteSpace: 'nowrap', display: 'inline-block',
                                background: r.status === 'ACCEPTED' ? '#d1fae5' : r.status === 'QUOTED' ? '#e0f2fe' : '#fef3c7',
                                color: r.status === 'ACCEPTED' ? '#047857' : r.status === 'QUOTED' ? '#0369a1' : '#b45309',
                              }}>
                                {r.status === 'ACCEPTED' ? 'Đã chốt đoàn' : r.status === 'QUOTED' ? 'Đã có báo giá' : r.status === 'REJECTED' ? 'Đã từ chối' : 'Chờ báo giá'}
                              </span>
                            </td>
                            <td>
                              {r.status === 'QUOTED' ? (
                                <div style={{ display: 'flex', gap: 6 }}>
                                  <button
                                    type="button"
                                    className="btn-primary"
                                    style={{ padding: '4px 10px', fontSize: '0.75rem' }}
                                    onClick={() => {
                                      const next = b2bEcosystemStore.respondRfq(r.id, 'ACCEPTED');
                                      setRfqs(next);
                                      const updatedComp = b2bEcosystemStore.getCompanies().find((c) => Number(c.companyId) === 1);
                                      if (updatedComp) {
                                        setCredit({
                                          creditLimit: updatedComp.creditLimit,
                                          usedCredit: updatedComp.usedCredit,
                                          reservedCredit: updatedComp.reservedCredit,
                                        });
                                      }
                                      toast.success(`Đã chốt đoàn ${r.rfqCode} & giữ hạn mức tín dụng!`);
                                    }}
                                  >
                                    <FaCheck /> Chốt đoàn
                                  </button>
                                  <button
                                    type="button"
                                    className="btn-outline"
                                    style={{ padding: '4px 8px', fontSize: '0.75rem' }}
                                    onClick={() => {
                                      setRfqs(b2bEcosystemStore.respondRfq(r.id, 'REJECTED'));
                                      toast.info(`Đã từ chối báo giá ${r.rfqCode}`);
                                    }}
                                  >
                                    <FaTimes />
                                  </button>
                                </div>
                              ) : (
                                <span style={{ color: '#64748b', fontSize: '0.78rem' }}>—</span>
                              )}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 3: HẠN MỨC & CÔNG NỢ */}
            {activeSection === 'credit' && (
              <div className="detail-grid">
                <div className="detail-card">
                  <h3><FaCreditCard /> Hạn mức tín dụng B2B</h3>
                  <div className="credit-bar-wrap">
                    <div className="credit-bar-track">
                      <div className="credit-bar-fill" style={{ width: `${Math.min(usedPct, 100)}%`, background: usedPct >= 80 ? '#b45309' : '#0194f3' }} />
                    </div>
                    <span className="credit-pct">{usedPct}%</span>
                  </div>
                  <div className="info-rows">
                    <div className="info-row"><span>Hạn mức cấp phép</span><strong>{fmt(credit.creditLimit)}</strong></div>
                    <div className="info-row"><span>Đã sử dụng</span><strong>{fmt(credit.usedCredit)}</strong></div>
                    <div className="info-row"><span>Đang giữ chỗ (cọc 30%)</span><strong>{fmt(credit.reservedCredit)}</strong></div>
                    <div className="info-row"><span>Hạn mức khả dụng</span><strong style={{ color: '#047857' }}>{fmt(credit.creditLimit - credit.usedCredit - credit.reservedCredit)}</strong></div>
                  </div>
                </div>
                <div className="detail-card">
                  <h3><FaBuilding /> Thông tin doanh nghiệp</h3>
                  <div className="info-rows">
                    <div className="info-row"><span>Tên doanh nghiệp</span><strong>{companyInfo.companyName}</strong></div>
                    <div className="info-row"><span>Mã số thuế (VAT)</span><code>{companyInfo.taxCode}</code></div>
                    <div className="info-row"><span>Email kế toán</span><strong>{companyInfo.billingEmail}</strong></div>
                    <div className="info-row"><span>Phương thức thanh toán</span><strong>{PAYMENT_METHOD_LABELS[companyInfo.paymentMethod] || companyInfo.paymentMethod}</strong></div>
                  </div>
                </div>
              </div>
            )}

            {/* SECTION 4: NHÂN SỰ & CHÍNH SÁCH */}
            {activeSection === 'team' && (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>
                <div className="b2b-panel">
                  <div className="panel-toolbar" style={{ flexWrap: 'wrap', gap: 10 }}>
                    <strong style={{ fontSize: '0.9375rem' }}>
                      Nhân sự doanh nghiệp ({corpUsers.length}) — {companyInfo?.companyName}
                    </strong>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 8, flexWrap: 'wrap' }}>
                      <div style={{ position: 'relative' }}>
                        <FaSearch style={{ position: 'absolute', left: 10, top: '50%', transform: 'translateY(-50%)', color: '#94a3b8', fontSize: '0.8rem' }} />
                        <input
                          type="text"
                          value={empSearch}
                          onChange={(e) => setEmpSearch(e.target.value)}
                          placeholder="Tìm tên, email, phòng ban..."
                          style={{ padding: '7px 10px 7px 30px', borderRadius: 8, border: '1px solid #cbd5e1', fontSize: '0.82rem', minWidth: 200 }}
                        />
                      </div>
                      <button
                        type="button"
                        className="btn-outline"
                        onClick={() => setShowBulkImport((prev) => !prev)}
                        style={{ padding: '7px 12px', fontSize: '0.82rem' }}
                      >
                        <FaPlus /> Nhập nhanh nhiều người
                      </button>
                      <button
                        type="button"
                        className="btn-primary"
                        onClick={() => {
                          setEditingEmpId(null);
                          setEmpForm({
                            name: '',
                            email: '',
                            phone: '',
                            idNumber: '',
                            department: 'Phòng Nhân Sự',
                            corpRole: 'EMPLOYEE',
                            grade: 'L3',
                            createAccount: true,
                            username: '',
                          });
                          setShowEmpForm(true);
                        }}
                        style={{ padding: '7px 14px', fontSize: '0.82rem', display: 'inline-flex', alignItems: 'center', gap: 6 }}
                      >
                        <FaUserPlus /> Thêm nhân sự / Cấp TK
                      </button>
                    </div>
                  </div>

                  {showEmpForm && (
                    <form
                      onSubmit={(e) => {
                        e.preventDefault();
                        if (!empForm.name.trim() || !empForm.email.trim()) {
                          toast.warning('Vui lòng nhập đầy đủ Họ tên và Email công ty của nhân sự.');
                          return;
                        }
                        const compId = companyInfo?.companyId || 1;
                        if (editingEmpId) {
                          b2bEcosystemStore.updateEmployee(editingEmpId, {
                            ...empForm,
                            accountStatus: empForm.createAccount ? 'ACTIVE' : 'INVITED',
                          });
                          setCorpUsers(b2bEcosystemStore.getEmployees(compId));
                          toast.success(`Đã cập nhật thông tin nhân sự ${empForm.name}`);
                        } else {
                          const updated = b2bEcosystemStore.addEmployee({
                            ...empForm,
                            companyId: compId,
                          });
                          setCorpUsers(updated);
                          toast.success(
                            empForm.createAccount
                              ? `Đã thêm nhân sự ${empForm.name} & cấp tài khoản B2B thành công!`
                              : `Đã thêm nhân sự ${empForm.name} vào danh sách công ty!`
                          );
                        }
                        setShowEmpForm(false);
                        setEditingEmpId(null);
                      }}
                      style={{ padding: 16, margin: '0 16px 16px', background: '#f8fafc', borderRadius: 12, border: '1px solid #cbd5e1' }}
                    >
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 12 }}>
                        <strong style={{ fontSize: '0.9rem', color: '#0f172a' }}>
                          {editingEmpId ? 'Chỉnh sửa thông tin nhân sự' : 'Nhập thông tin nhân sự & đăng ký tài khoản B2B'}
                        </strong>
                        <button type="button" onClick={() => setShowEmpForm(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#64748b' }}>
                          <FaTimes />
                        </button>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(190px, 1fr))', gap: 10 }}>
                        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.8rem', fontWeight: 600 }}>
                          Họ và tên *
                          <input
                            type="text"
                            required
                            value={empForm.name}
                            onChange={(e) => setEmpForm((p) => ({ ...p, name: e.target.value }))}
                            placeholder="VD: Lê Hoàng Nam"
                            style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1' }}
                          />
                        </label>
                        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.8rem', fontWeight: 600 }}>
                          Email công ty *
                          <input
                            type="email"
                            required
                            value={empForm.email}
                            onChange={(e) => setEmpForm((p) => ({ ...p, email: e.target.value }))}
                            placeholder={`VD: nam.lh@${companyInfo?.emailDomain || 'company.vn'}`}
                            style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1' }}
                          />
                        </label>
                        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.8rem', fontWeight: 600 }}>
                          Số điện thoại
                          <input
                            type="tel"
                            value={empForm.phone}
                            onChange={(e) => setEmpForm((p) => ({ ...p, phone: e.target.value }))}
                            placeholder="VD: 0912345678"
                            style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1' }}
                          />
                        </label>
                        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.8rem', fontWeight: 600 }}>
                          CCCD / Hộ chiếu
                          <input
                            type="text"
                            value={empForm.idNumber}
                            onChange={(e) => setEmpForm((p) => ({ ...p, idNumber: e.target.value }))}
                            placeholder="VD: 079200012345"
                            style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1' }}
                          />
                        </label>
                        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.8rem', fontWeight: 600 }}>
                          Phòng ban
                          <input
                            type="text"
                            value={empForm.department}
                            onChange={(e) => setEmpForm((p) => ({ ...p, department: e.target.value }))}
                            placeholder="VD: Khối Kinh Doanh"
                            style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1' }}
                          />
                        </label>
                        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.8rem', fontWeight: 600 }}>
                          Vai trò B2B
                          <select
                            value={empForm.corpRole}
                            onChange={(e) => setEmpForm((p) => ({ ...p, corpRole: e.target.value }))}
                            style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1' }}
                          >
                            <option value="EMPLOYEE">Nhân viên</option>
                            <option value="MANAGER">Quản lý phê duyệt</option>
                            <option value="CORP_ADMIN">Quản trị Doanh nghiệp</option>
                          </select>
                        </label>
                        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.8rem', fontWeight: 600 }}>
                          Cấp bậc
                          <input
                            type="text"
                            value={empForm.grade}
                            onChange={(e) => setEmpForm((p) => ({ ...p, grade: e.target.value }))}
                            placeholder="VD: L3, L4, L6"
                            style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1' }}
                          />
                        </label>
                        <label style={{ display: 'flex', flexDirection: 'column', gap: 4, fontSize: '0.8rem', fontWeight: 600 }}>
                          Tên đăng nhập (tuỳ chọn)
                          <input
                            type="text"
                            value={empForm.username}
                            onChange={(e) => setEmpForm((p) => ({ ...p, username: e.target.value }))}
                            placeholder="Mặc định lấy theo email"
                            style={{ padding: '8px 10px', borderRadius: 8, border: '1px solid #cbd5e1' }}
                          />
                        </label>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: 12, flexWrap: 'wrap', gap: 10 }}>
                        <label style={{ display: 'inline-flex', alignItems: 'center', gap: 8, fontSize: '0.84rem', fontWeight: 600, cursor: 'pointer' }}>
                          <input
                            type="checkbox"
                            checked={empForm.createAccount}
                            onChange={(e) => setEmpForm((p) => ({ ...p, createAccount: e.target.checked }))}
                          />
                          Kích hoạt tài khoản đặt tour doanh nghiệp ngay cho nhân sự này
                        </label>
                        <div style={{ display: 'flex', gap: 8 }}>
                          <button type="button" className="btn-outline" onClick={() => setShowEmpForm(false)}>Hủy</button>
                          <button type="submit" className="btn-primary">
                            <FaCheck /> {editingEmpId ? 'Lưu cập nhật' : 'Lưu nhân sự'}
                          </button>
                        </div>
                      </div>
                    </form>
                  )}

                  {showBulkImport && (
                    <div style={{ padding: 16, margin: '0 16px 16px', background: '#fffbeb', borderRadius: 12, border: '1px solid #fde68a' }}>
                      <strong style={{ fontSize: '0.86rem', color: '#92400e', display: 'block', marginBottom: 6 }}>
                        Nhập nhanh danh sách nhân sự (mỗi dòng 1 người: Họ tên, Email, Phòng ban, SĐT, CCCD)
                      </strong>
                      <textarea
                        rows={4}
                        value={bulkText}
                        onChange={(e) => setBulkText(e.target.value)}
                        placeholder={`Nguyễn Văn An, an.nv@fpt.com, Khối Công Nghệ, 0901112233, 001095001122\nPhạm Thị Bình, binh.pt@fpt.com, Phòng Marketing, 0904445566, 001196003344`}
                        style={{ width: '100%', padding: 10, borderRadius: 8, border: '1px solid #fcd34d', fontSize: '0.82rem', fontFamily: 'inherit', marginBottom: 8 }}
                      />
                      <div style={{ display: 'flex', justifyContent: 'flex-end', gap: 8 }}>
                        <button type="button" className="btn-outline" onClick={() => setShowBulkImport(false)}>Đóng</button>
                        <button
                          type="button"
                          className="btn-primary"
                          onClick={() => {
                            const lines = bulkText.split(/\r?\n/).map((l) => l.trim()).filter(Boolean);
                            if (lines.length === 0) {
                              toast.warning('Vui lòng nhập ít nhất 1 dòng nhân sự.');
                              return;
                            }
                            const entries = lines.map((line) => {
                              const [name, email, department, phone, idNumber] = line.split(/[,;\t|]/).map((s) => (s || '').trim());
                              return { name, email, department, phone, idNumber };
                            });
                            const compId = companyInfo?.companyId || 1;
                            const updated = b2bEcosystemStore.bulkAddEmployees(compId, entries);
                            setCorpUsers(updated);
                            setBulkText('');
                            setShowBulkImport(false);
                            toast.success(`Đã thêm nhanh ${entries.length} nhân sự vào công ty!`);
                          }}
                        >
                          <FaCheck /> Nhập danh sách
                        </button>
                      </div>
                    </div>
                  )}

                  <div className="b2b-table-wrap">
                    <table className="b2b-table">
                      <thead>
                        <tr>
                          <th>Họ tên &amp; SĐT</th>
                          <th>Email / Tài khoản</th>
                          <th>Phòng ban</th>
                          <th>Vai trò B2B</th>
                          <th>Cấp bậc</th>
                          <th>Trạng thái TK</th>
                          <th>Thao tác</th>
                        </tr>
                      </thead>
                      <tbody>
                        {corpUsers
                          .filter((u) => {
                            const q = empSearch.trim().toLowerCase();
                            if (!q) return true;
                            return (`${u.name} ${u.email} ${u.department} ${u.phone || ''}`).toLowerCase().includes(q);
                          })
                          .map((u) => (
                            <tr key={u.id}>
                              <td>
                                <strong>{u.name}</strong>
                                {(u.phone || u.idNumber) && (
                                  <div style={{ fontSize: '0.76rem', color: '#64748b' }}>
                                    {u.phone || ''}{u.phone && u.idNumber ? ' · ' : ''}{u.idNumber ? `CCCD: ${u.idNumber}` : ''}
                                  </div>
                                )}
                              </td>
                              <td>
                                <div>{u.email}</div>
                                {u.username && <div style={{ fontSize: '0.75rem', color: '#64748b' }}>TK: @{u.username}</div>}
                              </td>
                              <td>{u.department}</td>
                              <td>
                                <span style={{ background: '#eff6ff', color: '#1d4ed8', padding: '3px 10px', borderRadius: 999, fontSize: '0.76rem', fontWeight: 700 }}>
                                  {CORP_ROLE_LABELS[u.corpRole] || u.corpRole}
                                </span>
                              </td>
                              <td>{u.grade}</td>
                              <td>
                                <span style={{
                                  background: u.accountStatus === 'ACTIVE' ? '#dcfce7' : '#fef3c7',
                                  color: u.accountStatus === 'ACTIVE' ? '#15803d' : '#b45309',
                                  padding: '3px 9px',
                                  borderRadius: 999,
                                  fontSize: '0.74rem',
                                  fontWeight: 700,
                                }}>
                                  {u.accountStatus === 'ACTIVE' ? 'Đã kích hoạt' : 'Chờ kích hoạt'}
                                </span>
                              </td>
                              <td>
                                <div style={{ display: 'flex', gap: 6 }}>
                                  <button
                                    type="button"
                                    title="Chỉnh sửa"
                                    onClick={() => {
                                      setEditingEmpId(u.id);
                                      setEmpForm({
                                        name: u.name || '',
                                        email: u.email || '',
                                        phone: u.phone || '',
                                        idNumber: u.idNumber || '',
                                        department: u.department || '',
                                        corpRole: u.corpRole || 'EMPLOYEE',
                                        grade: u.grade || 'L3',
                                        createAccount: u.accountStatus === 'ACTIVE',
                                        username: u.username || '',
                                      });
                                      setShowEmpForm(true);
                                    }}
                                    style={{ padding: '5px 8px', borderRadius: 6, border: '1px solid #cbd5e1', background: '#fff', color: '#0369a1', cursor: 'pointer' }}
                                  >
                                    <FaEdit />
                                  </button>
                                  <button
                                    type="button"
                                    title="Xóa nhân sự"
                                    onClick={() => {
                                      b2bEcosystemStore.removeEmployee(u.id);
                                      setCorpUsers(b2bEcosystemStore.getEmployees(companyInfo?.companyId || 1));
                                      toast.info(`Đã xóa nhân sự ${u.name}`);
                                    }}
                                    style={{ padding: '5px 8px', borderRadius: 6, border: '1px solid #fecaca', background: '#fff5f5', color: '#dc2626', cursor: 'pointer' }}
                                  >
                                    <FaTrash />
                                  </button>
                                </div>
                              </td>
                            </tr>
                          ))}
                      </tbody>
                    </table>
                  </div>
                </div>
                <div className="detail-card">
                  <h3><FaFileContract /> Chính sách công tác đang áp dụng</h3>
                  <div className="policy-grid">
                    {policies.map((p) => (
                      <div key={p.id} className={`policy-card ${p.isDefault ? 'default' : ''}`}>
                        {p.isDefault && <span className="default-badge">Mặc định</span>}
                        <h4>{p.policyName}</h4>
                        <p>{p.description}</p>
                        <div className="policy-rules">
                          <div><span>Trần ngân sách/chuyến</span><strong>{fmt(p.maxAmountPerTrip)}</strong></div>
                          <div><span>Cần duyệt nếu vượt</span><strong>{fmt(p.requireApprovalAbove)}</strong></div>
                          <div><span>Hạng khách sạn tối đa</span><strong>{p.maxHotelStar} sao</strong></div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Modal Chi tiết Hợp đồng */}
      {selectedOrder && (
        <div className="modal-overlay" onClick={() => setSelectedOrder(null)}>
          <div className="modal-box" onClick={(e) => e.stopPropagation()}>
            <h2>Chi tiết hợp đồng {selectedOrder.orderCode || `#${selectedOrder.id}`}</h2>
            <div className="info-rows" style={{ marginBottom: 16 }}>
              <div className="info-row"><span>Người liên hệ</span><strong>{selectedOrder.contactName}</strong></div>
              <div className="info-row"><span>Số điện thoại</span><strong>{selectedOrder.contactPhone}</strong></div>
              <div className="info-row"><span>Email nhận vé &amp; VAT</span><strong>{selectedOrder.contactEmail}</strong></div>
              <div className="info-row"><span>Tổng giá trị</span><strong>{fmt(selectedOrder.totalAmount)}</strong></div>
              <div className="info-row"><span>Trạng thái thanh toán</span><strong>{PAYMENT_STATUS_LABELS[selectedOrder.paymentStatus] || 'Chờ thanh toán'}</strong></div>
            </div>
            <div className="modal-actions">
              <button type="button" className="btn-outline" onClick={() => setSelectedOrder(null)}>Đóng</button>
              {(selectedOrder.status === 'PENDING' || selectedOrder.status === 'DEPOSITED') && (
                <button type="button" className="btn-primary" onClick={() => handlePayOrder(selectedOrder)}>
                  <FaCheckCircle /> Xác nhận thanh toán ngay
                </button>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default B2BPortalPage;
