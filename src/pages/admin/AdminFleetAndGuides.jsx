import React, { useState } from 'react';
import { FaBus, FaUserTie, FaPhone, FaIdBadge, FaSearch, FaCheckCircle, FaTools } from 'react-icons/fa';
import { toast } from 'react-toastify';

const INITIAL_STAFF = [
  { id: 'NV-HDV-001', name: 'Nguyễn Minh Tuấn', role: 'HDV Nội Địa', phone: '0909 123 456', license: 'THE-HDV-791042', status: 'READY', exp: '6 năm' },
  { id: 'NV-HDV-002', name: 'Trần Hoàng Long', role: 'HDV Quốc Tế', phone: '0918 456 789', license: 'THE-HDV-792815', status: 'ON_TRIP', exp: '8 năm' },
  { id: 'NV-HDV-003', name: 'Lê Thảo My', role: 'HDV Quốc Tế', phone: '0938 777 221', license: 'THE-HDV-793110', status: 'READY', exp: '5 năm' },
  { id: 'NV-TX-001', name: 'Phạm Văn Hùng', role: 'Tài Xế', phone: '0903 654 321', license: 'GPLX-E-510928', status: 'ON_TRIP', exp: '11 năm' },
  { id: 'NV-TX-002', name: 'Võ Thành Tâm', role: 'Tài Xế', phone: '0977 881 992', license: 'GPLX-E-291044', status: 'READY', exp: '9 năm' },
  { id: 'NV-DH-001', name: 'Nguyễn Ngọc Ánh', role: 'Điều Hành', phone: '0902 333 444', license: 'DH-DLV-001', status: 'READY', exp: '4 năm' },
];

const INITIAL_FLEET = [
  { id: 'XE-001', plate: '51B-482.19', type: 'Limousine 29 chỗ', route: 'TP.HCM ↔ Đà Lạt / Phan Thiết', status: 'READY', driver: 'Võ Thành Tâm' },
  { id: 'XE-002', plate: '29B-715.08', type: 'Hyundai Universe 45 chỗ', route: 'Hà Nội ↔ Hạ Long / Sa Pa', status: 'ON_TRIP', driver: 'Phạm Văn Hùng' },
  { id: 'XE-003', plate: '51B-319.44', type: 'Ford Transit 16 chỗ', route: 'TP.HCM ↔ Vũng Tàu / Cần Thơ', status: 'MAINTENANCE', driver: 'Đang bảo dưỡng định kỳ' },
];

