import React, { useEffect, useState } from 'react';
import { FaFileExcel, FaPrint, FaCoins, FaBalanceScale } from 'react-icons/fa';
import { adminApi } from '../../api/axiosConfig';
import { toast } from 'react-toastify';
import LoadingSpinner from '../../components/common/LoadingSpinner';
import { formatContractId } from '../../utils/contractDispatch';

export default function AdminAccounting() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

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
  const platformFeeTotal = Math.round(gmvTotal * 0.05);
  const vatTotal = Math.round(platformFeeTotal * 0.10);
  const escrowHeld = validOrders
    .filter((o) => o.paymentStatus !== 'PAID')
    .reduce((s, o) => s + Number(o.depositAmount || Math.round(Number(o.totalAmount || 0) * 0.3)), 0);
  const netDisbursed = Math.max(0, gmvTotal - platformFeeTotal - vatTotal - escrowHeld);

  const exportCsv = () => {
    const header = 'MaHopDong,KhachHang,TongGiaTri,PhiSan5Pct,ThueVAT,ThucTraDoiTac,TrangThaiThanhToan\n';
    const rows = validOrders.map((o) => {
      const tot = Number(o.totalAmount || 0);
      const fee = Math.round(tot * 0.05);
      const vat = Math.round(fee * 0.1);
      const net = Math.max(0, tot - fee - vat);
      return `${formatContractId(o)},"${o.fullName || o.contactName || 'Khach'}",${tot},${fee},${vat},${net},${o.paymentStatus || 'UNPAID'}`;
    }).join('\n');
    const blob = new Blob(['\uFEFF' + header + rows], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `doi_soat_ke_toan_${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('Đã xuất bảng kê đối soát CSV UTF-8!');
  };

  if (loading) return <LoadingSpinner />;

  return (
    <div className="admin-page">
      <div className="content-header mb-4" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ margin: 0, fontWeight: 700, color: '#0f172a' }}>Kế Toán & Đối Soát Dòng Tiền</h2>
          <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '0.9rem' }}>Theo dõi doanh thu phí sàn (TK 5113), tiền cọc bảo chứng (TK 3388), VAT (TK 3331) và giải ngân đối tác</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button type="button" onClick={exportCsv} style={{ padding: '8px 14px', borderRadius: '8px', border: 'none', background: '#16a34a', color: '#fff', fontWeight: 700, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <FaFileExcel /> Xuất CSV Kế Toán
          </button>
          <button type="button" onClick={() => window.print()} style={{ padding: '8px 14px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#fff', color: '#0f172a', fontWeight: 600, cursor: 'pointer', display: 'inline-flex', alignItems: 'center', gap: '6px' }}>
            <FaPrint /> In Báo Cáo
          </button>
        </div>
      </div>

      {/* 5 thẻ KPI Kế toán */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(210px, 1fr))', gap: '14px', marginBottom: '20px' }}>
        {[
          { title: 'Doanh thu phí sàn (TK 5113)', val: formatPrice(platformFeeTotal), sub: '5% trên tổng GMV', bg: '#eff6ff', border: '#bfdbfe', color: '#1d4ed8' },
          { title: 'Tổng giá trị GMV', val: formatPrice(gmvTotal), sub: `${validOrders.length} hợp đồng hợp lệ`, bg: '#f8fafc', border: '#cbd5e1', color: '#0f172a' },
          { title: 'Cọc giữ bảo chứng (TK 3388)', val: formatPrice(escrowHeld), sub: 'Chờ tất toán khởi hành', bg: '#fffbeb', border: '#fde68a', color: '#b45309' },
          { title: 'Đã giải ngân Đối tác / KS', val: formatPrice(netDisbursed), sub: 'Sau trừ phí & thuế', bg: '#f0fdf4', border: '#bbf7d0', color: '#15803d' },
          { title: 'Thuế GTGT thu hộ (TK 3331)', val: formatPrice(vatTotal), sub: '10% trên phí dịch vụ', bg: '#fdf2f8', border: '#fbcfe8', color: '#be185d' },
        ].map((k) => (
          <div key={k.title} style={{ background: k.bg, border: `1px solid ${k.border}`, borderRadius: '12px', padding: '14px 16px' }}>
            <div style={{ fontSize: '0.78rem', fontWeight: 700, color: k.color }}>{k.title}</div>
            <div style={{ fontSize: '1.15rem', fontWeight: 800, color: '#0f172a', margin: '6px 0 2px' }}>{k.val}</div>
            <div style={{ fontSize: '0.74rem', color: '#64748b' }}>{k.sub}</div>
          </div>
        ))}
      </div>

      {/* Bảng đối soát theo Mã Hợp Đồng */}
      <div className="admin-card" style={{ background: '#fff', borderRadius: '12px', border: '1px solid #e2e8f0', overflow: 'hidden' }}>
        <div style={{ padding: '14px 18px', borderBottom: '1px solid #e2e8f0', fontWeight: 700, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <FaBalanceScale style={{ color: '#0194F3' }} /> Bảng Đối Soát Dòng Tiền Theo Hợp Đồng ({validOrders.length})
        </div>
        <div style={{ overflowX: 'auto' }}>
          <table style={{ width: '100%', borderCollapse: 'collapse' }}>
            <thead>
              <tr style={{ background: '#f8fafc', borderBottom: '1px solid #e2e8f0', fontSize: '0.84rem', color: '#475569' }}>
                <th style={{ padding: '11px 14px', textAlign: 'left' }}>Mã Hợp Đồng</th>
                <th style={{ padding: '11px 14px', textAlign: 'left' }}>Khách hàng</th>
                <th style={{ padding: '11px 14px', textAlign: 'right' }}>Tổng HĐ</th>
                <th style={{ padding: '11px 14px', textAlign: 'right' }}>Phí sàn (5%)</th>
                <th style={{ padding: '11px 14px', textAlign: 'right' }}>VAT (10%)</th>
                <th style={{ padding: '11px 14px', textAlign: 'right' }}>Thực trả Đối tác</th>
                <th style={{ padding: '11px 14px', textAlign: 'center' }}>Trạng thái</th>
              </tr>
            </thead>
            <tbody>
              {validOrders.length > 0 ? validOrders.map((o) => {
                const tot = Number(o.totalAmount || 0);
                const fee = Math.round(tot * 0.05);
                const vat = Math.round(fee * 0.1);
                const net = Math.max(0, tot - fee - vat);
                return (
                  <tr key={o.id} style={{ borderBottom: '1px solid #f1f5f9', fontSize: '0.86rem' }}>
                    <td style={{ padding: '12px 14px', fontWeight: 700, color: '#0284c7' }}>{formatContractId(o)}</td>
                    <td style={{ padding: '12px 14px', fontWeight: 600 }}>{o.fullName || o.contactName || 'Khách đặt tour'}</td>
                    <td style={{ padding: '12px 14px', textAlign: 'right', fontWeight: 700 }}>{formatPrice(tot)}</td>
                    <td style={{ padding: '12px 14px', textAlign: 'right', color: '#ea580c' }}>{formatPrice(fee)}</td>
                    <td style={{ padding: '12px 14px', textAlign: 'right', color: '#64748b' }}>{formatPrice(vat)}</td>
                    <td style={{ padding: '12px 14px', textAlign: 'right', fontWeight: 700, color: '#15803d' }}>{formatPrice(net)}</td>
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
              }) : (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '32px', color: '#94a3b8' }}>
                    <FaCoins style={{ marginRight: '6px' }} /> Chưa có hợp đồng phát sinh giao dịch
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
