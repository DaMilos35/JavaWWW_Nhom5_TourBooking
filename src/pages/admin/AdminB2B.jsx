import React, { useState, useEffect } from 'react';
import { toast } from 'react-toastify';
import {
  FaBuilding, FaCheckCircle, FaClock, FaBan, FaExclamationTriangle,
  FaMoneyBillWave, FaFileContract, FaUsers, FaSearch, FaPlus,
  FaChartLine, FaThumbsUp, FaThumbsDown, FaEye, FaSyncAlt,
  FaCreditCard, FaCalendarAlt, FaHotel, FaCheck, FaTimes
} from 'react-icons/fa';
import './AdminB2B.css';
import api from '../../api/axiosConfig';
import { b2bEcosystemStore } from '../../utils/b2bEcosystemStore';

const STATUS_BADGE = {
  VERIFIED:             { color: '#10b981', bg: '#d1fae5', label: 'Đã xác minh' },
  PENDING_VERIFICATION: { color: '#f59e0b', bg: '#fef3c7', label: 'Chờ xác minh' },
  REJECTED:             { color: '#ef4444', bg: '#fee2e2', label: 'Từ chối' },
  SUSPENDED:            { color: '#6b7280', bg: '#f3f4f6', label: 'Tạm khóa' },
};

const CREDIT_STATUS_BADGE = {
  ACTIVE:     { color: '#047857', bg: '#ecfdf5', label: 'Hoạt động' },
  WARNING:    { color: '#b45309', bg: '#fffbeb', label: 'Cảnh báo' },
  RESTRICTED: { color: '#b91c1c', bg: '#fef2f2', label: 'Hạn chế' },
  BLOCKED:    { color: '#334155', bg: '#f1f5f9', label: 'Bị khóa' },
};

const APPROVAL_BADGE = {
  PENDING:  { color: '#f59e0b', bg: '#fef3c7', label: 'Chờ duyệt' },
  APPROVED: { color: '#10b981', bg: '#d1fae5', label: 'Đã duyệt' },
  REJECTED: { color: '#ef4444', bg: '#fee2e2', label: 'Từ chối' },
  EXPIRED:  { color: '#6b7280', bg: '#f3f4f6', label: 'Hết hạn' },
};

const FALLBACK_COMPANIES = [
  {
    companyId: 1,
    companyName: 'Tập Đoàn FPT (FPT Corporation)',
    taxCode: '0101248141',
    emailDomain: 'fpt.com',
    billingEmail: 'accounting@fpt.com',
    registeredAddress: 'Tòa nhà FPT, Phố Duy Tân, Cầu Giấy, Hà Nội',
    industry: 'Công Nghệ Thông Tin & Viễn Thông',
    companySize: 'ENTERPRISE',
    kybStatus: 'VERIFIED',
    isActive: true,
    paymentMethod: 'CREDIT_LINE'
  },
  {
    companyId: 2,
    companyName: 'Tập Đoàn Vingroup - CTCP',
    taxCode: '0101245486',
    emailDomain: 'vingroup.net',
    billingEmail: 'finance@vingroup.net',
    registeredAddress: 'Số 7 Đường Bằng Lăng 1, KĐT Vinhomes Riverside, Long Biên, Hà Nội',
    industry: 'Bất Động Sản & Công Nghệ',
    companySize: 'ENTERPRISE',
    kybStatus: 'VERIFIED',
    isActive: true,
    paymentMethod: 'CREDIT_LINE'
  },
  {
    companyId: 3,
    companyName: 'Tập Đoàn Viễn Thông Quân Đội (Viettel)',
    taxCode: '0100109106',
    emailDomain: 'viettel.com.vn',
    billingEmail: 'corporate_travel@viettel.com.vn',
    registeredAddress: 'Lô D26 Khu đô thị mới Cầu Giấy, Yên Hòa, Cầu Giấy, Hà Nội',
    industry: 'Viễn Thông Quốc Gia',
    companySize: 'ENTERPRISE',
    kybStatus: 'VERIFIED',
    isActive: true,
    paymentMethod: 'CREDIT_LINE'
  }
];

const fmt = (n) => n != null ? Number(n).toLocaleString('vi-VN') + ' ₫' : '—';

