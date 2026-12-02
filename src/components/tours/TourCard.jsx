import React, { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  FaHeart,
  FaMapMarkerAlt,
  FaClock,
  FaShoppingCart,
  FaStar,
  FaPlane,
  FaBus,
  FaShip,
  FaHotel,
  FaBolt,
  FaFire,
  FaBuilding,
  FaCheckCircle,
  FaEye,
  FaCalendarAlt
} from 'react-icons/fa';
import FallbackImage from '../common/FallbackImage';
import TourQuickViewModal from './TourQuickViewModal';
import { useWishlist } from '../../context/WishlistContext';
import { useCart } from '../../context/CartContext';
import { useAuth } from '../../context/AuthContext';
import { toast } from 'react-toastify';
import { getTourImage, formatVehicleChip, formatLocationChip } from '../../utils/tourImages';
import { getProviderInfo } from '../../utils/providerData';
import { isInternationalTour } from '../../utils/travelBusinessRules';
import { formatTourCode, formatPartnerLicense } from '../../utils/contractDispatch';
import { FaGlobeAsia } from 'react-icons/fa';
import './TourCard.css';

const TourCard = ({ tour }) => {
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const { isSaved, toggleSaved } = useWishlist();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const showInternalIds = Boolean(
    user && (
      String(user.role || '').toUpperCase().includes('ADMIN') ||
      String(user.role || '').toUpperCase().includes('PROVIDER') ||
      user.accountType === 'ENTERPRISE' ||
      user.username === 'fpt_corp'
    )
  );
  const navigate = useNavigate();
  const location = useLocation();

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price || 0);
  };

  const categoryName = tour.category?.name || tour.category?.categoryName || tour.categoryName || 'Tour Du Lịch';
  const formatCategoryDisplay = (name) => {
    if (!name) return 'Tour Du Lịch';
    if (name.includes('Trekking & Thám Hiểm')) return 'Trekking & Thám Hiểm';
    if (name.includes('Biển Đảo & Nghỉ Dưỡng')) return 'Biển Đảo & Nghỉ Dưỡng';
    if (name.includes('Miền Bắc & Tây Bắc')) return 'Miền Bắc & Tây Bắc';
    if (name.includes('Di Sản & Văn Hóa')) return 'Di Sản Miền Trung';
    if (name.includes('Cao Nguyên & Đà Lạt')) return 'Cao Nguyên & Đà Lạt';
    if (name.includes('Sông Nước & Miền Tây')) return 'Sông Nước Miền Tây';
    if (name.includes('Du Thuyền Hạng Sang')) return 'Du Thuyền Cao Cấp';
    if (name.includes('Quốc Tế & Châu Á')) return 'Châu Á & Toàn Cầu';
    return name;
  };
  const saved = isSaved(tour);

  const rawSeats = Number(tour?.availableSeats !== undefined ? tour.availableSeats : (tour?.available_seats !== undefined ? tour.available_seats : 6));
  const seats = Math.max(0, rawSeats);
  const isTourActive = tour?.status ? tour.status === 'ACTIVE' : (tour?.isActive === false || tour?.is_active === 0 ? false : true);
  const price = Number(tour.price || 0);
  const originalPrice = Number(tour.originalPrice || tour.original_price || 0);
  const hasDiscount = originalPrice > price;
  const discountPercent = hasDiscount ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;
  const badge = tour.badge || (hasDiscount && discountPercent >= 15 ? 'HOT DEAL' : null);
  const hotelStar = tour.hotelStar || tour.hotel_star;
  const vehicle = tour.vehicle;
  const vehicleText = formatVehicleChip(vehicle);
  const locationText = formatLocationChip(tour.departureLocation);
  const imageUrl = getTourImage(tour);
  const provider = getProviderInfo(tour.providerId || tour.provider_id, tour.providerName || tour.provider?.fullName || tour.provider?.username);

  const getVehicleIcon = (v) => {
    if (!v) return null;
    const lower = v.toLowerCase();
    if (lower.includes('bay') || lower.includes('vietjet') || lower.includes('bamboo') || lower.includes('airlines')) {
      return <FaPlane className="tc-chip-icon" />;
    }
    if (lower.includes('tàu') || lower.includes('du thuyền') || lower.includes('cano') || lower.includes('cruise')) {
      return <FaShip className="tc-chip-icon" />;
    }
    return <FaBus className="tc-chip-icon" />;
  };

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isTourActive) {
      toast.warn('Tour du lịch này hiện đang tạm ẩn / đóng nhận khách');
      return;
    }
    if (!user) {
      toast.info('Vui lòng đăng nhập tài khoản để đặt tour!');
      navigate('/login', { state: { from: location } });
      return;
    }
    if (seats <= 0) {
      toast.warning('Tour này hiện đã hết chỗ nhận khách');
      return;
    }
    addToCart(tour, 1);
  };

  const handleToggleSaved = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!user) {
      toast.info('Vui lòng đăng nhập để lưu tour vào danh sách yêu thích!');
      navigate('/login', { state: { from: location } });
      return;
    }
    toggleSaved(tour);
  };

  return (
    <div className="tour-card-wrap">
      <Link to={`/tours/${tour.id || tour.tourId}`} className="tour-card">
        <div className="tc-img-wrapper">
          <FallbackImage
            src={imageUrl}
            alt={tour.name || tour.tourName}
            className="tc-img"
            loading="lazy"
          />

          {/* Lớp phủ tương phản ảnh */}
          <div className="tc-img-overlay" />

          {/* Huy hiệu khuyến mãi và thời lượng */}
          <div className="tc-badge-container">
            {badge && (
              <span className={`tc-badge tc-marketing-badge ${badge.includes('HOT') ? 'badge-hot' : badge.includes('CHẠY') ? 'badge-bestseller' : 'badge-premium'}`}>
                {badge.includes('HOT') ? <FaFire className="tc-badge-icon" /> : <FaBolt className="tc-badge-icon" />}
                {badge}
              </span>
            )}
            <span className="tc-badge badge-duration">
              <FaClock style={{ fontSize: '0.65rem' }} /> {tour.duration || 1}N{Math.max(1, (tour.duration || 1) - 1)}Đ
            </span>
          </div>

          {/* Huy hiệu số lượng chỗ khả dụng hoặc trạng thái mở bán */}
          {!isTourActive ? (
            <div className="tc-seats-corner">
              <span className="tc-status-pill pill-inactive" style={{ background: 'rgba(100, 116, 139, 0.95)', color: '#ffffff' }}>
                Tạm ngừng nhận chỗ
              </span>
            </div>
          ) : seats <= 0 ? (
            <div className="tc-seats-corner">
              <span className="tc-status-pill pill-soldout">Hết chỗ</span>
            </div>
          ) : seats <= 5 ? (
            <div className="tc-seats-corner">
              <span className="tc-status-pill pill-urgent">
                <FaBolt className="tc-urgent-icon" aria-hidden="true" /> Chỉ còn {seats} chỗ
              </span>
            </div>
          ) : null}
        </div>

        <div className="tc-content">
          <div className="tc-kicker">
            <div className="tc-kicker-left">
              <span className="tc-category-tag" title={categoryName}>{formatCategoryDisplay(categoryName)}</span>
              {isInternationalTour(tour) ? (
                <span className="tc-domain-pill pill-intl" title="Hành trình Quốc Tế: Bay quốc tế, bảo hiểm toàn cầu 1 Tỷ, hỗ trợ Visa trọn gói">
                  <FaGlobeAsia style={{ fontSize: '0.62rem', marginRight: '3px' }} /> Quốc Tế
                </span>
              ) : (
                <span className="tc-domain-pill pill-dom" title="Hành trình Nội Địa: Thủ tục CCCD nhanh gọn, bảo hiểm 100 Triệu">
                  Nội Địa
                </span>
              )}
            </div>
            <span className="tc-rating">
              <FaStar className="star-icon" /> {Number(tour.rating || 5).toFixed(1)}
            </span>
          </div>

          <div className="tc-provider-row">
            <span className="tc-provider-badge" style={{ borderColor: `${provider.brandColor}33`, color: provider.brandColor, background: `${provider.brandColor}0d` }}>
              <FaBuilding style={{ fontSize: '0.62rem', marginRight: '4px' }} />
              {provider.shortName}
            </span>
            <span className="tc-provider-verified" title={showInternalIds ? `Đối tác lữ hành chính thức (${formatPartnerLicense(provider.name || provider.shortName)})` : 'Đối tác lữ hành chính thức được kiểm duyệt bởi Du Lịch Việt'}>
              <FaCheckCircle style={{ color: '#059669', fontSize: '0.65rem' }} />
            </span>
            {showInternalIds && (
              <span style={{ marginLeft: 'auto', fontSize: '0.68rem', fontWeight: 700, fontFamily: 'monospace', color: '#475569', background: '#f1f5f9', padding: '2px 7px', borderRadius: '6px', border: '1px solid #e2e8f0' }}>
                {formatTourCode(tour)}
              </span>
            )}
          </div>

          <h3 className="tc-title" title={tour.name || tour.tourName}>
            {tour.name || tour.tourName}
          </h3>

          {/* Thông tin phương tiện, khách sạn và điểm xuất phát */}
          <div className="tc-amenities-row">
            {vehicleText && (
              <span className="tc-amenity-chip chip-vehicle" title={vehicle}>
                {getVehicleIcon(vehicle)} <span>{vehicleText}</span>
              </span>
            )}
            {hotelStar && (
              <span className="tc-amenity-chip chip-hotel">
                <FaHotel className="tc-chip-icon" /> <span>KS {hotelStar} sao</span>
              </span>
            )}
            <span className="tc-amenity-chip chip-location" title={`Điểm đón / Khởi hành từ: ${tour.departureLocation || 'Việt Nam'}`}>
              <FaMapMarkerAlt className="tc-chip-icon" /> <span>Đón: {locationText}</span>
            </span>
            {tour.startDate && (
              <span className="tc-amenity-chip chip-location" title={`Khởi hành: ${tour.startDate} • Còn ${seats} chỗ`}>
                <FaCalendarAlt className="tc-chip-icon" />{' '}
                <span>
                  KH: {new Date(`${tour.startDate}T00:00:00`).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' })} · Còn {seats} chỗ
                </span>
              </span>
            )}
          </div>

          {/* Khối giá vé xếp tầng dọc */}
          <div className="tc-footer">
            <div className="tc-price-wrap">
              {hasDiscount ? (
                <div className="tc-price-top">
                  <span className="tc-original-price">{formatPrice(originalPrice)}</span>
                  <span className="tc-discount-pill">-{discountPercent}%</span>
                </div>
              ) : (
                <div className="tc-price-top-spacer" />
              )}
              <div className="tc-price">{formatPrice(price)}</div>
              <div className="tc-price-unit">/ khách</div>
            </div>

            <div className="tc-action-btns" style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
              <button
                type="button"
                onClick={(e) => {
                  e.preventDefault();
                  e.stopPropagation();
                  setQuickViewOpen(true);
                }}
                title="Xem nhanh & Tính cọc 30%/50%"
                aria-label="Xem nhanh tour"
                style={{
                  background: '#f0f9ff', color: '#0284c7', border: '1px solid #bae6fd',
                  borderRadius: '8px', padding: '8px 10px', cursor: 'pointer',
                  display: 'inline-flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.85rem'
                }}
              >
                <FaEye />
              </button>
              <button
                type="button"
                className="btn-quick-add"
                title={!isTourActive ? 'Tour này hiện đang tạm ẩn hoặc ngừng mở bán' : (seats <= 0 ? 'Tour hiện đã hết chỗ' : 'Đặt chỗ ngay tour này')}
                disabled={seats <= 0 || !isTourActive}
                onClick={handleQuickAdd}
              >
                <FaShoppingCart className="btn-cart-icon" /> <span>{!isTourActive ? 'Tạm ẩn' : (seats > 0 ? 'Đặt ngay' : 'Hết chỗ')}</span>
              </button>
            </div>
          </div>
        </div>
      </Link>

      {/* Nút lưu tour yêu thích */}
      <button
        type="button"
        className={`tour-save-btn${saved ? ' is-saved' : ''}`}
        aria-label={saved ? 'Bỏ lưu tour' : 'Lưu tour yêu thích'}
        aria-pressed={saved}
        onClick={handleToggleSaved}
        title={saved ? 'Đã lưu vào danh sách yêu thích' : 'Lưu tour yêu thích'}
      >
        <FaHeart aria-hidden="true" />
      </button>
      {quickViewOpen && (
        <TourQuickViewModal tour={tour} onClose={() => setQuickViewOpen(false)} />
      )}
    </div>
  );
};

export default TourCard;
