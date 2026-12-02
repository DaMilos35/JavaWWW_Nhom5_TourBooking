import React, { useEffect, useRef, useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useWishlist } from '../../context/WishlistContext';
import { orderApi } from '../../api/axiosConfig';
import { 
  FaCompass, 
  FaUserCircle, 
  FaSignOutAlt, 
  FaCog, 
  FaShoppingBag, 
  FaBars, 
  FaTimes, 
  FaClipboardList,
  FaShieldAlt,
  FaHeart,
  FaBell,
  FaChevronDown,
  FaCrown,
  FaGem,
  FaMedal,
  FaSearch,
  FaBuilding
} from 'react-icons/fa';
import './Navbar.css';

const Navbar = () => {
  const { user, logout, isStaff, isAdmin } = useAuth();
  const { getTotalItems } = useCart();
  const { savedTours } = useWishlist();
  const navigate = useNavigate();
  const location = useLocation();
  const [openPanel, setOpenPanel] = useState(null);
  const [recentOrders, setRecentOrders] = useState([]);
  const [loadingNotifications, setLoadingNotifications] = useState(false);
  const [notificationError, setNotificationError] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [headerQuery, setHeaderQuery] = useState('');
  const navRef = useRef(null);

  const userRole = String(user?.role || '').replace(/^ROLE_/, '').trim().toUpperCase();
  const canAccessAdmin = (typeof isStaff === 'function' && isStaff()) || (typeof isAdmin === 'function' && isAdmin()) || userRole === 'ADMIN' || userRole === 'PROVIDER';

  useEffect(() => {
    const handlePointerDown = (event) => {
      if (!navRef.current?.contains(event.target)) setOpenPanel(null);
    };
    const handleKeyDown = (event) => {
      if (event.key === 'Escape') setOpenPanel(null);
    };
    document.addEventListener('pointerdown', handlePointerDown);
    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('pointerdown', handlePointerDown);
      document.removeEventListener('keydown', handleKeyDown);
    };
  }, []);

  useEffect(() => {
    setOpenPanel(null);
    setMobileMenuOpen(false);
    const params = new URLSearchParams(location.search);
    setHeaderQuery(params.get('keyword') || '');
  }, [location.pathname, location.search]);

  const loadNotifications = async () => {
    if (!user) return;
    setLoadingNotifications(true);
    setNotificationError(false);
    try {
      const response = await orderApi.getMyOrders();
      setRecentOrders((response.data || []).slice(0, 4));
    } catch {
      setNotificationError(true);
    } finally {
      setLoadingNotifications(false);
    }
  };

  const togglePanel = (panel) => {
    const nextPanel = openPanel === panel ? null : panel;
    setOpenPanel(nextPanel);
    if (panel === 'notifications' && nextPanel) loadNotifications();
  };

  const handleLogout = () => {
    logout();
    navigate('/');
    setOpenPanel(null);
    setMobileMenuOpen(false);
    setRecentOrders([]);
  };

  const getInitial = (name) => {
    return name ? name.charAt(0).toUpperCase() : 'U';
  };

  const getDisplayName = (u) => {
    if (!u) return '';
    if (u.role === 'ADMIN') return 'Quản Trị Viên';
    const name = u.fullName || u.username || '';
    if (name.length > 18) {
      const parts = name.trim().split(/\s+/);
      if (parts.length > 2) return `${parts[0]} ${parts[parts.length - 1]}`;
    }
    return name;
  };

  const totalCartCount = user && getTotalItems ? getTotalItems() : 0;
  const pendingNotifications = user
    ? recentOrders.filter((order) => order.status === 'PENDING').length
    : 0;

  return (
    <header className="dlv-header-shell" ref={navRef}>
      <nav className="navbar">
        <div className="container nav-container">
          {/* Logo thương hiệu + Nhãn OTA */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flexShrink: 0 }}>
            <Link to="/" className="nav-logo" onClick={() => setMobileMenuOpen(false)}>
              <img src="/logo-dulichviet.svg" alt="Du Lịch Việt" style={{ width: '32px', height: '32px', borderRadius: '8px', flexShrink: 0 }} />
              <span>Du Lịch Việt</span>
            </Link>
            <span className="nav-ota-pill">OTA &amp; B2B</span>
          </div>

          {/* Thanh tìm kiếm nhanh trực tiếp trên Header */}
          <form
            className="nav-inline-search"
            onSubmit={(e) => {
              e.preventDefault();
              const q = headerQuery.trim();
              navigate(q ? `/tours?keyword=${encodeURIComponent(q)}` : '/tours');
            }}
          >
            <FaSearch className="nav-inline-search-icon" aria-hidden="true" />
            <input
              type="search"
              placeholder="Tìm điểm đến, tour, khách sạn..."
              aria-label="Tìm nhanh tour trên thanh điều hướng"
              value={headerQuery}
              onChange={(e) => setHeaderQuery(e.target.value)}
            />
            <button type="submit" className="nav-inline-search-btn">
              Tìm tour
            </button>
          </form>

          {/* Liên kết điều hướng chính trên máy tính */}
          <ul className="nav-links">
            <li>
              <Link to="/" className={location.pathname === '/' ? 'active' : ''}>
                Trang Chủ
              </Link>
            </li>
            <li>
              <Link to="/tours" className={location.pathname.startsWith('/tours') ? 'active' : ''}>
                Khám Phá Tour
              </Link>
            </li>
            {user && (
              <li>
                <Link to="/wishlist" className={location.pathname === '/wishlist' ? 'active' : ''}>
                  Đã lưu ({savedTours.length})
                </Link>
              </li>
            )}
          </ul>

        {/* Các nút chức năng bên phải */}
        <div className="nav-right">
          {/* Nút vào nhanh trang Quản Trị dành cho Admin và Đối Tác */}
          {canAccessAdmin && (
            <Link 
              to="/admin" 
              className="btn btn-outline admin-quick-btn"
            >
              <FaShieldAlt /> Quản Trị
            </Link>
          )}

          {/* Nút Đơn & Cọc đính riêng ở góc phải (giống Admin) */}
          {user && (
            <Link
              to={(user.accountType === 'ENTERPRISE' || (user.username || '').includes('corp')) ? '/b2b-portal' : '/my-orders'}
              className="btn btn-outline admin-quick-btn"
            >
              <FaBuilding /> Đơn &amp; Cọc
            </Link>
          )}

          {/* Giỏ hàng (chỉ hiển thị số lượng của user đang đăng nhập) */}
          {user && (
            <Link to="/cart" className="btn-cart-nav" aria-label="Giỏ hàng">
              <FaShoppingBag />
              {totalCartCount > 0 && (
                <span className="cart-badge">{totalCartCount}</span>
              )}
            </Link>
          )}

          {/* Chuông thông báo trạng thái đơn */}
          <div className="nav-popover-container">
            <button
              type="button"
              className="nav-icon-btn notification-trigger"
              aria-label="Trạng thái đơn hàng"
              aria-expanded={openPanel === 'notifications'}
              onClick={() => togglePanel('notifications')}
            >
              <FaBell />
              {pendingNotifications > 0 && <span className="notification-badge">{pendingNotifications}</span>}
            </button>
            {openPanel === 'notifications' && (
              <section className="nav-popover notification-popover" aria-label="Trạng thái đơn gần đây">
                <div className="popover-heading">
                  <h3>Trạng thái đơn gần đây</h3>
                  {user && <button type="button" onClick={loadNotifications} className="btn-refresh-pop">Làm mới</button>}
                </div>
                {!user ? (
                  <div className="popover-empty">
                    <p>Đăng nhập để xem các đơn đặt tour của bạn.</p>
                    <Link to="/login" className="btn btn-primary btn-sm mt-2" onClick={() => setOpenPanel(null)}>Đăng nhập ngay</Link>
                  </div>
                ) : loadingNotifications ? (
                  <p className="popover-empty">Đang tải đơn đặt…</p>
                ) : notificationError ? (
                  <div className="popover-empty">
                    <p>Không thể tải trạng thái đơn.</p>
                    <button type="button" onClick={loadNotifications} className="btn-refresh-pop">Thử lại</button>
                  </div>
                ) : recentOrders.length ? (
                  <ul className="notification-list">
                    {recentOrders.map((order) => (
                      <li key={order.id}>
                        <Link to="/my-orders" onClick={() => setOpenPanel(null)}>
                          <span className={`notification-status status-${String(order.status).toLowerCase()}`} />
                          <span>
                            <strong>Đơn #{order.id}</strong>
                            <small>
                              {order.status === 'PENDING' ? 'Đang chờ xác nhận'
                                : order.status === 'CONFIRMED' ? 'Đã xác nhận'
                                  : order.status === 'CANCELLED' ? 'Đã hủy'
                                    : order.status === 'COMPLETED' ? 'Đã hoàn thành' : order.status}
                            </small>
                          </span>
                        </Link>
                      </li>
                    ))}
                  </ul>
                ) : (
                  <p className="popover-empty">Bạn chưa có đơn đặt tour nào.</p>
                )}
                {user && <Link className="popover-footer-link" to="/my-orders" onClick={() => setOpenPanel(null)}>Mở lịch sử đơn hàng</Link>}
              </section>
            )}
          </div>

          {/* Menu người dùng khi đã đăng nhập */}
          {user ? (
            <div className="user-menu-container">
              <button
                type="button"
                className="user-btn"
                onClick={() => togglePanel('account')}
                aria-expanded={openPanel === 'account'}
                aria-haspopup="true"
              >
                <div className="user-avatar">{getInitial(user.fullName || user.username)}</div>
                <span className="user-name" title={user.fullName || user.username}>{getDisplayName(user)}</span>
                {user.role === 'CUSTOMER' && (
                  <span
                    style={{
                      fontSize: '0.7rem',
                      fontWeight: 800,
                      padding: '2px 7px',
                      borderRadius: '999px',
                      background: (user.accountType === 'ENTERPRISE' || user.username === 'fpt_corp') ? '#f3e8ff' : '#e0f2fe',
                      color: (user.accountType === 'ENTERPRISE' || user.username === 'fpt_corp') ? '#7e22ce' : '#0369a1',
                      border: `1px solid ${(user.accountType === 'ENTERPRISE' || user.username === 'fpt_corp') ? '#d8b4fe' : '#bae6fd'}`,
                      whiteSpace: 'nowrap',
                      flexShrink: 0
                    }}
                  >
                    {(user.accountType === 'ENTERPRISE' || user.username === 'fpt_corp') ? 'Doanh nghiệp B2B' : 'Cá nhân'}
                  </span>
                )}
                {user.membershipTier && user.membershipTier !== 'STANDARD' && (
                  <span className="user-tier-badge" style={{
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '4px',
                    fontSize: '0.72rem',
                    fontWeight: 800,
                    padding: '3px 8px',
                    borderRadius: '12px',
                    background: user.membershipTier === 'VIP_PLATINUM' ? 'linear-gradient(135deg, #4338ca, #6366f1)' :
                                user.membershipTier === 'DIAMOND' ? 'linear-gradient(135deg, #0284c7, #38bdf8)' :
                                'linear-gradient(135deg, #b45309, #f59e0b)',
                    color: '#ffffff',
                    marginLeft: '4px',
                    letterSpacing: '0.04em',
                    textTransform: 'uppercase',
                    boxShadow: '0 2px 6px rgba(0,0,0,0.15)',
                    whiteSpace: 'nowrap',
                    flexShrink: 0
                  }}>
                    {user.membershipTier === 'VIP_PLATINUM' ? (
                      <><FaCrown aria-hidden="true" style={{ fontSize: '0.75rem' }} /> VIP</>
                    ) : user.membershipTier === 'DIAMOND' ? (
                      <><FaGem aria-hidden="true" style={{ fontSize: '0.75rem' }} /> Kim Cương</>
                    ) : (
                      <><FaMedal aria-hidden="true" style={{ fontSize: '0.75rem' }} /> Vàng</>
                    )}
                  </span>
                )}
                <FaChevronDown className="nav-chevron" />
              </button>
              
              {openPanel === 'account' && (
                <div className="dropdown-menu" role="menu">
                  {canAccessAdmin && (
                    <Link to="/admin" className="dropdown-item" role="menuitem" onClick={() => setOpenPanel(null)}>
                      <FaCog /> <span>Trang Quản Trị Hệ Thống</span>
                    </Link>
                  )}
                  {(canAccessAdmin || user.accountType === 'ENTERPRISE' || (user.username || '').includes('corp')) && (
                    <Link to="/b2b-portal" className="dropdown-item" role="menuitem" onClick={() => setOpenPanel(null)}>
                      <FaBuilding /> <span>Cổng Điều Khiển B2B</span>
                    </Link>
                  )}
                  <Link
                    to={(user.accountType === 'ENTERPRISE' || (user.username || '').includes('corp')) ? '/b2b-portal' : '/my-orders'}
                    className="dropdown-item"
                    role="menuitem"
                    onClick={() => setOpenPanel(null)}
                  >
                    <FaClipboardList /> <span>Lịch Sử Đặt Tour</span>
                  </Link>
                  <Link to="/wishlist" className="dropdown-item" role="menuitem" onClick={() => setOpenPanel(null)}>
                    <FaHeart /> <span>Tour đã lưu ({savedTours.length})</span>
                  </Link>
                  <Link to="/settings" className="dropdown-item" role="menuitem" onClick={() => setOpenPanel(null)}>
                    <FaUserCircle /> <span>Cài đặt tài khoản</span>
                  </Link>
                  
                  <div className="dropdown-divider"></div>
                  <button 
                    className="dropdown-item logout-item"
                    role="menuitem"
                    onClick={handleLogout}
                  >
                    <FaSignOutAlt /> 
                    <span>Đăng Xuất</span>
                  </button>
                </div>
              )}
            </div>
          ) : (
            <div className="auth-btns-nav">
              <Link to="/login" className="btn btn-outline">Đăng Nhập</Link>
              <Link to="/register" className="btn btn-primary">Đăng Ký</Link>
            </div>
          )}

          {/* Nút Hamburger menu trên di động */}
          <button 
            className="mobile-toggle-btn"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            aria-label={mobileMenuOpen ? 'Đóng menu' : 'Mở menu'}
            aria-expanded={mobileMenuOpen}
            aria-controls="mobile-navigation"
          >
            {mobileMenuOpen ? <FaTimes /> : <FaBars />}
          </button>
        </div>
      </div>

      {/* Menu dạng trượt (Drawer) trên điện thoại */}
      {mobileMenuOpen && (
        <div className="mobile-nav-drawer" id="mobile-navigation">
          <ul className="mobile-nav-links">
            <li>
              <Link to="/" onClick={() => setMobileMenuOpen(false)}>Trang Chủ</Link>
            </li>
            <li>
              <Link to="/tours" onClick={() => setMobileMenuOpen(false)}>Khám Phá Tour</Link>
            </li>
            <li>
              <Link to="/help" onClick={() => setMobileMenuOpen(false)}>Trung tâm trợ giúp</Link>
            </li>
            {user ? (
              <>
                <li>
                  <Link to="/wishlist" onClick={() => setMobileMenuOpen(false)}>Tour đã lưu ({savedTours.length})</Link>
                </li>
                {canAccessAdmin && (
                  <li>
                    <Link to="/admin" onClick={() => setMobileMenuOpen(false)} style={{ color: 'var(--accent-blue)', fontWeight: 700 }}>
                      <FaCog /> Trang Quản Trị Hệ Thống
                    </Link>
                  </li>
                )}
                <li>
                  <Link to="/my-orders" onClick={() => setMobileMenuOpen(false)}>Lịch Sử Đặt Tour</Link>
                </li>
                <li>
                  <Link to="/settings" onClick={() => setMobileMenuOpen(false)}>Cài đặt tài khoản</Link>
                </li>
                <li>
                  <button onClick={handleLogout} className="mobile-logout-btn">
                    <FaSignOutAlt /> Đăng Xuất ({user.username})
                  </button>
                </li>
              </>
            ) : (
              <li className="mobile-auth-actions">
                <Link to="/login" className="btn btn-outline" onClick={() => setMobileMenuOpen(false)}>Đăng Nhập</Link>
                <Link to="/register" className="btn btn-primary" onClick={() => setMobileMenuOpen(false)}>Đăng Ký</Link>
              </li>
            )}
          </ul>
        </div>
      )}
    </nav>

    {/* Hàng 2: Thanh Danh mục nhanh + Hotline B2B (ẩn trên /tours để tránh trùng thanh chủ đề) */}
    {!location.pathname.startsWith('/tours') && (
      <div className="nav-substrip">
        <div className="container nav-substrip-inner">
          <div className="nav-substrip-pills">
            <Link to="/tours" className={`sub-pill ${location.pathname === '/tours' && !location.search ? 'active' : ''}`}>Tất cả Tour (83)</Link>
            <Link to="/tours?category=1" className={`sub-pill ${location.search.includes('category=1') ? 'active' : ''}`}>Biển Đảo 4★–5★</Link>
            <Link to="/tours?category=6" className={`sub-pill ${location.search.includes('category=6') ? 'active' : ''}`}>Du Thuyền Hạ Long</Link>
            <Link to="/tours?category=2" className={`sub-pill ${location.search.includes('category=2') ? 'active' : ''}`}>Tây Bắc &amp; Sa Pa</Link>
            <Link to="/tours?category=8" className={`sub-pill ${location.search.includes('category=8') ? 'active' : ''}`}>Quốc Tế Chọn Lọc</Link>
          </div>
          <div className="nav-substrip-hotline">
            <span className="live-dot" /> Hỗ trợ Đoàn B2B &amp; Đặt cọc 30% · Hotline: <b>1900 1177</b>
          </div>
        </div>
      </div>
    )}

    {/* Hàng 3: Banner Quảng Cáo Deal Tour Khởi Hành Nổi Bật (Marquee) */}
    <div className="nav-deal-ticker">
      <div className="container nav-deal-banner-wrap">
        <span className="nav-deal-promo-tag">🔥 SIÊU SALE HÈ 2026</span>
        <div className="nav-deal-marquee">
          <div className="nav-deal-ticker-inner">
            <Link to="/tours?keyword=Ph%C3%BA%20Qu%E1%BB%91c" className="ticker-item">
              <span className="t-dot" /> Phú Quốc 3N2Đ <b>5.650.000đ</b> <span className="t-badge">-18%</span>
            </Link>
            <Link to="/tours?keyword=%C4%90%C3%A0%20N%E1%BA%B5ng" className="ticker-item">
              <span className="t-dot" /> Đà Nẵng - Bà Nà 4N3Đ <b>4.890.000đ</b> <span className="t-badge">-17%</span>
            </Link>
            <Link to="/tours?keyword=H%E1%BA%A1%20Long" className="ticker-item">
              <span className="t-dot" /> Du Thuyền Hạ Long 5★ <b>4.290.000đ</b> <span className="t-badge blue">Cọc 30%</span>
            </Link>
            <Link to="/tours?keyword=Nh%E1%BA%ADt%20B%E1%BA%A3n" className="ticker-item">
              <span className="t-dot" /> Nhật Bản Tokyo - Phú Sĩ <b>29.900.000đ</b> <span className="t-badge">Visa trọn gói</span>
            </Link>
            <Link to="/tours?keyword=%C4%90%C3%A0i%20Loan" className="ticker-item">
              <span className="t-dot" /> Đài Loan Đài Bắc - Cửu Phần <b>14.990.000đ</b> <span className="t-badge">Mới</span>
            </Link>
            <Link to="/tours?keyword=Ch%C3%A2u%20%C3%82u" className="ticker-item">
              <span className="t-dot" /> Châu Âu 4 Nước 10N9Đ <b>68.900.000đ</b> <span className="t-badge blue">BH 1 Tỷ</span>
            </Link>
          </div>
        </div>
        <Link to="/tours" className="nav-deal-cta">Săn Deal Ngay →</Link>
      </div>
    </div>
  </header>
  );
};

export default Navbar;