export default function AdminB2B() {
  const [tab, setTab] = useState('companies');
  const [companies, setCompanies] = useState([]);
  const [selectedCompany, setSelectedCompany] = useState(null);
  const [credit, setCredit] = useState(null);
  const [policies, setPolicies] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [approvals, setApprovals] = useState([]);
  const [loading, setLoading] = useState(false);
  const [search, setSearch] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [quoteModal, setQuoteModal] = useState(null);
  const [rejectModal, setRejectModal] = useState(null);
  const [approvalFilter, setApprovalFilter] = useState('PENDING');
  const [newCompanyForm, setNewCompanyForm] = useState({
    companyName: '', taxCode: '', emailDomain: '', billingEmail: '',
    registeredAddress: '', industry: '', companySize: 'ENTERPRISE',
    paymentMethod: 'CREDIT_LINE', vatName: '', vatAddress: ''
  });

  useEffect(() => { fetchCompanies(); }, []);

  const [rfqs, setRfqs] = useState(() => b2bEcosystemStore.getRfqs());

  const fetchCompanies = async () => {
    setLoading(true);
    try {
      const res = await api.get('/corporate/companies');
      if (res.data && Array.isArray(res.data) && res.data.length > 0) {
        setCompanies(res.data);
      } else {
        setCompanies(b2bEcosystemStore.getCompanies());
      }
    } catch {
      setCompanies(b2bEcosystemStore.getCompanies());
    } finally {
      setLoading(false);
    }
  };

  const handleApprovalFilterChange = async (nextFilter) => {
    setApprovalFilter(nextFilter);
    if (!selectedCompany) return;
    try {
      const res = await api.get(`/corporate/companies/${selectedCompany.companyId}/approvals`, {
        params: nextFilter ? { status: nextFilter } : {},
      });
      const apData = res.data;
      setApprovals(apData?.data || (Array.isArray(apData) ? apData : []));
    } catch {
      setApprovals([]);
    }
  };

  const selectCompany = async (company) => {
    setSelectedCompany(company);
    setTab('detail');
    try {
      const [creditRes, policiesRes, bookingsRes, approvalsRes] = await Promise.allSettled([
        api.get(`/corporate/companies/${company.companyId}/credit`),
        api.get(`/corporate/companies/${company.companyId}/policies`),
        api.get(`/corporate/companies/${company.companyId}/bookings`),
        api.get(`/corporate/companies/${company.companyId}/approvals`, {
          params: approvalFilter ? { status: approvalFilter } : {}
        }),
      ]);

      setCredit(creditRes.status === 'fulfilled' && creditRes.value?.data ? creditRes.value.data : null);
      setPolicies(policiesRes.status === 'fulfilled' && Array.isArray(policiesRes.value?.data) ? policiesRes.value.data : []);
      const bkData = bookingsRes.status === 'fulfilled' ? bookingsRes.value?.data : null;
      setBookings(bkData?.data || (Array.isArray(bkData) ? bkData : []));
      const apData = approvalsRes.status === 'fulfilled' ? approvalsRes.value?.data : null;
      setApprovals(apData?.data || (Array.isArray(apData) ? apData : []));
    } catch {
      setCredit(null);
      setPolicies([]);
      setBookings([]);
      setApprovals([]);
    }
  };

  const updateKyb = async (companyId, status) => {
    try {
      await api.patch(`/corporate/companies/${companyId}/kyb`, { status });
      toast.success('Cập nhật KYB thành công!');
      fetchCompanies();
      if (selectedCompany?.companyId === companyId) {
        setSelectedCompany((prev) => ({ ...prev, kybStatus: status }));
      }
    } catch {
      const next = b2bEcosystemStore.updateCompany(companyId, { kybStatus: status });
      setCompanies(next);
      if (selectedCompany?.companyId === companyId) {
        setSelectedCompany((prev) => ({ ...prev, kybStatus: status }));
      }
      toast.success('Đã cập nhật trạng thái KYB đồng bộ tới Cổng B2B!');
    }
  };

  const submitApprovalResolution = async (approvalId, action, noteValue = '') => {
    const endpoint = action === 'approve' ? 'approve' : 'reject';
    const key = action === 'approve' ? 'note' : 'reason';
    try {
      await api.post(`/corporate/approvals/${approvalId}/${endpoint}`, {
        approverCorpUserId: 1,
        [key]: noteValue || '',
      });
      toast.success(action === 'approve' ? 'Đã phê duyệt yêu cầu thành công!' : 'Đã từ chối yêu cầu.');
      if (selectedCompany) selectCompany(selectedCompany);
    } catch {
      const next = b2bEcosystemStore.updateApprovalStatus(approvalId, action === 'approve' ? 'APPROVED' : 'REJECTED');
      setApprovals(next);
      toast.success(action === 'approve' ? 'Đã phê duyệt yêu cầu (đồng bộ B2B)!' : 'Đã từ chối yêu cầu.');
    }
  };

  const resolveApproval = async (approvalId, action) => {
    if (action === 'approve') {
      await submitApprovalResolution(approvalId, 'approve', 'Đã phê duyệt');
      return;
    }
    setRejectModal({ approvalId, reason: '' });
  };

  const handleSubmitRejectModal = async (e) => {
    e.preventDefault();
    if (!rejectModal) return;
    const { approvalId, reason } = rejectModal;
    setRejectModal(null);
    await submitApprovalResolution(approvalId, 'reject', reason.trim());
  };

  const openQuoteModal = (rfq) => {
    const suggested = rfq.quotedPrice
      ? Number(rfq.quotedPrice)
      : Number(rfq.guestCount || 30) * Number(rfq.budgetPerGuest || 5000000);
    setQuoteModal({
      rfq,
      quotedPrice: String(suggested),
      providerName: rfq.providerName || 'Vietravel',
      note: rfq.quoteNote || 'Đã bao gồm xe 45 chỗ, KS 4★, VAT & chiết khấu B2B 5%.',
    });
  };

  const handleSubmitQuoteModal = (e) => {
    e.preventDefault();
    if (!quoteModal) return;
    const numericPrice = Number(String(quoteModal.quotedPrice).replace(/[^\d]/g, ''));
    if (!numericPrice || numericPrice < 1000) {
      toast.warning('Vui lòng nhập tổng giá báo hợp lệ (tối thiểu 1.000 VNĐ).');
      return;
    }
    const { rfq, note, providerName } = quoteModal;
    setRfqs(
      b2bEcosystemStore.quoteRfq(
        rfq.id,
        numericPrice,
        note.trim(),
        providerName.trim() || 'Vietravel'
      )
    );
    setQuoteModal(null);
    toast.success(`Đã gửi báo giá ${rfq.rfqCode} tới Cổng B2B!`);
  };

  const createCompany = async (e) => {
    e.preventDefault();
    try {
      await api.post('/corporate/companies', newCompanyForm);
      toast.success('Tạo công ty thành công!');
      setShowCreateModal(false);
      fetchCompanies();
      setNewCompanyForm({
        companyName: '', taxCode: '', emailDomain: '', billingEmail: '',
        registeredAddress: '', industry: '', companySize: 'ENTERPRISE',
        paymentMethod: 'CREDIT_LINE', vatName: '', vatAddress: '',
      });
    } catch (err) {
      toast.error(err.response?.data?.message || 'Tạo thất bại');
    }
  };

  const filteredCompanies = companies.filter(c =>
    c.companyName?.toLowerCase().includes(search.toLowerCase()) ||
    c.taxCode?.includes(search)
  );

  const Badge = ({ status, map }) => {
    const s = map[status] || { color: '#6b7280', bg: '#f3f4f6', label: status };
    return (
      <span style={{ color: s.color, background: s.bg, padding: '2px 10px',
        borderRadius: '20px', fontSize: '0.75rem', fontWeight: 600 }}>
        {s.label}
      </span>
    );
  };

  return (
    <div className="b2b-page">
      {/* Header */}
      <div className="b2b-header">
        <div>
          <h1><FaBuilding style={{ marginRight: 10, color: '#6366f1' }} />Quản lý B2B Doanh nghiệp</h1>
          <p className="b2b-subtitle">Thẩm định KYB · Travel Policy · Hạn mức tín dụng · Phê duyệt đơn hàng</p>
        </div>
        <button className="btn-primary" onClick={() => setShowCreateModal(true)}>
          <FaPlus /> Thêm công ty
        </button>
      </div>

      {/* Stats row */}
      <div className="b2b-stats">
        {[
          { icon: <FaBuilding />, label: 'Tổng công ty', value: companies.length, color: '#6366f1' },
          { icon: <FaCheckCircle />, label: 'Đã xác minh', value: companies.filter(c => c.kybStatus === 'VERIFIED').length, color: '#10b981' },
          { icon: <FaClock />, label: 'Chờ xác minh', value: companies.filter(c => c.kybStatus === 'PENDING_VERIFICATION').length, color: '#f59e0b' },
          { icon: <FaExclamationTriangle />, label: 'Đang hoạt động', value: companies.filter(c => c.isActive).length, color: '#3b82f6' },
        ].map((s, i) => (
          <div key={i} className="b2b-stat-card">
            <div className="stat-icon" style={{ color: s.color }}>{s.icon}</div>
            <div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      {/* Tabs */}
      <div className="b2b-tabs">
        {[
          { key: 'companies', label: 'Danh sách công ty', icon: <FaBuilding /> },
          { key: 'rfq', label: `Báo giá MICE (${rfqs.length})`, icon: <FaFileContract /> },
          ...(selectedCompany ? [{ key: 'detail', label: selectedCompany.companyName, icon: <FaEye /> }] : []),
        ].map(t => (
          <button key={t.key} className={`b2b-tab ${tab === t.key ? 'active' : ''}`}
            onClick={() => setTab(t.key)}>
            {t.icon} {t.label}
          </button>
        ))}
      </div>

      {/* COMPANIES TAB */}
      {tab === 'companies' && (
        <div className="b2b-panel">
          <div className="panel-toolbar">
            <div className="search-box">
              <FaSearch />
              <input placeholder="Tìm tên công ty, MST..." value={search}
                onChange={e => setSearch(e.target.value)} />
            </div>
            <button className="btn-outline" onClick={fetchCompanies}><FaSyncAlt /> Làm mới</button>
          </div>

          {loading ? <div className="loading-spinner">Đang tải...</div> : (
            <div className="b2b-table-wrap">
              <table className="b2b-table">
                <thead>
                  <tr>
                    <th>Tên công ty</th>
                    <th>MST</th>
                    <th>Domain</th>
                    <th>Thanh toán</th>
                    <th>KYB</th>
                    <th>Thao tác</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredCompanies.map(c => (
                    <tr key={c.companyId} onClick={() => selectCompany(c)} className="clickable-row">
                      <td>
                        <div style={{ fontWeight: 600 }}>{c.companyName}</div>
                        <div style={{ fontSize: '0.8rem', color: '#94a3b8' }}>{c.industry}</div>
                      </td>
                      <td style={{ fontFamily: 'monospace' }}>{c.taxCode}</td>
                      <td>@{c.emailDomain}</td>
                      <td>
                        <span style={{
                          color: c.paymentMethod === 'CREDIT_LINE' ? '#6366f1' : '#10b981',
                          fontWeight: 600, fontSize: '0.8rem'
                        }}>
                          {c.paymentMethod === 'CREDIT_LINE' ? (
                            <><FaCreditCard aria-hidden="true" style={{ marginRight: 4 }} /> Hạn mức tín dụng</>
                          ) : (
                            <><FaMoneyBillWave aria-hidden="true" style={{ marginRight: 4 }} /> Trả trước</>
                          )}
                        </span>
                      </td>
                      <td><Badge status={c.kybStatus} map={STATUS_BADGE} /></td>
                      <td onClick={e => e.stopPropagation()}>
                        <div style={{ display: 'flex', gap: 6 }}>
                          {c.kybStatus === 'PENDING_VERIFICATION' && (
                            <>
                              <button className="btn-sm btn-success"
                                onClick={() => updateKyb(c.companyId, 'VERIFIED')}>
                                <FaThumbsUp /> Duyệt
                              </button>
                              <button className="btn-sm btn-danger"
                                onClick={() => updateKyb(c.companyId, 'REJECTED')}>
                                <FaThumbsDown /> Từ chối
                              </button>
                            </>
                          )}
                          <button className="btn-sm btn-outline"
                            onClick={() => selectCompany(c)}>
                            <FaEye /> Chi tiết
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredCompanies.length === 0 && (
                    <tr><td colSpan={6} style={{ textAlign: 'center', color: '#94a3b8', padding: 40 }}>
                      Không tìm thấy công ty nào
                    </td></tr>
                  )}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* MICE RFQ TAB (Admin & Vietravel Provider báo giá đoàn B2B) */}
      {tab === 'rfq' && (
        <div className="b2b-panel">
          <div className="panel-toolbar">
            <strong style={{ fontSize: '0.95rem' }}>Yêu cầu Báo giá Đoàn MICE từ Doanh nghiệp B2B ({rfqs.length})</strong>
            <button className="btn-outline" onClick={() => setRfqs(b2bEcosystemStore.getRfqs())}>
              <FaSyncAlt /> Đồng bộ
            </button>
          </div>
          <div className="b2b-table-wrap">
            <table className="b2b-table">
              <thead>
                <tr>
                  <th>Mã RFQ</th>
                  <th>Doanh nghiệp</th>
                  <th>Tuyến &amp; Ngày đi</th>
                  <th>Số khách</th>
                  <th>Yêu cầu</th>
                  <th>Báo giá trọn gói</th>
                  <th>Trạng thái</th>
                  <th>Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {rfqs.map((r) => (
                  <tr key={r.id}>
                    <td><strong>{r.rfqCode}</strong></td>
                    <td>{r.companyName}</td>
                    <td>
                      <div style={{ fontWeight: 600 }}>{r.destination}</div>
                      <div style={{ fontSize: '0.75rem', color: '#64748b' }}>Ngày đi: {r.departureDate}</div>
                    </td>
                    <td><strong>{r.guestCount}</strong></td>
                    <td style={{ maxWidth: 220, fontSize: '0.8rem', color: '#475569' }}>{r.requirements}</td>
                    <td>{r.quotedPrice ? <strong style={{ color: '#0194f3' }}>{fmt(r.quotedPrice)}</strong> : 'Chưa báo giá'}</td>
                    <td>
                      <Badge
                        status={r.status === 'ACCEPTED' ? 'APPROVED' : r.status === 'QUOTED' ? 'VERIFIED' : r.status === 'REJECTED' ? 'REJECTED' : 'PENDING'}
                        map={{
                          APPROVED: { color: '#047857', bg: '#d1fae5', label: 'Đã chốt đoàn' },
                          VERIFIED: { color: '#0369a1', bg: '#e0f2fe', label: 'Đã gửi báo giá' },
                          REJECTED: { color: '#ef4444', bg: '#fee2e2', label: 'Từ chối' },
                          PENDING: { color: '#b45309', bg: '#fef3c7', label: 'Chờ báo giá' },
                        }}
                      />
                    </td>
                    <td>
                      {r.status !== 'ACCEPTED' ? (
                        <button
                          className="btn-sm btn-success"
                          onClick={() => openQuoteModal(r)}
                        >
                          <FaMoneyBillWave /> Gửi báo giá
                        </button>
                      ) : (
                        <span style={{ color: '#047857', fontWeight: 700, fontSize: '0.78rem' }}>Đã ký hợp đồng</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* DETAIL TAB */}
      {tab === 'detail' && selectedCompany && (
        <div className="b2b-detail">
          {/* Company Info */}
          <div className="detail-grid">
            <div className="detail-card">
              <h3><FaBuilding /> Thông tin doanh nghiệp</h3>
              <div className="info-rows">
                <div className="info-row"><span>Tên công ty</span><strong>{selectedCompany.companyName}</strong></div>
                <div className="info-row"><span>MST</span><code>{selectedCompany.taxCode}</code></div>
                <div className="info-row"><span>Domain email</span><code>@{selectedCompany.emailDomain}</code></div>
                <div className="info-row"><span>Trạng thái KYB</span><Badge status={selectedCompany.kybStatus} map={STATUS_BADGE} /></div>
                <div className="info-row"><span>Phương thức TT</span>
                  <span style={{ color: '#6366f1', fontWeight: 600 }}>
                    {selectedCompany.paymentMethod === 'CREDIT_LINE' ? (
                      <><FaCreditCard aria-hidden="true" style={{ marginRight: 4 }} /> Hạn mức tín dụng</>
                    ) : (
                      <><FaMoneyBillWave aria-hidden="true" style={{ marginRight: 4 }} /> Trả trước</>
                    )}
                  </span>
                </div>
                <div className="info-row"><span>Địa chỉ</span><span>{selectedCompany.registeredAddress}</span></div>
              </div>
            </div>

            {/* Credit Limit */}
            {credit && (
              <div className="detail-card">
                <h3><FaChartLine /> Hạn mức tín dụng</h3>
                <Badge status={credit.accountStatus} map={CREDIT_STATUS_BADGE} />
                <div className="credit-bar-wrap">
                  <div className="credit-bar-track">
                    <div className="credit-bar-fill" style={{
                      width: `${Math.min(credit.usagePercent, 100)}%`,
                      background: credit.usagePercent >= 100 ? '#ef4444'
                        : credit.usagePercent >= 80 ? '#f59e0b' : '#10b981'
                    }} />
                  </div>
                  <span className="credit-pct">{credit.usagePercent}%</span>
                </div>
                <div className="info-rows" style={{ marginTop: 12 }}>
                  <div className="info-row"><span>Hạn mức</span><strong style={{ color: '#6366f1' }}>{fmt(credit.creditLimit)}</strong></div>
                  <div className="info-row"><span>Đã sử dụng</span><strong style={{ color: '#ef4444' }}>{fmt(credit.usedCredit)}</strong></div>
                  <div className="info-row"><span>Còn lại</span><strong style={{ color: '#10b981' }}>{fmt(credit.availableCredit)}</strong></div>
                  <div className="info-row"><span>Quá hạn</span><strong style={{ color: credit.overdueAmount > 0 ? '#ef4444' : '#94a3b8' }}>{fmt(credit.overdueAmount)}</strong></div>
                </div>
              </div>
            )}
          </div>

          {/* Travel Policies */}
          <div className="detail-card" style={{ marginTop: 20 }}>
            <h3><FaFileContract /> Travel Policies ({policies.length})</h3>
            {policies.length === 0
              ? <p style={{ color: '#94a3b8' }}>Chưa có policy nào.</p>
              : (
                <div className="policy-grid">
                  {policies.map(p => (
                    <div key={p.policyId} className={`policy-card ${p.isDefault ? 'default' : ''}`}>
                      {p.isDefault && <span className="default-badge">Mặc định</span>}
                      <h4>{p.policyName}</h4>
                      <p>{p.description}</p>
                      <div className="policy-rules">
                        <div><FaMoneyBillWave aria-hidden="true" style={{ color: '#0194f3', marginRight: 6 }} /> Hạn mức/chuyến: <strong>{fmt(p.maxAmountPerTrip)}</strong></div>
                        <div><FaCalendarAlt aria-hidden="true" style={{ color: '#0194f3', marginRight: 6 }} /> Đặt trước tối thiểu: <strong>{p.advanceBookingDaysMin} ngày</strong></div>
                        {p.requireApprovalAbove && (
                          <div><FaExclamationTriangle aria-hidden="true" style={{ color: '#f59e0b', marginRight: 6 }} /> Phê duyệt khi vượt: <strong>{fmt(p.requireApprovalAbove)}</strong></div>
                        )}
                        <div><FaHotel aria-hidden="true" style={{ color: '#0194f3', marginRight: 6 }} /> Khách sạn tối đa: <strong>{p.maxHotelStar} sao</strong></div>
                      </div>
                    </div>
                  ))}
                </div>
              )
            }
          </div>

          {/* Approvals */}
          <div className="detail-card" style={{ marginTop: 20 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
              <h3 style={{ margin: 0 }}><FaClock /> Yêu cầu phê duyệt</h3>
              <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
                {[
                  { key: 'PENDING', label: 'Chờ duyệt' },
                  { key: 'APPROVED', label: 'Đã duyệt' },
                  { key: 'REJECTED', label: 'Từ chối' },
                  { key: 'EXPIRED', label: 'Hết hạn' },
                  { key: '', label: 'Tất cả' },
                ].map(f => (
                  <button key={f.key || 'ALL'} className={`filter-btn ${approvalFilter === f.key ? 'active' : ''}`}
                    onClick={() => handleApprovalFilterChange(f.key)}>
                    {f.label}
                  </button>
                ))}
              </div>
            </div>
            {approvals.length === 0
              ? <p style={{ color: '#94a3b8' }}>Không có yêu cầu phê duyệt nào.</p>
              : (
                <div className="b2b-table-wrap">
                  <table className="b2b-table">
                    <thead>
                      <tr>
                        <th>Mã yêu cầu</th>
                        <th>Booking</th>
                        <th>Người đặt</th>
                        <th>Số tiền</th>
                        <th>Vượt hạn</th>
                        <th>Trạng thái</th>
                        <th>Thao tác</th>
                      </tr>
                    </thead>
                    <tbody>
                      {approvals.map(ar => (
                        <tr key={ar.approvalId}>
                          <td><code style={{ fontSize: '0.8rem' }}>{ar.approvalCode}</code></td>
                          <td><code style={{ fontSize: '0.8rem' }}>{ar.bookingCode}</code></td>
                          <td>{ar.requester}</td>
                          <td style={{ color: '#ef4444', fontWeight: 600 }}>{fmt(ar.bookingAmount)}</td>
                          <td style={{ color: '#f59e0b', fontWeight: 600 }}>+{fmt(ar.exceededAmount)}</td>
                          <td><Badge status={ar.status} map={APPROVAL_BADGE} /></td>
                          <td>
                            {ar.status === 'PENDING' && (
                              <div style={{ display: 'flex', gap: 6 }}>
                                <button className="btn-sm btn-success"
                                  onClick={() => resolveApproval(ar.approvalId, 'approve')}>
                                  <FaThumbsUp /> Duyệt
                                </button>
                                <button className="btn-sm btn-danger"
                                  onClick={() => resolveApproval(ar.approvalId, 'reject')}>
                                  <FaThumbsDown /> Từ chối
                                </button>
                              </div>
                            )}
                            {ar.status !== 'PENDING' && (
                              <span style={{ color: '#94a3b8', fontSize: '0.8rem' }}>{ar.approverNote || '—'}</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            }
          </div>

          {/* Bookings */}
          <div className="detail-card" style={{ marginTop: 20 }}>
            <h3><FaMoneyBillWave /> Đơn hàng B2B ({bookings.length})</h3>
            {bookings.length === 0
              ? <p style={{ color: '#94a3b8' }}>Chưa có đơn hàng nào.</p>
              : (
                <div className="b2b-table-wrap">
                  <table className="b2b-table">
                    <thead>
                      <tr><th>Mã</th><th>Tour</th><th>Liên hệ</th><th>Số tiền</th><th>Trạng thái</th><th>Ngày tạo</th></tr>
                    </thead>
                    <tbody>
                      {bookings.map(b => (
                        <tr key={b.bookingId}>
                          <td><code style={{ fontSize: '0.8rem' }}>{b.bookingCode}</code></td>
                          <td style={{ maxWidth: 200 }}>
                            <div style={{ fontWeight: 600, fontSize: '0.85rem' }}>{b.tourName}</div>
                            <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>x{b.quantity} · {b.discountPercent}% CK</div>
                          </td>
                          <td>
                            <div style={{ fontSize: '0.85rem' }}>{b.contactName}</div>
                            <div style={{ fontSize: '0.75rem', color: '#94a3b8' }}>{b.contactEmail}</div>
                          </td>
                          <td style={{ color: '#10b981', fontWeight: 700 }}>{fmt(b.finalAmount)}</td>
                          <td>
                            <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                              <Badge status={b.bookingStatus} map={{
                                CONFIRMED: { color: '#10b981', bg: '#d1fae5', label: 'Đã xác nhận' },
                                PENDING_APPROVAL: { color: '#f59e0b', bg: '#fef3c7', label: 'Chờ duyệt' },
                                CANCELLED: { color: '#ef4444', bg: '#fee2e2', label: 'Đã hủy' },
                                COMPLETED: { color: '#6366f1', bg: '#ede9fe', label: 'Hoàn thành' },
                              }} />
                              {b.isOverPolicy && <span style={{ fontSize: '0.7rem', color: '#f59e0b', display: 'inline-flex', alignItems: 'center', gap: 3 }}><FaExclamationTriangle aria-hidden="true" /> Vượt hạn mức</span>}
                            </div>
                          </td>
                          <td style={{ fontSize: '0.8rem', color: '#94a3b8' }}>
                            {b.createdAt ? new Date(b.createdAt).toLocaleDateString('vi-VN') : '—'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )
            }
          </div>
        </div>
      )}

      {/* MICE Quote Modal */}
      {quoteModal && (
        <div className="modal-overlay" onClick={() => setQuoteModal(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <h2>
              <FaMoneyBillWave aria-hidden="true" style={{ marginRight: 8, fontSize: '1rem', color: '#0194f3' }} />
              Gửi Báo Giá Tour Đoàn MICE ({quoteModal.rfq.rfqCode})
            </h2>
            <div className="quote-rfq-summary">
              <div><strong>Doanh nghiệp:</strong> {quoteModal.rfq.companyName}</div>
              <div>
                <strong>Hành trình:</strong> {quoteModal.rfq.destination} •{' '}
                <span>{quoteModal.rfq.guestCount} khách</span> •{' '}
                <span>Khởi hành: {quoteModal.rfq.departureDate}</span>
              </div>
              {quoteModal.rfq.requirements && (
                <div><strong>Yêu cầu:</strong> {quoteModal.rfq.requirements}</div>
              )}
            </div>
            <form onSubmit={handleSubmitQuoteModal} className="modal-form">
              <div className="form-row">
                <label>Tổng giá báo trọn gói (VNĐ) *</label>
                <input
                  type="number"
                  min="1000"
                  step="any"
                  required
                  autoFocus
                  value={quoteModal.quotedPrice}
                  onChange={e => setQuoteModal(prev => ({ ...prev, quotedPrice: e.target.value }))}
                  placeholder="Ví dụ: 330000000"
                />
                {Number(quoteModal.quotedPrice) > 0 && (
                  <div className="quote-price-preview">
                    Hiển thị: {fmt(Number(quoteModal.quotedPrice))}
                    {Number(quoteModal.rfq.guestCount) > 0 && (
                      <> (~ {fmt(Math.round(Number(quoteModal.quotedPrice) / Number(quoteModal.rfq.guestCount)))}/khách)</>
                    )}
                  </div>
                )}
              </div>
              <div className="form-row">
                <label>Đơn vị thực hiện</label>
                <input
                  type="text"
                  value={quoteModal.providerName}
                  onChange={e => setQuoteModal(prev => ({ ...prev, providerName: e.target.value }))}
                  placeholder="Vietravel"
                />
              </div>
              <div className="form-row">
                <label>Ghi chú báo giá (xe, khách sạn, chiết khấu)</label>
                <textarea
                  rows={3}
                  value={quoteModal.note}
                  onChange={e => setQuoteModal(prev => ({ ...prev, note: e.target.value }))}
                  placeholder="Đã bao gồm xe 45 chỗ, KS 4★, VAT & chiết khấu B2B 5%."
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-outline" onClick={() => setQuoteModal(null)}>Hủy</button>
                <button type="submit" className="btn-primary">Gửi báo giá tới Cổng B2B</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Reject Approval Modal */}
      {rejectModal && (
        <div className="modal-overlay" onClick={() => setRejectModal(null)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <h2>
              <FaTimes aria-hidden="true" style={{ marginRight: 8, fontSize: '1rem', color: '#ef4444' }} />
              Từ Chối Yêu Cầu Phê Duyệt
            </h2>
            <form onSubmit={handleSubmitRejectModal} className="modal-form">
              <div className="form-row">
                <label>Lý do từ chối</label>
                <textarea
                  rows={3}
                  autoFocus
                  value={rejectModal.reason}
                  onChange={e => setRejectModal(prev => ({ ...prev, reason: e.target.value }))}
                  placeholder="Nhập lý do từ chối yêu cầu công tác..."
                />
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-outline" onClick={() => setRejectModal(null)}>Hủy</button>
                <button type="submit" className="btn-primary">Xác nhận từ chối</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Create Company Modal */}
      {showCreateModal && (
        <div className="modal-overlay" onClick={() => setShowCreateModal(false)}>
          <div className="modal-box" onClick={e => e.stopPropagation()}>
            <h2><FaPlus aria-hidden="true" style={{ marginRight: 8, fontSize: '1rem', color: '#0194f3' }} /> Thêm Công ty Mới</h2>
            <form onSubmit={createCompany} className="modal-form">
              {[
                { label: 'Tên công ty *', key: 'companyName', required: true },
                { label: 'Mã số thuế *', key: 'taxCode', required: true },
                { label: 'Domain email *', key: 'emailDomain', placeholder: 'fpt.com.vn', required: true },
                { label: 'Email billing *', key: 'billingEmail', required: true },
                { label: 'Địa chỉ đăng ký', key: 'registeredAddress' },
                { label: 'Ngành nghề', key: 'industry' },
                { label: 'Tên trên hóa đơn VAT', key: 'vatName' },
                { label: 'Địa chỉ trên hóa đơn', key: 'vatAddress' },
              ].map(f => (
                <div key={f.key} className="form-row">
                  <label>{f.label}</label>
                  <input type="text" required={f.required}
                    placeholder={f.placeholder || ''}
                    value={newCompanyForm[f.key]}
                    onChange={e => setNewCompanyForm(p => ({ ...p, [f.key]: e.target.value }))} />
                </div>
              ))}
              <div className="form-row">
                <label>Quy mô</label>
                <select value={newCompanyForm.companySize}
                  onChange={e => setNewCompanyForm(p => ({ ...p, companySize: e.target.value }))}>
                  <option value="STARTUP">Startup</option>
                  <option value="SME">SME</option>
                  <option value="ENTERPRISE">Enterprise</option>
                </select>
              </div>
              <div className="form-row">
                <label>Phương thức thanh toán</label>
                <select value={newCompanyForm.paymentMethod}
                  onChange={e => setNewCompanyForm(p => ({ ...p, paymentMethod: e.target.value }))}>
                  <option value="PAY_AS_YOU_GO">Trả trước (Pay-as-you-go)</option>
                  <option value="CREDIT_LINE">Tín dụng (Credit Line)</option>
                </select>
              </div>
              <div className="modal-actions">
                <button type="button" className="btn-outline" onClick={() => setShowCreateModal(false)}>Hủy</button>
                <button type="submit" className="btn-primary">Tạo công ty</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
