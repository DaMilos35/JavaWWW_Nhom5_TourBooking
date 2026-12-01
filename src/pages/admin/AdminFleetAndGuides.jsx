import React, { useState } from 'react';
import { FaBus, FaUserTie, FaPhone, FaIdBadge, FaSearch, FaCheckCircle, FaTools, FaMapMarkedAlt, FaBuilding } from 'react-icons/fa';
import { toast } from 'react-toastify';

const INITIAL_STAFF = [
  { id: 'NV-HDV-001', name: 'Nguyễn Minh Tuấn', role: 'HDV Nội Địa', phone: '0909 123 456', license: 'THE-HDV-791042', status: 'READY', exp: '6 năm', ownerType: 'PARTNER', ownerName: 'Vietravel' },
  { id: 'NV-HDV-002', name: 'Trần Hoàng Long', role: 'HDV Quốc Tế', phone: '0918 456 789', license: 'THE-HDV-792815', status: 'ON_TRIP', exp: '8 năm', ownerType: 'PARTNER', ownerName: 'Saigontourist' },
  { id: 'NV-HDV-003', name: 'Lê Thảo My', role: 'HDV Quốc Tế', phone: '0938 777 221', license: 'THE-HDV-793110', status: 'READY', exp: '5 năm', ownerType: 'PARTNER', ownerName: 'Du Lịch Việt' },
  { id: 'NV-TX-001', name: 'Phạm Văn Hùng', role: 'Tài Xế', phone: '0903 654 321', license: 'GPLX-E-510928', status: 'ON_TRIP', exp: '11 năm', ownerType: 'THIRD_PARTY', ownerName: 'Vận Tải Phương Trang (Bên thứ 3)' },
  { id: 'NV-TX-002', name: 'Võ Thành Tâm', role: 'Tài Xế', phone: '0977 881 992', license: 'GPLX-E-291044', status: 'READY', exp: '9 năm', ownerType: 'THIRD_PARTY', ownerName: 'Vận Tải Thành Bưởi (Bên thứ 3)' },
  { id: 'NV-DH-001', name: 'Nguyễn Ngọc Ánh', role: 'Điều Hành', phone: '0902 333 444', license: 'DH-DLV-001', status: 'READY', exp: '4 năm', ownerType: 'PARTNER', ownerName: 'Du Lịch Việt' },
];

const INITIAL_FLEET = [
  { id: 'XE-001', plate: '51B-482.19', type: 'Limousine 29 chỗ', route: 'TP.HCM ↔ Đà Lạt', mapQuery: 'Da Lat, Lam Dong, Vietnam', status: 'READY', driver: 'Võ Thành Tâm', ownerType: 'THIRD_PARTY', ownerName: 'Vận Tải Thành Bưởi (Bên thứ 3)' },
  { id: 'XE-002', plate: '29B-715.08', type: 'Hyundai Universe 45 chỗ', route: 'Hà Nội ↔ Vịnh Hạ Long', mapQuery: 'Ha Long Bay, Quang Ninh, Vietnam', status: 'ON_TRIP', driver: 'Phạm Văn Hùng', ownerType: 'PARTNER', ownerName: 'Vietravel Fleet' },
  { id: 'XE-003', plate: '51B-319.44', type: 'Ford Transit 16 chỗ', route: 'TP.HCM ↔ Cần Thơ', mapQuery: 'Can Tho, Vietnam', status: 'MAINTENANCE', driver: 'Đang bảo dưỡng định kỳ', ownerType: 'THIRD_PARTY', ownerName: 'Vận Tải Phương Trang (Bên thứ 3)' },
];