export default function AdminFleetAndGuides() {
  const [tab, setTab] = useState('STAFF');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [staff, setStaff] = useState(INITIAL_STAFF);
  const [fleet, setFleet] = useState(INITIAL_FLEET);

  const filteredStaff = staff.filter((s) => {
    const matchRole = roleFilter === 'ALL' || s.role === roleFilter;
    const matchSearch = !search.trim() || `${s.name} ${s.id} ${s.phone}`.toLowerCase().includes(search.toLowerCase());
    return matchRole && matchSearch;
  });

  const toggleStaffStatus = (id) => {
    setStaff((prev) => prev.map((s) => {
      if (s.id !== id) return s;
      const next = s.status === 'READY' ? 'ON_TRIP' : s.status === 'ON_TRIP' ? 'LEAVE' : 'READY';
      toast.success(`Đã cập nhật trạng thái ${s.name}`);
      return { ...s, status: next };
    }));
  };

  const toggleFleetStatus = (id) => {
    setFleet((prev) => prev.map((v) => {
      if (v.id !== id) return v;
      const next = v.status === 'READY' ? 'MAINTENANCE' : 'READY';
      toast.success(`Đã cập nhật trạng thái xe ${v.plate}`);
      return { ...v, status: next };
    }));
  };

  const statusBadge = (status) => {
    if (status === 'READY') return { label: 'Sẵn sàng', bg: '#dcfce7', color: '#15803d' };
    if (status === 'ON_TRIP') return { label: 'Đang chạy đoàn', bg: '#dbeafe', color: '#1d4ed8' };
    return { label: status === 'MAINTENANCE' ? 'Bảo trì' : 'Nghỉ phép', bg: '#fef3c7', color: '#b45309' };
  };

  return (
    <div className="admin-page">
      <div className="content-header mb-4" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ margin: 0, fontWeight: 700, color: '#0f172a' }}>Đội Xe & Hướng Dẫn Viên</h2>
          <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '0.9rem' }}>Quản lý nhân sự dẫn đoàn, tài xế và phương tiện phục vụ điều phối hợp đồng HD-DDMMYYYY-XXX</p>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            type="button"
            onClick={() => setTab('STAFF')}
            style={{
              padding: '8px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', cursor: 'pointer', fontWeight: 700,
              background: tab === 'STAFF' ? '#0194F3' : '#fff', color: tab === 'STAFF' ? '#fff' : '#334155',
              display: 'inline-flex', alignItems: 'center', gap: '6px'
            }}
          >
            <FaUserTie /> Nhân sự & HDV ({staff.length})
          </button>
          <button
            type="button"
            onClick={() => setTab('FLEET')}
            style={{
              padding: '8px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', cursor: 'pointer', fontWeight: 700,
              background: tab === 'FLEET' ? '#0194F3' : '#fff', color: tab === 'FLEET' ? '#fff' : '#334155',
              display: 'inline-flex', alignItems: 'center', gap: '6px'
            }}
          >
            <FaBus /> Đội Xe Du Lịch ({fleet.length})
          </button>
        </div>
      </div>

      {tab === 'STAFF' ? (
        <>
          <div style={{ display: 'flex', justifyContent: 'space-between', flexWrap: 'wrap', gap: '10px', marginBottom: '16px' }}>
            <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
              {['ALL', 'HDV Nội Địa', 'HDV Quốc Tế', 'Tài Xế', 'Điều Hành'].map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setRoleFilter(r)}
                  style={{
                    padding: '6px 12px', borderRadius: '999px', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer',
                    border: roleFilter === r ? '1.5px solid #0194F3' : '1px solid #cbd5e1',
                    background: roleFilter === r ? '#eff6ff' : '#fff', color: roleFilter === r ? '#0194F3' : '#475569'
                  }}
                >
                  {r === 'ALL' ? `Tất cả (${staff.length})` : r}
                </button>
              ))}
            </div>
            <div style={{ position: 'relative', minWidth: '240px' }}>
              <FaSearch style={{ position: 'absolute', left: '10px', top: '50%', transform: 'translateY(-50%)', color: '#94a3b8' }} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm mã NV, họ tên, SĐT..."
                style={{ width: '100%', padding: '7px 12px 7px 32px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(280px, 1fr))', gap: '14px' }}>
            {filteredStaff.map((s) => {
              const st = statusBadge(s.status);
              return (
                <div key={s.id} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '16px', boxShadow: '0 2px 6px rgba(15,23,42,0.04)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                    <span style={{ background: '#f1f5f9', color: '#0f172a', fontWeight: 700, fontSize: '0.76rem', padding: '3px 8px', borderRadius: '6px' }}>{s.id}</span>
                    <span style={{ background: st.bg, color: st.color, fontWeight: 700, fontSize: '0.75rem', padding: '3px 9px', borderRadius: '999px' }}>{st.label}</span>
                  </div>
                  <h4 style={{ margin: '0 0 4px', fontSize: '1.02rem', fontWeight: 700, color: '#0f172a' }}>{s.name}</h4>
                  <div style={{ fontSize: '0.82rem', color: '#0194F3', fontWeight: 700, marginBottom: '10px' }}>{s.role} · Kinh nghiệm {s.exp}</div>
                  <div style={{ fontSize: '0.83rem', color: '#475569', display: 'grid', gap: '4px', marginBottom: '12px' }}>
                    <span><FaPhone /> {s.phone}</span>
                    <span><FaIdBadge /> Chứng chỉ: <b>{s.license}</b></span>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleStaffStatus(s.id)}
                    style={{ width: '100%', padding: '7px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#f8fafc', fontWeight: 600, fontSize: '0.82rem', cursor: 'pointer' }}
                  >
                    Đổi trạng thái làm việc
                  </button>
                </div>
              );
            })}
          </div>
        </>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(290px, 1fr))', gap: '14px' }}>
          {fleet.map((v) => {
            const st = statusBadge(v.status);
            return (
              <div key={v.id} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '18px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                  <span style={{ fontWeight: 800, color: '#0f172a', fontSize: '1.05rem' }}>🚌 {v.plate}</span>
                  <span style={{ background: st.bg, color: st.color, fontWeight: 700, fontSize: '0.75rem', padding: '3px 9px', borderRadius: '999px' }}>{st.label}</span>
                </div>
                <div style={{ fontSize: '0.85rem', color: '#334155', display: 'grid', gap: '6px', marginBottom: '14px' }}>
                  <div><b>Mã xe:</b> {v.id} · {v.type}</div>
                  <div><b>Tuyến chính:</b> {v.route}</div>
                  <div><b>Tài xế phụ trách:</b> {v.driver}</div>
                </div>
                <button
                  type="button"
                  onClick={() => toggleFleetStatus(v.id)}
                  style={{
                    width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #cbd5e1',
                    background: v.status === 'READY' ? '#fff7ed' : '#f0fdf4',
                    color: v.status === 'READY' ? '#c2410c' : '#15803d',
                    fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer',
                    display: 'inline-flex', alignItems: 'center', justifyContent: 'center', gap: '6px'
                  }}
                >
                  {v.status === 'READY' ? <><FaTools /> Chuyển Bảo Trì</> : <><FaCheckCircle /> Kích hoạt Sẵn Sàng</>}
                </button>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
