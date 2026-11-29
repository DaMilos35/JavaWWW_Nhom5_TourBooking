import React, { useEffect, useState } from 'react';
import { FaFileExcel, FaPrint, FaBuilding, FaShieldAlt, FaBus } from 'react-icons/fa';
import { adminApi } from '../../api/axiosConfig';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatContractId } from '../../utils/contractDispatch';
import { downloadCsv, formatCsvDateTime, formatCsvMoney } from '../../utils/csvExport';
import { getPromoAdRevenueSummary, PROMO_BANNER_EVENT } from '../../utils/promoBannerStore';

export default function AdminAccounting() {
  const { user } = useAuth();
  const isProvider = String(user?.role || '').toUpperCase().includes('PROVIDER');
  const [ledgerView, setLedgerView] = useState(isProvider ? 'PROVIDER' : 'PLATFORM');
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [adRevenue, setAdRevenue] = useState(() => getPromoAdRevenueSummary());

  useEffect(() => {
    const syncAdRev = () => setAdRevenue(getPromoAdRevenueSummary());
    window.addEventListener(PROMO_BANNER_EVENT, syncAdRev);
    window.addEventListener('storage', syncAdRev);
    return () => {
      window.removeEventListener(PROMO_BANNER_EVENT, syncAdRev);
      window.removeEventListener('storage', syncAdRev);
    };
  }, []);

  useEffect(() => {
    const load = async () => {
      try {
        const res = await adminApi.getOrders();
        const list = Array.isArray(res.data) ? res.data : (res.data?.content || []);
        setOrders(list);
      } catch (_) {
        setOrders([]);
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const formatPrice = (v) => new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(Number(v || 0));

  const validOrders = orders.filter((o) => o.status !== 'CANCELLED');
  const gmvTotal = validOrders.reduce((s, o) => s + Number(o.totalAmount || 0), 0);
  const platformFeeTotal = Math.round(gmvTotal * 0.05); // 5% phí sàn Du Lịch Việt
  const vatTotal = Math.round(platformFeeTotal * 0.10); // 10% VAT trên phí sàn
  const thirdPartyTransportTotal = Math.round(gmvTotal * 0.12); // 12% chi phí thuê đội xe bên thứ 3
  const insurancePremiumTotal = Math.round(gmvTotal * 0.015); // 1.5% phí bảo hiểm Bảo Việt / Chubb
  const escrowHeld = validOrders
    .filter((o) => o.paymentStatus !== 'PAID')
    .reduce((s, o) => s + Number(o.depositAmount || Math.round(Number(o.totalAmount || 0) * 0.3)), 0);
  const netDisbursedPartner = Math.max(0, gmvTotal - platformFeeTotal - vatTotal - thirdPartyTransportTotal - insurancePremiumTotal);

  const exportCsv = () => {
    const payLabel = (status) => ({
      PAID: 'Đã thanh toán đủ',
      PARTIALLY_PAID: 'Đã đặt cọc 30%',
      DEPOSIT_PAID: 'Đã đặt cọc 30%',
      UNPAID: 'Chờ thanh toán',
    }[String(status || '').toUpperCase()] || status || 'Chờ thanh toán');

    const rows = validOrders.map((o, idx) => {
      const tot = Number(o.totalAmount || 0);
      const fee = Math.round(tot * 0.05);
      const vat = Math.round(fee * 0.1);
      const fleet = Math.round(tot * 0.12);
      const ins = Math.round(tot * 0.015);
      const net = Math.max(0, tot - fee - vat - fleet - ins);
      return [
        idx + 1,
        formatContractId(o),
        o.fullName || o.contactName || 'Khách hàng',
        formatCsvDateTime(o.orderDate || o.createdAt),
        formatCsvMoney(tot),
        formatCsvMoney(fee),
        formatCsvMoney(vat),
        formatCsvMoney(fleet),
        formatCsvMoney(ins),
        formatCsvMoney(net),
        payLabel(o.paymentStatus),
      ];
    });

    downloadCsv({
      filename: `doi_soat_ke_toan_${ledgerView.toLowerCase()}_${new Date().toISOString().slice(0, 10)}.csv`,
      headers: [
        'STT',
        'Mã Hợp Đồng',
        'Khách Hàng / Doanh Nghiệp',
        'Ngày Đặt',
        'Tổng GMV (VNĐ)',
        'Phí Sàn 5% (VNĐ)',
        'Thuế VAT 10% Phí Sàn (VNĐ)',
        'Vận Tải Bên Thứ 3 - 12% (VNĐ)',
        'Bảo Hiểm - 1.5% (VNĐ)',
        'Thực Trả Đối Tác (VNĐ)',
        'Trạng Thái Thanh Toán',
      ],
      rows,
      summaryRow: [
        '',
        'TỔNG CỘNG',
        `${validOrders.length} hợp đồng hợp lệ`,
        '',
        formatCsvMoney(gmvTotal),
        formatCsvMoney(platformFeeTotal),
        formatCsvMoney(vatTotal),
        formatCsvMoney(thirdPartyTransportTotal),
        formatCsvMoney(insurancePremiumTotal),
        formatCsvMoney(netDisbursedPartner),
        '',
      ],
    });
    toast.success('Đã xuất đầy đủ bảng kê đối soát CSV UTF-8!');
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="admin-page">
      <div className="content-header mb-4" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ margin: 0, fontWeight: 700, color: '#0f172a' }}>
            {isProvider ? 'Đối Soát Doanh Thu Đối Tác Lữ Hành' : 'Kế Toán & Phân Tách Dòng Tiền (3 Chủ Thể)'}
          </h2>
          <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '0.9rem' }}>
            {isProvider
              ? 'Theo dõi doanh thu thực nhận của Đối tác sau trừ phí sàn (5%), vận tải bên thứ 3 & bảo hiểm'
              : 'Phân tách rạch ròi sổ Sàn Du Lịch Việt (Admin), Công nợ Đối tác Lữ hành (Provider) và Vận tải Bên thứ 3 / Bảo hiểm'}
          </p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button type="button" onClick={exportCsv} style={{ padding: '8px 14px', borderRadius: '8px', border: 'none', background: '#16a34a', color: '#fff', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <FaFileExcel /> Xuất CSV
          </button>
          <button type="button" onClick={() => window.print()} style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', color: '#0f172a', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <FaPrint /> In Báo Cáo
          </button>
        </div>
      </div>

      {/* Tab phân tách Sổ Kế Toán theo Chủ thể (Admin thấy cả 3, Provider thấy sổ của Đối tác) */}
      {!isProvider && (
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px' }}>
          {[
            { key: 'PLATFORM', label: '1. Sổ Sàn Du Lịch Việt (Admin)', icon: <FaBuilding /> },
            { key: 'PROVIDER', label: '2. Công nợ Đối tác Lữ hành / KS', icon: <FaBuilding /> },
            { key: 'THIRD_PARTY', label: '3. Vận tải Bên thứ 3 & Bảo hiểm', icon: <FaBus /> },
          ].map((t) => (
            <button
              key={t.key}
              type="button"
              onClick={() => setLedgerView(t.key)}
              style={{
                padding: '8px 14px', borderRadius: '10px', cursor: 'pointer', fontWeight: 700, fontSize: '0.84rem',
                border: ledgerView === t.key ? '2px solid #0194F3' : '1px solid #cbd5e1',
                background: ledgerView === t.key ? '#e0f2fe' : '#fff',
                color: ledgerView === t.key ? '#0369a1' : '#475569',
                display: 'inline-flex', alignItems: 'center', gap: '6px'
              }}
            >
              {t.icon} {t.label}
            </button>
          ))}
        </div>
      )}

      {/* KPI theo từng chủ thể */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '14px', marginBottom: '20px' }}>
        {ledgerView === 'PLATFORM' && (
          <>
            <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '12px', padding: '14px 16px' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#1d4ed8' }}>Doanh thu phí sàn (TK 5113)</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', margin: '6px 0 2px' }}>{formatPrice(platformFeeTotal)}</div>
              <div style={{ fontSize: '0.74rem', color: '#64748b' }}>5% hoa hồng của Du Lịch Việt</div>
            </div>
            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '12px', padding: '14px 16px' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#0f172a' }}>Tổng giá trị giao dịch (GMV)</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', margin: '6px 0 2px' }}>{formatPrice(gmvTotal)}</div>
              <div style={{ fontSize: '0.74rem', color: '#64748b' }}>{validOrders.length} hợp đồng hợp lệ</div>
            </div>
            <div style={{ background: '#fffbeb', border: '1px solid #fde68a', borderRadius: '12px', padding: '14px 16px' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#b45309' }}>Cọc bảo chứng giữ hộ (TK 3388)</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', margin: '6px 0 2px' }}>{formatPrice(escrowHeld)}</div>
              <div style={{ fontSize: '0.74rem', color: '#64748b' }}>Chờ tất toán khi khởi hành</div>
            </div>
            <div style={{ background: '#fdf2f8', border: '1px solid #fbcfe8', borderRadius: '12px', padding: '14px 16px' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#be185d' }}>Thuế GTGT thu hộ (TK 3331)</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', margin: '6px 0 2px' }}>{formatPrice(vatTotal)}</div>
              <div style={{ fontSize: '0.74rem', color: '#64748b' }}>10% trên phí dịch vụ sàn</div>
            </div>
            <div style={{ background: '#fff7ed', border: '1px solid #fed7aa', borderRadius: '12px', padding: '14px 16px' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#c2410c' }}>Doanh thu Quảng cáo Banner</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', margin: '6px 0 2px' }}>{formatPrice(adRevenue.totalRevenue)}</div>
              <div style={{ fontSize: '0.74rem', color: '#64748b' }}>{adRevenue.approvedCount} gói đã duyệt · {adRevenue.pendingCount} chờ duyệt</div>
            </div>
          </>
        )}

        {ledgerView === 'PROVIDER' && (
          <>
            <div style={{ background: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '12px', padding: '14px 16px' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#15803d' }}>Thực nhận Đối tác Tour / KS</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', margin: '6px 0 2px' }}>{formatPrice(netDisbursedPartner)}</div>
              <div style={{ fontSize: '0.74rem', color: '#64748b' }}>Sau trừ phí sàn, VAT, xe & bảo hiểm</div>
            </div>
            <div style={{ background: '#f8fafc', border: '1px solid #cbd5e1', borderRadius: '12px', padding: '14px 16px' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#0f172a' }}>Tổng giá trị Tour Đối tác bán</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', margin: '6px 0 2px' }}>{formatPrice(gmvTotal)}</div>
              <div style={{ fontSize: '0.74rem', color: '#64748b' }}>{validOrders.length} hợp đồng đã ghi nhận</div>
            </div>
            <div style={{ background: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '12px', padding: '14px 16px' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#1d4ed8' }}>Khấu trừ Phí Sàn + VAT</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', margin: '6px 0 2px' }}>{formatPrice(platformFeeTotal + vatTotal)}</div>
              <div style={{ fontSize: '0.74rem', color: '#64748b' }}>Thanh toán cho sàn Du Lịch Việt</div>
            </div>
          </>
        )}

        {ledgerView === 'THIRD_PARTY' && (
          <>
            <div style={{ background: '#faf5ff', border: '1px solid #e9d5ff', borderRadius: '12px', padding: '14px 16px' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#7e22ce' }}>Chi phí Đội xe Bên thứ 3 (12%)</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', margin: '6px 0 2px' }}>{formatPrice(thirdPartyTransportTotal)}</div>
              <div style={{ fontSize: '0.74rem', color: '#64748b' }}>Phương Trang / Thành Bưởi / Xe hợp đồng</div>
            </div>
            <div style={{ background: '#ecfeff', border: '1px solid #a5f3fc', borderRadius: '12px', padding: '14px 16px' }}>
              <div style={{ fontSize: '0.78rem', fontWeight: 700, color: '#0e7490', display: 'flex', alignItems: 'center', gap: '4px' }}><FaShieldAlt /> Phí Bảo Hiểm Du Lịch (1.5%)</div>
              <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', margin: '6px 0 2px' }}>{formatPrice(insurancePremiumTotal)}</div>
              <div style={{ fontSize: '0.74rem', color: '#64748b' }}>Bảo Việt (Nội địa) & Chubb (Quốc tế)</div>
            </div>
          </>
        )}
      </div>

      {/* Bảng đối soát chi tiết từng Hợp đồng */}
      <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '14px', overflow: 'hidden' }}>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '0.86rem' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#475569' }}>
                <th style={{ padding: '12px 14px' }}>Mã Hợp Đồng</th>
                <th style={{ padding: '12px 14px' }}>Khách hàng / Doanh nghiệp</th>
                <th style={{ padding: '12px 14px', textAlign: 'right' }}>Tổng HĐ (GMV)</th>
                <th style={{ padding: '12px 14px', textAlign: 'right' }}>Phí sàn + VAT</th>
                <th style={{ padding: '12px 14px', textAlign: 'right' }}>Xe Bên thứ 3 & BH</th>
                <th style={{ padding: '12px 14px', textAlign: 'right' }}>Thực trả Đối tác</th>
                <th style={{ padding: '12px 14px', textAlign: 'center' }}>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {validOrders.map((o) => {
                const tot = Number(o.totalAmount || 0);
                const feeVat = Math.round(tot * 0.05) + Math.round(tot * 0.05 * 0.1);
                const thirdParty = Math.round(tot * 0.12) + Math.round(tot * 0.015);
                const net = Math.max(0, tot - feeVat - thirdParty);
                return (
                  <tr key={o.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                    <td style={{ padding: '12px 14px', fontWeight: 700, color: '#0284c7', fontFamily: 'monospace' }}>{formatContractId(o)}</td>
                    <td style={{ padding: '12px 14px', fontWeight: 600, color: '#0f172a' }}>{o.fullName || o.contactName || 'Khách đặt tour'}</td>
                    <td style={{ padding: '12px 14px', textAlign: 'right', fontWeight: 700 }}>{formatPrice(tot)}</td>
                    <td style={{ padding: '12px 14px', textAlign: 'right', color: '#1d4ed8' }}>{formatPrice(feeVat)}</td>
                    <td style={{ padding: '12px 14px', textAlign: 'right', color: '#7e22ce' }}>{formatPrice(thirdParty)}</td>
                    <td style={{ padding: '12px 14px', textAlign: 'right', fontWeight: 800, color: '#15803d' }}>{formatPrice(net)}</td>
                    <td style={{ padding: '12px 14px', textAlign: 'center' }}>
                      <span style={{
                        padding: '3px 8px', borderRadius: '999px', fontSize: '0.75rem', fontWeight: 700,
                        background: o.paymentStatus === 'PAID' ? '#dcfce7' : '#fef3c7',
                        color: o.paymentStatus === 'PAID' ? '#15803d' : '#b45309'
                      }}>
                        {o.paymentStatus === 'PAID' ? 'Đã tất toán' : 'Đang giữ cọc'}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