export default function AdminFleetAndGuides() {
  const [tab, setTab] = useState('FLEET');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [ownerFilter, setOwnerFilter] = useState('ALL');
  const [search, setSearch] = useState('');
  const [staff, setStaff] = useState(INITIAL_STAFF);
  const [fleet, setFleet] = useState(INITIAL_FLEET);
  const [selectedVehicle, setSelectedVehicle] = useState(INITIAL_FLEET[1]);

  const filteredStaff = staff.filter((s) => {
    const matchRole = roleFilter === 'ALL' || s.role === roleFilter;
    const matchOwner = ownerFilter === 'ALL' || s.ownerType === ownerFilter;
    const matchSearch = !search.trim() || `${s.name} ${s.id} ${s.phone} ${s.ownerName}`.toLowerCase().includes(search.toLowerCase());
    return matchRole && matchOwner && matchSearch;
  });

  const filteredFleet = fleet.filter((v) => ownerFilter === 'ALL' || v.ownerType === ownerFilter);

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

  const ownerBadge = (ownerType, ownerName) => (
    <span style={{
      fontSize: '0.72rem', fontWeight: 700, padding: '2px 8px', borderRadius: '6px',
      background: ownerType === 'PARTNER' ? '#e0f2fe' : '#f3e8ff',
      color: ownerType === 'PARTNER' ? '#0369a1' : '#7e22ce',
      display: 'inline-flex', alignItems: 'center', gap: '4px'
    }}>
      <FaBuilding style={{ fontSize: '0.65rem' }} /> {ownerName}
    </span>
  );

  return (
    <div className="admin-page">
      <div className="content-header mb-4" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px' }}>
        <div>
          <h2 style={{ margin: 0, fontWeight: 700, color: '#0f172a' }}>Giám Sát Đội Xe, Lộ Trình & HDV</h2>
          <p style={{ margin: '4px 0 0', color: '#64748b', fontSize: '0.9rem' }}>Liên kết đội xe & nhân sự từ Đối tác Lữ hành và Vận tải Bên thứ 3 — theo dõi lộ trình Google Maps theo hợp đồng</p>
        </div>
        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap' }}>
          <button
            type="button"
            onClick={() => setTab('FLEET')}
            style={{
              padding: '8px 16px', borderRadius: '8px', border: '1px solid #cbd5e1', cursor: 'pointer', fontWeight: 700,
              background: tab === 'FLEET' ? '#0194F3' : '#fff', color: tab === 'FLEET' ? '#fff' : '#334155',
              display: 'inline-flex', alignItems: 'center', gap: '6px'
            }}
          >
            <FaBus /> Đội Xe & Bản đồ ({fleet.length})
          </button>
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
        </div>
      </div>

      {/* Bộ lọc Chủ sở hữu: Đối tác Lữ hành vs Bên thứ 3 */}
      <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', marginBottom: '16px', alignItems: 'center' }}>
        <span style={{ fontSize: '0.82rem', fontWeight: 700, color: '#475569' }}>Đơn vị sở hữu / liên kết:</span>
        {[
          { key: 'ALL', label: 'Tất cả đơn vị' },
          { key: 'PARTNER', label: 'Đối tác Lữ hành (Vietravel / Saigontourist)' },
          { key: 'THIRD_PARTY', label: 'Vận tải Bên Thứ 3 (Phương Trang / Thành Bưởi)' },
        ].map((f) => (
          <button
            key={f.key}
            type="button"
            onClick={() => setOwnerFilter(f.key)}
            style={{
              padding: '6px 12px', borderRadius: '999px', border: '1px solid #cbd5e1', cursor: 'pointer',
              fontSize: '0.78rem', fontWeight: 700,
              background: ownerFilter === f.key ? '#0f172a' : '#fff',
              color: ownerFilter === f.key ? '#fff' : '#475569'
            }}
          >
            {f.label}
          </button>
        ))}
      </div>

      {tab === 'FLEET' && (
        <>
          {/* Bản đồ Google Maps Giám sát di chuyển Đội xe */}
          <div style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '16px', marginBottom: '18px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '10px', marginBottom: '12px' }}>
              <div>
                <h3 style={{ margin: 0, fontSize: '1rem', fontWeight: 800, color: '#0f172a', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <FaMapMarkedAlt style={{ color: '#0194F3' }} /> Bản Đồ Google Maps Tuyến Di Chuyển Đội Xe
                </h3>
                <div style={{ fontSize: '0.8rem', color: '#64748b', marginTop: '2px' }}>
                  Đang theo dõi: <b>{selectedVehicle.plate}</b> ({selectedVehicle.route}) · {selectedVehicle.ownerName}
                </div>
              </div>
              <a
                href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(selectedVehicle.mapQuery)}`}
                target="_blank"
                rel="noopener noreferrer"
                style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0194F3', textDecoration: 'none' }}
              >
                Mở Google Maps ↗
              </a>
            </div>
            <div style={{ borderRadius: '12px', overflow: 'hidden', border: '1px solid #cbd5e1', height: '250px' }}>
              <iframe
                title={`Bản đồ xe ${selectedVehicle.plate}`}
                src={`https://maps.google.com/maps?q=${encodeURIComponent(selectedVehicle.mapQuery)}&t=&z=11&ie=UTF8&iwloc=&output=embed`}
                width="100%"
                height="100%"
                style={{ border: 0 }}
                loading="lazy"
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '16px' }}>
            {filteredFleet.map((v) => {
              const st = statusBadge(v.status);
              const isSelected = selectedVehicle.id === v.id;
              return (
                <div
                  key={v.id}
                  onClick={() => setSelectedVehicle(v)}
                  style={{
                    background: '#fff', borderRadius: '14px', padding: '16px', cursor: 'pointer',
                    border: isSelected ? '2px solid #0194F3' : '1px solid #e2e8f0',
                    boxShadow: '0 2px 10px rgba(15,23,42,0.04)'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontWeight: 800, fontSize: '1.05rem', color: '#0f172a' }}>🚌 {v.plate}</span>
                    <span style={{ background: st.bg, color: st.color, fontSize: '0.74rem', fontWeight: 700, padding: '3px 9px', borderRadius: '999px' }}>{st.label}</span>
                  </div>
                  <div style={{ marginBottom: '8px' }}>{ownerBadge(v.ownerType, v.ownerName)}</div>
                  <div style={{ fontSize: '0.85rem', color: '#334155', marginBottom: '4px' }}>Loại xe: <b>{v.type}</b></div>
                  <div style={{ fontSize: '0.84rem', color: '#475569', marginBottom: '4px' }}>Tuyến chính: <b>{v.route}</b></div>
                  <div style={{ fontSize: '0.82rem', color: '#64748b', marginBottom: '12px' }}>Tài xế phụ trách: <b>{v.driver}</b></div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); setSelectedVehicle(v); }}
                      style={{ flex: 1, padding: '7px 10px', borderRadius: '8px', border: '1px solid #bae6fd', background: '#f0f9ff', color: '#0369a1', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer' }}
                    >
                      Xem trên Map
                    </button>
                    <button
                      type="button"
                      onClick={(e) => { e.stopPropagation(); toggleFleetStatus(v.id); }}
                      style={{ flex: 1, padding: '7px 10px', borderRadius: '8px', border: '1px solid #cbd5e1', background: '#f8fafc', color: '#0f172a', fontWeight: 700, fontSize: '0.8rem', cursor: 'pointer' }}
                    >
                      <FaTools /> {v.status === 'READY' ? 'Bảo trì' : 'Sẵn sàng'}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </>
      )}

      {tab === 'STAFF' && (
        <>
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap', marginBottom: '18px', alignItems: 'center' }}>
            <div style={{ display: 'flex', alignItems: 'center', background: '#fff', border: '1px solid #cbd5e1', borderRadius: '8px', padding: '6px 12px', minWidth: '240px', flex: 1 }}>
              <FaSearch style={{ color: '#94a3b8', marginRight: '8px' }} />
              <input
                type="text"
                value={search}
                onChange={(e) => setSearch(e.target.value)}
                placeholder="Tìm tên nhân sự, mã NV, SĐT, đơn vị..."
                style={{ border: 'none', outline: 'none', width: '100%', fontSize: '0.88rem' }}
              />
            </div>
            {['ALL', 'HDV Nội Địa', 'HDV Quốc Tế', 'Tài Xế', 'Điều Hành'].map((r) => (
              <button
                key={r}
                type="button"
                onClick={() => setRoleFilter(r)}
                style={{
                  padding: '7px 12px', borderRadius: '8px', border: '1px solid #e2e8f0', cursor: 'pointer', fontSize: '0.82rem', fontWeight: 600,
                  background: roleFilter === r ? '#e0f2fe' : '#fff', color: roleFilter === r ? '#0369a1' : '#475569'
                }}
              >
                {r === 'ALL' ? `Tất cả (${staff.length})` : r}
              </button>
            ))}
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(290px, 1fr))', gap: '16px' }}>
            {filteredStaff.map((s) => {
              const st = statusBadge(s.status);
              return (
                <div key={s.id} style={{ background: '#fff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '16px', boxShadow: '0 2px 10px rgba(15,23,42,0.04)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '8px' }}>
                    <div>
                      <div style={{ fontSize: '0.75rem', fontWeight: 700, color: '#0194F3', fontFamily: 'monospace' }}>{s.id} · {s.role}</div>
                      <h4 style={{ margin: '2px 0 0', fontSize: '1.02rem', fontWeight: 700, color: '#0f172a' }}>{s.name}</h4>
                    </div>
                    <span style={{ background: st.bg, color: st.color, fontSize: '0.74rem', fontWeight: 700, padding: '3px 9px', borderRadius: '999px' }}>{st.label}</span>
                  </div>
                  <div style={{ marginBottom: '8px' }}>{ownerBadge(s.ownerType, s.ownerName)}</div>
                  <div style={{ fontSize: '0.83rem', color: '#475569', display: 'flex', flexDirection: 'column', gap: '4px', marginBottom: '12px' }}>
                    <span><FaPhone /> SĐT: <b>{s.phone}</b></span>
                    <span><FaIdBadge /> Chứng chỉ/GPLX: <b>{s.license}</b></span>
                    <span><FaCheckCircle style={{ color: '#10b981' }} /> Kinh nghiệm: <b>{s.exp}</b></span>
                  </div>
                  <button
                    type="button"
                    onClick={() => toggleStaffStatus(s.id)}
                    style={{ width: '100%', padding: '8px', borderRadius: '8px', border: '1px solid #bae6fd', background: '#f0f9ff', color: '#0369a1', fontWeight: 700, fontSize: '0.82rem', cursor: 'pointer' }}
                  >
                    Đổi trạng thái làm việc
                  </button>
                </div>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}
