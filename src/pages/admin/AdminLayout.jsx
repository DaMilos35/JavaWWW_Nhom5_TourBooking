import React, { useState, useEffect } from 'react';
import { Outlet, Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  FaTachometerAlt, 
  FaMapMarkedAlt, 
  FaTags, 
  FaClipboardList, 
  FaUsers, 
  FaBars, 
  FaSignOutAlt, 
  FaCompass, 
  FaBell, 
  FaUserShield,
  FaHome,
  FaBuilding,
  FaHistory,
  FaBus,
  FaCoins
} from 'react-icons/fa';
import { useAuth } from '../../context/AuthContext';
import { adminApi } from '../../api/axiosConfig';
import { b2bEcosystemStore } from '../../utils/b2bEcosystemStore';
import ErrorBoundary from '../../components/common/ErrorBoundary';
import RouteProgressBar from '../../components/common/RouteProgressBar';
import './AdminLayout.css';

const AdminLayout = () => {
  // Mặc định mở trên desktop, thu gọn trên mobile
  const [sidebarOpen, setSidebarOpen] = useState(window.innerWidth > 768);
  const [pendingOrdersCount, setPendingOrdersCount] = useState(0);
  const [b2bAlertCount, setB2bAlertCount] = useState(0);
  const location = useLocation();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const userRole = String(user?.role || '').replace(/^ROLE_/, '').trim().toUpperCase();
  const isProvider = userRole === 'PROVIDER' || userRole.includes('PROVIDER');
  const roleBadgeText = isProvider ? 'Đối Tác Lữ Hành' : 'Quản Trị Viên';

  // Tải số lượng đơn hàng chờ xử lý + yêu cầu B2B/MICE cần Admin/Đối tác duyệt để hiện báo đỏ
  useEffect(() => {
    const fetchAdminAlerts = async () => {
      try {
        const res = await adminApi.getOrders();
        const apiOrders = Array.isArray(res.data) ? res.data : (res.data?.content || []);
        let standaloneOrders = [];
        try {
          standaloneOrders = JSON.parse(localStorage.getItem('dlv_standalone_my_orders') || '[]');
        } catch {}
        const merged = [...(Array.isArray(standaloneOrders) ? standaloneOrders : []), ...(Array.isArray(apiOrders) ? apiOrders : [])];
        const pending = merged.filter((o) => o && (o.status === 'PENDING' || o.status === 'DEPOSITED')).length;
        setPendingOrdersCount(pending);
      } catch {
        setPendingOrdersCount(0);
      }

      try {
        const approvals = b2bEcosystemStore.getApprovals();
        const rfqs = b2bEcosystemStore.getRfqs();
        const pendingApprovals = approvals.filter((a) => a.status === 'PENDING').length;
        const activeRfqs = rfqs.filter((r) => r.status === 'SUBMITTED' || r.status === 'ACCEPTED').length;
        setB2bAlertCount(pendingApprovals + activeRfqs);
      } catch {
        setB2bAlertCount(0);
      }
    };
    fetchAdminAlerts();
  }, [location.pathname, isProvider]);

  // Đóng sidebar khi đổi trang trên màn hình di động
  useEffect(() => {
    if (window.innerWidth <= 768) {
      setSidebarOpen(false);
    }
  }, [location.pathname]);

  useEffect(() => {
    if (isProvider && location.pathname === '/admin') {
      navigate('/admin/tours', { replace: true });
    }
  }, [isProvider, location.pathname, navigate]);

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const allNavItems = [
    { path: '/admin', name: 'Dashboard', icon: <FaTachometerAlt /> },
    { path: '/admin/tours', name: 'Quản Lý Tour', icon: <FaMapMarkedAlt /> },
    { path: '/admin/categories', name: 'Danh Mục', icon: <FaTags /> },
    { 
      path: '/admin/orders', 
      name: 'Đơn Hàng', 
      icon: <FaClipboardList />, 
      badge: pendingOrdersCount > 0 ? pendingOrdersCount : null 
    },
    { path: '/admin/users', name: 'Khách Hàng', icon: <FaUsers /> },
    {
      path: '/admin/b2b',
      name: 'B2B Doanh Nghiệp',
      icon: <FaBuilding />,
      badge: b2bAlertCount > 0 ? b2bAlertCount : null,
    },
    { path: '/admin/fleet', name: 'Đội Xe & HDV', icon: <FaBus /> },
    { path: '/admin/accounting', name: 'Kế Toán & Đối Soát', icon: <FaCoins /> },
    { path: '/admin/activity-log', name: 'Nhật Ký Hệ Thống', icon: <FaHistory /> },
  ];
  const navItems = isProvider
    ? allNavItems.filter(item => ['/admin/tours', '/admin/b2b', '/admin/fleet', '/admin/accounting'].includes(item.path))
    : allNavItems;

  const getInitial = (name) => name ? name.charAt(0).toUpperCase() : 'A';

  return (
    <div className="admin-wrapper">
      <RouteProgressBar />
      {/* Lớp nền mờ khi mở sidebar trên điện thoại */}
      {sidebarOpen && (
        <div 
          className="admin-sidebar-backdrop" 
          onClick={() => setSidebarOpen(false)} 
        />
      )}

      {/* Thanh điều hướng bên trái (Sidebar) */}
      <aside className={`admin-sidebar ${sidebarOpen ? 'open' : 'closed'}`}>
        <div className="sidebar-brand">
          <Link to={isProvider ? '/admin/tours' : '/admin'}>
            <img src="/logo-dulichviet.svg" alt="Du Lịch Việt" style={{ width: '32px', height: '32px', borderRadius: '8px', flexShrink: 0 }} />
            {sidebarOpen && <span className="brand-text">{isProvider ? 'Portal Đối Tác' : 'Admin Panel'}</span>}
          </Link>
        </div>
        
        <div className="sidebar-menu-label">
          {sidebarOpen ? (isProvider ? 'CỔNG ĐỐI TÁC LỮ HÀNH' : 'QUẢN TRỊ HỆ THỐNG') : '---'}
        </div>

        <nav className="sidebar-nav">
          <ul>
            {navItems.map(item => {
              const isActive = location.pathname === item.path || (item.path !== '/admin' && location.pathname.startsWith(item.path));
              return (
                <li key={item.path} className={isActive ? 'active' : ''}>
                  <Link to={item.path}>
                    <span className="nav-icon">{item.icon}</span>
                    {sidebarOpen && (
                      <div className="nav-text-group" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', width: '100%' }}>
                        <span className="nav-text">{item.name}</span>
                        {item.badge && (
                          <span style={{
                            background: '#ef4444',
                            color: '#fff',
                            fontSize: '0.7rem',
                            fontWeight: 700,
                            padding: '2px 7px',
                            borderRadius: '10px'
                          }}>
                            {item.badge}
                          </span>
                        )}
                      </div>
                    )}
                  </Link>
                </li>
              );
            })}
          </ul>
        </nav>

        {/* User profile badge in sidebar */}
        <div className="sidebar-profile-badge" style={{
          padding: sidebarOpen ? '14px 16px' : '12px 8px',
          borderTop: '1px solid rgba(255, 255, 255, 0.1)',
          marginTop: 'auto',
          display: 'flex',
          alignItems: 'center',
          gap: '10px'
        }}>
          <div className="profile-avatar" style={{ minWidth: '32px', color: isProvider ? '#38bdf8' : '#60a5fa' }}>
            <FaUserShield />
          </div>
          {sidebarOpen && (
            <div className="profile-info" style={{ overflow: 'hidden' }}>
              <div className="profile-name" style={{ fontWeight: 600, fontSize: '0.85rem', color: '#f8fafc', whiteSpace: 'nowrap', textOverflow: 'ellipsis', overflow: 'hidden' }}>
                {user?.fullName || user?.username || (isProvider ? 'Đối Tác' : 'Admin')}
              </div>
              <div className="profile-role" style={{ fontSize: '0.75rem', color: isProvider ? '#38bdf8' : '#94a3b8', fontWeight: 500 }}>
                {roleBadgeText}
              </div>
            </div>
          )}
        </div>

      </aside>

      {/* Khu vực nội dung chính */}
      <div className="admin-main">
        {/* Thanh Header trên cùng */}
        <header className="admin-header">
          <div className="header-left">
            <button 
              className="toggle-btn" 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              title="Đóng / mở menu bên trái"
              aria-label="Toggle Sidebar"
            >
              <FaBars />
            </button>
            <div className="header-page-title" style={{ display: 'flex', alignItems: 'center', gap: '10px', flexWrap: 'wrap', fontWeight: 600, color: '#334155', fontSize: '0.95rem' }}>
              <span>Du Lịch Việt • Bảng Điều Hành</span>
              <span style={{
                background: '#eff6ff',
                color: '#1d4ed8',
                border: '1px solid #bfdbfe',
                borderRadius: '999px',
                padding: '3px 10px',
                fontSize: '0.76rem',
                fontWeight: 700
              }}>
                {isProvider ? `Đối tác: ${user?.fullName || user?.username}` : 'Phạm vi: Toàn quốc (TP.HCM & Hà Nội)'}
              </span>
            </div>
          </div>
          
          <div className="header-right">
            {/* Chuông thông báo đơn hàng chờ xử lý */}
            {!isProvider && (
              <Link
                to="/admin/orders"
                className="icon-btn"
                title={pendingOrdersCount > 0 ? `${pendingOrdersCount} đơn hàng mới đang chờ xử lý` : 'Không có đơn chờ'}
              >
                <FaBell />
                {pendingOrdersCount > 0 && (
                  <span className="badge">{pendingOrdersCount}</span>
                )}
              </Link>
            )}

            {/* Nút quay về trang bán tour */}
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
                fontSize: '0.85rem'
              }}
            >
              <FaHome /> Về Website
            </Link>
            
            {/* Thông tin hồ sơ admin / đối tác */}
            <div className="header-profile">
              <div className="profile-avatar">
                <FaUserShield />
              </div>
              <div className="profile-info">
                <span className="profile-name">{user?.fullName || user?.username || (isProvider ? 'Đối Tác' : 'Admin')}</span>
                <span className="profile-role">{roleBadgeText}</span>
              </div>
              <button onClick={handleLogout} className="logout-btn" title="Đăng xuất khỏi hệ thống">
                <FaSignOutAlt />
              </button>
            </div>
          </div>
        </header>

        {/* Vùng hiển thị các trang con của Admin */}
        <main className="admin-content-area">
          <ErrorBoundary>
            <div key={location.pathname} className="page-transition-wrapper">
              <Outlet />
            </div>
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
