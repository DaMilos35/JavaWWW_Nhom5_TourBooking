import React, { useState, useEffect, useRef } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import GoogleMapEmbed from '../components/common/GoogleMapEmbed';
import { formatPartnerLicense } from '../utils/contractDispatch';
import {
  FaMapMarkerAlt,
  FaClock,
  FaCalendarAlt,
  FaUserFriends,
  FaShoppingCart,
  FaBolt,
  FaHeart,
  FaPlane,
  FaBus,
  FaShip,
  FaHotel,
  FaCheckCircle,
  FaTimesCircle,
  FaShieldAlt,
  FaStar,
  FaFire,
  FaPercent,
  FaInfoCircle,
  FaAward,
  FaHeadset,
  FaCompass,
  FaComments,
  FaCheck,
  FaMagic,
  FaLightbulb,
  FaSun,
  FaUtensils,
  FaCamera,
  FaUsers,
  FaChevronLeft,
  FaChevronRight,
  FaExpand,
  FaThumbsUp,
  FaPen,
  FaChild,
  FaCalendarCheck,
  FaBuilding,
  FaPhoneAlt,
  FaExternalLinkAlt,
  FaTimes
} from 'react-icons/fa';
import { tourApi, reviewApi } from '../api/axiosConfig';
import { useCart } from '../context/CartContext';
import { useWishlist } from '../context/WishlistContext';
import { useAuth } from '../context/AuthContext';
import { getTourImage, getTourGallery, getItineraryDayPhotos } from '../utils/tourImages';
import { getProviderInfo } from '../utils/providerData';
import TourGalleryBento from '../components/tours/TourGalleryBento';
import {
  isInternationalTour,
  getTourDomainProfile,
  validatePassportExpiry,
  getSmartTravelPackList
} from '../utils/travelBusinessRules';
import {
  FaGlobeAsia,
  FaPassport,
  FaSuitcase,
  FaExchangeAlt,
  FaFileContract,
  FaExclamationTriangle
} from 'react-icons/fa';
import LoadingSpinner from '../components/common/LoadingSpinner';
import FallbackImage from '../components/common/FallbackImage';
import { toast } from 'react-toastify';
import { formatTourDate, hasTourDatePassed } from '../utils/tourDate';
import TourCard from '../components/tours/TourCard';
import VietnamInteractiveMap from '../components/common/VietnamInteractiveMap';
import { resolveTourCoordinates, resolveLocalDayRoute } from '../utils/vietnam34Provinces';
import './TourDetailPage.css';

const TourDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { isSaved, toggleSaved } = useWishlist();
  const { user } = useAuth();
  const location = useLocation();
  
  const [tour, setTour] = useState(null);
  const [loading, setLoading] = useState(true);
  const isEnterpriseAccount = user?.accountType === 'ENTERPRISE' || user?.username === 'fpt_corp' || user?.membershipTier === 'PLATINUM';
  const [bookingMode, setBookingMode] = useState(isEnterpriseAccount ? 'enterprise' : 'personal');
  const [quantity, setQuantity] = useState(isEnterpriseAccount ? 10 : 1);
  const [childCount, setChildCount] = useState(0);
  const [singleRoom, setSingleRoom] = useState(false);
  const [routeMapEngine, setRouteMapEngine] = useState('interactive'); // 'interactive' | 'google'

  useEffect(() => {
    if (isEnterpriseAccount) {
      setBookingMode('enterprise');
      setQuantity((q) => (q < 10 ? 10 : q));
    }
  }, [isEnterpriseAccount]);
  const [activeTab, setActiveTab] = useState('itinerary');
  const [selectedPersona, setSelectedPersona] = useState('family');
  const [selectedDayFilter, setSelectedDayFilter] = useState(null);
  const [selectedActivitySlot, setSelectedActivitySlot] = useState(null);
  const routeMapSectionRef = useRef(null);
  const [dayLightboxPhoto, setDayLightboxPhoto] = useState(null);
  const [passportInputDate, setPassportInputDate] = useState('');
  const [passportCheckResult, setPassportCheckResult] = useState(null);

  // Dynamic Departure Date Selection
  const [selectedDepartureDate, setSelectedDepartureDate] = useState(null);
  const [calendarMonth, setCalendarMonth] = useState(null);

  // Reviews are loaded from the server and only completed travelers may submit one.
  const [reviewFilter, setReviewFilter] = useState('Tất cả');
  const [showReviewForm, setShowReviewForm] = useState(false);
  const [newReviewType, setNewReviewType] = useState('Gia đình');
  const [newReviewRating, setNewReviewRating] = useState(5);
  const [newReviewComment, setNewReviewComment] = useState('');
  const [reviewsList, setReviewsList] = useState([]);
  const [reviewEligibility, setReviewEligibility] = useState(null);

  // Sinh 12 đợt khởi hành liên tiếp theo tuần qua nhiều tháng
  const generateUpcomingDepartures = () => {
    if (!tour?.startDate) return [];
    const baseDeparture = new Date(`${tour.startDate}T00:00:00`);
    if (Number.isNaN(baseDeparture.getTime())) return [];
    const baseSeats = Math.max(0, Number(tour.availableSeats ?? tour.available_seats ?? 0));
    const basePrice = Number(tour.price || 0);
    return Array.from({ length: 12 }, (_, idx) => idx * 7).map((offsetDays, idx) => {
      const d = new Date(baseDeparture.getFullYear(), baseDeparture.getMonth(), baseDeparture.getDate() + offsetDays);
      const yyyy = d.getFullYear();
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const isoDate = `${yyyy}-${mm}-${dd}`;
      return {
        isoDate,
        dayOfWeek: d.toLocaleDateString('vi-VN', { weekday: 'long' }),
        dateStr: d.toLocaleDateString('vi-VN'),
        seats: baseSeats <= 10 ? baseSeats : Math.min(baseSeats, idx === 0 ? baseSeats : Math.max(1, baseSeats - (idx % 4) * 3)),
        price: basePrice,
      };
    });
  };

  const departureDatesList = tour ? generateUpcomingDepartures() : [];

  const handleCustomReviewSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
      navigate('/login', { state: { from: location } });
      return;
    }
    if (!newReviewComment.trim()) {
      toast.warning('Vui lòng nhập nội dung đánh giá');
      return;
    }
    try {
      await reviewApi.create(id, {
        rating: newReviewRating,
        tripType: newReviewType,
        comment: newReviewComment.trim()
      });
      const [reviewsResponse, eligibilityResponse] = await Promise.all([
        reviewApi.getByTour(id),
        reviewApi.getEligibility(id)
      ]);
      setReviewsList(Array.isArray(reviewsResponse.data) ? reviewsResponse.data : []);
      setReviewEligibility(eligibilityResponse.data);
      setNewReviewComment('');
      setShowReviewForm(false);
      toast.success('Đánh giá đã được lưu. Cảm ơn bạn đã chia sẻ trải nghiệm.');
    } catch (error) {
      toast.error(error.response?.data?.message || 'Không thể gửi đánh giá cho tour này');
    }
  };

  const handleOpenReviewForm = () => {
    if (!user) {
      navigate('/login', { state: { from: location } });
      return;
    }
    if (!reviewEligibility?.canReview) {
      toast.info(reviewEligibility?.alreadyReviewed
        ? 'Bạn đã đánh giá tour này'
        : 'Chỉ khách đã hoàn thành tour mới có thể gửi đánh giá');
      return;
    }
    setShowReviewForm(value => !value);
  };

  const filteredReviews = reviewsList.filter(r => {
    if (reviewFilter === 'Tất cả') return true;
    if (reviewFilter === '5 Sao') return r.rating === 5;
    if (reviewFilter === '4 Sao') return r.rating === 4;
    return true;
  });
  const averageReviewRating = reviewsList.length
    ? reviewsList.reduce((sum, review) => sum + Number(review.rating || 0), 0) / reviewsList.length
    : 0;

  const personaOptions = [
    {
      id: 'family',
      label: 'Gia đình có trẻ nhỏ',
      icon: FaUsers,
      pace: 'Nhịp độ thư thả · 2–3 điểm/ngày',
      advice: 'Lịch trình tối ưu nhịp độ nhẹ nhàng, xe Limousine/Universe điều hòa êm ái, các điểm tham quan có lối đi xe đẩy & thang máy.',
      stayTip: 'Ưu tiên phòng Family Connecting / Giường đôi lớn gần hồ bơi & khu vui chơi trẻ em.',
      foodTip: 'Thực đơn nhà hàng bố trí sẵn món thanh đạm, cháo/súp dinh dưỡng cho bé.',
      packingTip: 'Mang theo nón, kem chống nắng dịu nhẹ, áo khoác mỏng & giấy khai sinh bản sao cho bé.',
      applyConfig: { mode: 'personal', adults: 2, children: 1, label: 'Áp dụng: 2 Người lớn + 1 Trẻ em' },
    },
    {
      id: 'couple',
      label: 'Cặp đôi check-in',
      icon: FaHeart,
      pace: 'Khung giờ vàng · 16:30–17:30',
      advice: 'Bố trí khung giờ đón hoàng hôn đẹp nhất tại các góc check-in nổi tiếng, thời gian tự do dạo biển/phố đêm riêng tư.',
      stayTip: 'Nâng cấp phòng Ocean View / Balcony riêng tư với dịch vụ trang trí kỷ niệm.',
      foodTip: 'Bàn ăn tối setup riêng tư, gợi ý quán cà phê view toàn cảnh & rooftop.',
      packingTip: 'Chuẩn bị trang phục tone sáng/pastel, sạc dự phòng & máy ảnh.',
      applyConfig: { mode: 'personal', adults: 2, children: 0, label: 'Áp dụng: 2 Người lớn' },
    },
    {
      id: 'foodie',
      label: 'Khám phá ẩm thực',
      icon: FaAward,
      pace: 'Food Tour bản địa · 3 bữa đặc sản/ngày',
      advice: 'Thưởng thức 100% tinh hoa đặc sản trứ danh địa phương tại các cơ sở lâu đời uy tín, HDV thuyết minh nguồn gốc ẩm thực.',
      stayTip: 'Chọn khách sạn trung tâm gần chợ đêm & khu phố ẩm thực đi bộ thuận tiện.',
      foodTip: 'Bổ sung trải nghiệm chợ đêm hải sản, đặc sản vùng miền & quầy tráng miệng bản địa.',
      packingTip: 'Mang theo men tiêu hóa dự phòng nếu bụng nhạy cảm với hải sản lạ.',
      applyConfig: { mode: 'personal', adults: 2, children: 0, label: 'Áp dụng: 2 Người lớn' },
    },
    {
      id: 'adventure',
      label: 'Năng động & Trải nghiệm',
      icon: FaBolt,
      pace: 'Cường độ cao · Ngoài trời & Thiên nhiên',
      advice: 'Cung đường trải nghiệm phong phú với hoạt động ngoài trời, kayak/lặn san hô/trekking cùng trang bị bảo hộ chuẩn an toàn.',
      stayTip: 'Khách sạn gần bến cảng / điểm xuất phát trekking để tiết kiệm thời gian di chuyển sáng sớm.',
      foodTip: 'Bữa trưa năng lượng cao kết hợp BBQ ngoài trời hoặc cơm bản địa.',
      packingTip: 'Giày thể thao bám tốt, đồ bơi, túi chống nước điện thoại & nước điện giải.',
      applyConfig: { mode: 'personal', adults: 4, children: 0, label: 'Áp dụng: Nhóm 4 bạn' },
    },
    {
      id: 'corporate',
      label: 'Doanh nghiệp & Team Building',
      icon: FaBuilding,
      pace: 'Đoàn lớn ≥ 10 khách · Xe riêng & Gala',
      advice: 'Thiết kế riêng cho đoàn công ty: bố trí xe Universe 45 chỗ / đa xe theo hợp đồng HD-DDMMYYYY-XXX, HDV trưởng đoàn & Gala Dinner.',
      stayTip: 'Sắp xếp phòng cùng tầng, có phòng hội nghị/âm thanh ánh sáng cho Gala.',
      foodTip: 'Thực đơn bàn tiệc 8–10 món + MC hoạt náo, xuất đầy đủ hóa đơn VAT theo MST.',
      packingTip: 'Chuẩn bị danh sách nhân sự đoàn (file/tên) & đồng phục công ty khi chụp ảnh.',
      applyConfig: { mode: 'enterprise', adults: 20, children: 0, label: 'Áp dụng: Đoàn 20 khách (-10%)' },
    },
  ];

  const currentPersona = personaOptions.find(p => p.id === selectedPersona) || personaOptions[0]; // 'itinerary' | 'services' | 'policy'
  const [recommendedTours, setRecommendedTours] = useState([]);

  useEffect(() => {
    let active = true;
    setReviewsList([]);
    setReviewEligibility(null);
    reviewApi.getByTour(id)
      .then(res => {
        if (active) setReviewsList(Array.isArray(res.data) ? res.data : []);
      })
      .catch(() => {
        if (active) setReviewsList([]);
      });
    if (user?.id) {
      reviewApi.getEligibility(id)
        .then(res => {
          if (active) setReviewEligibility(res.data);
        })
        .catch(() => {
          if (active) setReviewEligibility({ canReview: false, alreadyReviewed: false });
        });
    }
    return () => { active = false; };
  }, [id, user?.id]);

  // Tải thông tin chi tiết tour & restart lại giao diện sạch sẽ khi đổi tour
  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
    // Restart lại giao diện: Đưa tab về tab đầu tiên (Lịch trình chi tiết), xóa ngày lọc & bộ đếm vé
    setActiveTab('itinerary');
    setSelectedDayFilter(null);
    setQuantity(isEnterpriseAccount ? 10 : 1);
    setSelectedDepartureDate(null);
    setCalendarMonth(null);
    setPassportInputDate('');
    setPassportCheckResult(null);
    setShowReviewForm(false);
    setReviewFilter('Tất cả');
    setDayLightboxPhoto(null);

    const fetchTour = async () => {
      try {
        const res = await tourApi.getById(id);
        setTour(res.data);
        
        // Tải các tour gợi ý cá nhân hóa dựa trên lịch sử hoạt động
        try {
          const recRes = await tourApi.getRecommendations('', 4);
          if (recRes.data && Array.isArray(recRes.data)) {
            // Lọc không hiển thị tour hiện tại
            setRecommendedTours(recRes.data.filter(t => t.id !== Number(id)).slice(0, 3));
          }
        } catch (e) {
          console.debug('Không tải được gợi ý tour:', e);
        }
      } catch (error) {
        toast.error('Không thể tải thông tin tour');
        navigate('/tours');
      } finally {
        setLoading(false);
      }
    };
    fetchTour();
  }, [id, navigate]);

  const handleToggleSaved = () => {
    if (!user) {
      toast.info('Vui lòng đăng nhập để lưu tour vào danh sách yêu thích!');
      navigate('/login', { state: { from: location } });
      return;
    }
    toggleSaved(tour);
  };

  const handleAddToCart = () => {
    if (tour && tour.status && tour.status !== 'ACTIVE') {
      toast.error('Tour du lịch này hiện đang tạm ẩn / đóng nhận khách, không thể đặt chỗ');
      return;
    }
    if (!user) {
      toast.info('Vui lòng đăng nhập tài khoản để đặt tour!');
      navigate('/login', { state: { from: location } });
      return;
    }
    const childQty = bookingMode === 'personal' ? childCount : 0;
    const hasSingleRoom = bookingMode === 'personal' ? singleRoom : false;
    if ((quantity + childQty) > availableSeats) {
      toast.warning(`Tổng số khách (${quantity + childQty}) vượt quá ${availableSeats} chỗ còn lại.`);
      return;
    }
    tourApi.recordActivity(tour.id, 'ADD_TO_CART');
    addToCart({
      ...tour,
      price,
      availableSeats,
      selectedDepartureDate: activeDepartureDate,
      departureDate: activeDepartureDate,
      childCount: childQty,
      singleRoom: hasSingleRoom
    }, quantity);
  };

  const handleBuyNow = () => {
    if (tour && tour.status && tour.status !== 'ACTIVE') {
      toast.error('Tour du lịch này hiện đang tạm ẩn / đóng nhận khách, không thể đặt chỗ');
      return;
    }
    if (!user) {
      toast.info('Vui lòng đăng nhập tài khoản để tiến hành đặt tour!');
      navigate('/login', { state: { from: location } });
      return;
    }
    const childQty = bookingMode === 'personal' ? childCount : 0;
    const hasSingleRoom = bookingMode === 'personal' ? singleRoom : false;
    if ((quantity + childQty) > availableSeats) {
      toast.warning(`Tổng số khách (${quantity + childQty}) vượt quá ${availableSeats} chỗ còn lại.`);
      return;
    }
    tourApi.recordActivity(tour.id, 'ADD_TO_CART');
    if (addToCart({
      ...tour,
      price,
      availableSeats,
      selectedDepartureDate: activeDepartureDate,
      departureDate: activeDepartureDate,
      childCount: childQty,
      singleRoom: hasSingleRoom
    }, quantity, true)) {
      navigate('/checkout');
    }
  };

  if (loading) return <LoadingSpinner fullScreen text="Đang tải thông tin tour..." />;
  if (!tour) {
    return (
      <div className="container" style={{ padding: '80px 20px', textAlign: 'center', minHeight: '60vh' }}>
        <h2 style={{ fontSize: '24px', fontWeight: '700', color: '#1e293b', marginBottom: '12px' }}>
          Không tìm thấy thông tin tour du lịch này
        </h2>
        <p style={{ color: '#64748b', fontSize: '15px', marginBottom: '24px' }}>
          Tour du lịch này có thể tạm thời chưa khả dụng hoặc đường dẫn không tồn tại.
        </p>
        <Link to="/tours" className="btn btn-primary" style={{ padding: '12px 24px', borderRadius: '10px' }}>
          Khám phá danh sách các tour khác
        </Link>
      </div>
    );
  }

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price || 0);
  };

  const firstValidDeparture = departureDatesList.find((d) => !hasTourDatePassed(d.isoDate)) || departureDatesList[0];
  const activeDepartureDate = selectedDepartureDate || (firstValidDeparture ? firstValidDeparture.isoDate : null);
  const matchedPresetDate = departureDatesList.find(d => d.isoDate === activeDepartureDate);
  const selectedDateObj = matchedPresetDate || (activeDepartureDate ? (() => {
    const d = new Date(`${activeDepartureDate}T00:00:00`);
    if (Number.isNaN(d.getTime())) return firstValidDeparture;
    return {
      isoDate: activeDepartureDate,
      dayOfWeek: d.toLocaleDateString('vi-VN', { weekday: 'long' }),
      dateStr: d.toLocaleDateString('vi-VN'),
      seats: Math.max(0, Number(tour.availableSeats ?? tour.available_seats ?? 0)),
      price: Number(tour.price || 0),
      isCustom: true,
    };
  })() : firstValidDeparture);
  const departureHasPassed = activeDepartureDate ? hasTourDatePassed(activeDepartureDate) : (tour.endDate ? hasTourDatePassed(tour.endDate) : false);
  const availableSeats = selectedDateObj ? selectedDateObj.seats : 0;
  const price = selectedDateObj ? selectedDateObj.price : Number(tour.price || 0);
  const originalPrice = Number(tour.originalPrice || tour.original_price || (price * 1.18));
  const hasDiscount = originalPrice > price;
  const discountPercent = hasDiscount ? Math.round(((originalPrice - price) / originalPrice) * 100) : 0;
  const badge = tour.badge || (hasDiscount ? 'HOT DEAL' : null);
  const hotelStar = tour.hotelStar || tour.hotel_star || 4;
  const vehicle = tour.vehicle || 'Xe du lịch cao cấp';
  const isCategoryInactive = tour?.category?.status && String(tour.category.status).toUpperCase() !== 'ACTIVE';
  const isTourActive = !isCategoryInactive && (tour?.status ? String(tour.status).toUpperCase() === 'ACTIVE' : (tour?.isActive === false || tour?.is_active === 0 ? false : true));

  // Group / B2B discount: 10-19 (-5%), >= 20 (-10%) — đồng bộ với CheckoutPage & OrderService
  const isB2bEligible = quantity >= 10;
  const b2bDiscountRate = quantity >= 20 ? 0.10 : isB2bEligible ? 0.05 : 0;
  const childSubtotal = bookingMode === 'personal' ? Math.round(price * 0.7) * childCount : 0;
  const roomSupplement = bookingMode === 'personal' && singleRoom ? 650000 : 0;
  const subtotal = (price * quantity) + childSubtotal + roomSupplement;
  const discountAmount = subtotal * b2bDiscountRate;
  const finalTotal = subtotal - discountAmount;
  const depositPercent = isInternationalTour(tour) ? 50 : 30;
  const depositNowAmount = Math.round(finalTotal * depositPercent / 100);
  const remainingLaterAmount = Math.max(0, finalTotal - depositNowAmount);
  const providerInfo = getProviderInfo(tour.providerId || tour.provider?.id || tour.provider_id, tour.providerName || tour.provider?.fullName || tour.provider?.username);

  const getVehicleIcon = (v) => {
    if (!v) return <FaBus />;
    const lower = v.toLowerCase();
    if (lower.includes('bay') || lower.includes('vietjet') || lower.includes('airlines')) return <FaPlane />;
    if (lower.includes('tàu') || lower.includes('du thuyền') || lower.includes('cano')) return <FaShip />;
    return <FaBus />;
  };

  // Robust JSON or Array string parser
  const safeParseJson = (val) => {
    if (!val) return null;
    if (Array.isArray(val) || (typeof val === 'object' && val !== null)) return val;
    if (typeof val === 'string') {
      const trimmed = val.trim();
      if ((trimmed.startsWith('[') && trimmed.endsWith(']')) || (trimmed.startsWith('{') && trimmed.endsWith('}'))) {
        try {
          return JSON.parse(trimmed);
        } catch (e) {
          return null;
        }
      }
    }
    return null;
  };

  // Helper parsing highlights
  const parseHighlights = (text) => {
    const defaultHighlights = [
      `Khám phá trọn vẹn điểm đến ${tour.name || 'nổi tiếng'}`,
      `Phương tiện: ${vehicle}`,
      `Tiêu chuẩn lưu trú: Khách sạn ${hotelStar} sao sang trọng`,
      'Bảo hiểm du lịch trọn gói mức trách nhiệm 100.000.000đ/vụ'
    ];

    if (!text) return defaultHighlights;

    const parsed = safeParseJson(text);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map(s => String(s).trim().replace(/^[-*•✓]\s*/, '')).filter(Boolean);
    }

    if (typeof text === 'string' && text.trim()) {
      const items = text.split('\n').map(s => s.trim().replace(/^[-*•✓]\s*/, '')).filter(Boolean);
      if (items.length > 0) return items;
    }

    return defaultHighlights;
  };

  // Helper parsing itinerary
  const parseItinerary = (itineraryText) => {
    const defaultItinerary = Array.from({ length: Math.max(1, tour.duration || 3) }).map((_, idx) => ({
      day: idx + 1,
      title: idx === 0 ? `Khởi hành từ ${tour.departureLocation || 'điểm hẹn'} – Nhận phòng nghỉ ngơi` :
             idx === (tour.duration || 3) - 1 ? 'Tự do mua sắm đặc sản – Kết thúc hành trình' :
             'Khám phá danh lam thắng cảnh & Trải nghiệm văn hóa địa phương',
      content: idx === 0 ? `Xe và hướng dẫn viên đón đoàn tại điểm hẹn, khởi hành đi ${tour.name || 'điểm đến'}. Đoàn dùng bữa trưa tại nhà hàng, nhận phòng khách sạn và bắt đầu tham quan các điểm nổi bật buổi chiều.` :
               idx === (tour.duration || 3) - 1 ? 'Đoàn dùng điểm tâm sáng buffet, tự do dạo phố, chụp ảnh và mua sắm quà lưu niệm cho người thân. Sau bữa trưa, xe đưa đoàn về lại điểm đón ban đầu, chia tay và hẹn gặp lại.' :
               'Đoàn thưởng thức bữa sáng buffet, sau đó di chuyển tham quan các danh lam thắng cảnh tiêu biểu, trải nghiệm các hoạt động giải trí đặc sắc và thưởng thức ẩm thực truyền thống.'
    }));

    if (!itineraryText) return defaultItinerary;

    const parsed = safeParseJson(itineraryText);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map((item, idx) => {
        if (typeof item === 'object' && item !== null) {
          const contentStr = typeof item.content === 'string'
            ? item.content
            : Array.isArray(item.content)
              ? item.content.join('\n')
              : (item.description || item.desc || '');
          return {
            day: item.day || (idx + 1),
            title: item.title || `Khám phá ngày ${idx + 1}`,
            content: contentStr
          };
        }
        return {
          day: idx + 1,
          title: `Ngày ${idx + 1}`,
          content: String(item)
        };
      });
    }

    if (typeof itineraryText === 'string' && itineraryText.trim()) {
      const rawDays = itineraryText.split(/(?=(?:NGÀY|Ngày|Day)\s*\d+[:\s-])/gi).filter(Boolean);
      if (rawDays.length > 0) {
        return rawDays.map((block, idx) => {
          const firstLineEnd = block.indexOf('\n');
          const titleLine = firstLineEnd !== -1 ? block.substring(0, firstLineEnd).trim() : block.trim();
          const body = firstLineEnd !== -1 ? block.substring(firstLineEnd).trim() : '';
          return {
            day: idx + 1,
            title: titleLine.replace(/^(?:NGÀY|Ngày|Day)\s*\d+[:\s-]*/i, '').trim() || `Khám phá ngày ${idx + 1}`,
            content: body || titleLine
          };
        });
      }

      return [{
        day: 1,
        title: 'Lịch trình chi tiết chương trình',
        content: itineraryText
      }];
    }

    return defaultItinerary;
  };

  // Helper parsing inclusions / exclusions
  const defaultInclusions = [
    'Xe du lịch đời mới máy lạnh phục vụ đưa đón suốt lịch trình',
    `Khách sạn tiêu chuẩn ${hotelStar} sao tiện nghi (nghỉ 2 khách/phòng, lẻ nam/nữ ghép 3)`,
    'Các bữa ăn theo chương trình (bữa sáng tại khách sạn, bữa chính tại nhà hàng đặc sản)',
    'Vé vào cổng tham quan tất cả các thắng cảnh có trong chương trình',
    'Hướng dẫn viên du lịch chuyên nghiệp, nhiệt tình, am hiểu văn hóa địa phương',
    'Bảo hiểm du lịch trọn gói mức bồi thường tối đa 100.000.000 VNĐ / vụ',
    'Khăn lạnh và nước suối tinh khiết phục vụ hàng ngày'
  ];

  const defaultExclusions = [
    'Chi phí cá nhân ngoài chương trình: giặt ủi, điện thoại, minibar khách sạn',
    'Phụ thu phòng đơn đối với khách đi 1 mình không ghép phòng',
    'Tiền tip bồi dưỡng cho tài xế và hướng dẫn viên (tự nguyện)',
    'Thuế VAT 8% (nếu quý khách có nhu cầu xuất hóa đơn đỏ công ty)'
  ];

  const parseList = (rawText, defaultList) => {
    if (!rawText) return defaultList;
    const parsed = safeParseJson(rawText);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed.map(s => String(s).trim().replace(/^[-*•✓✕x]\s*/, '')).filter(Boolean);
    }
    if (typeof rawText === 'string' && rawText.trim()) {
      const items = rawText.split('\n').map(s => s.trim().replace(/^[-*•✓✕x]\s*/, '')).filter(Boolean);
      if (items.length > 0) return items;
    }
    return defaultList;
  };

  const inclusions = parseList(tour.inclusions, defaultInclusions);
  const exclusions = parseList(tour.exclusions, defaultExclusions);

  const itineraryDays = parseItinerary(tour.itinerary);
  const highlights = parseHighlights(tour.highlights);

  const isIntl = isInternationalTour(tour);
  const domainProfile = getTourDomainProfile(tour);
  const smartPack = getSmartTravelPackList(tour || {});

  const handlePassportCheck = (e) => {
    e.preventDefault();
    if (!passportInputDate) {
      toast.info('Vui lòng chọn ngày hết hạn hộ chiếu trên lịch');
      return;
    }
    const result = validatePassportExpiry(passportInputDate, activeDepartureDate || tour?.startDate || new Date());
    setPassportCheckResult(result);
  };

  return (
    <div className="tour-detail-page">
      <div className="container py-4">
        {/* Breadcrumb Navigation */}
        <div className="td-header mb-4">
          <div className="breadcrumb">
            <span onClick={() => navigate('/')}>Trang chủ</span> {'>'}{' '}
            <span onClick={() => navigate('/tours')}>Khám phá tour</span> {'>'}{' '}
            {tour.category && (
              <>
                <span onClick={() => navigate(`/tours?category=${tour.category.id || tour.category.categoryId}`)}>
                  {tour.category.name || tour.category.categoryName}
                </span> {'>'}{' '}
              </>
            )}
            <span className="active">{tour.name || tour.tourName}</span>
          </div>

          {!isTourActive && (
            <div className="alert alert-warning mb-4" style={{
              background: '#fffbeb',
              border: '1px solid #fde68a',
              borderRadius: '12px',
              padding: '16px 20px',
              color: '#92400e',
              display: 'flex',
              alignItems: 'center',
              gap: '12px'
            }}>
              <FaExclamationTriangle style={{ color: '#d97706', fontSize: '1.3rem', flexShrink: 0 }} />
              <div>
                <h5 style={{ margin: '0 0 4px', fontWeight: 700, color: '#b45309', fontSize: '1rem' }}>
                  Tour du lịch này hiện đang tạm ẩn / đóng nhận khách
                </h5>
                <p style={{ margin: 0, fontSize: '0.9rem' }}>
                  Tour du lịch này hiện đang tạm ẩn / đóng nhận khách, vui lòng chọn tour khác hoặc liên hệ hotline để được hỗ trợ.
                </p>
              </div>
            </div>
          )}

          <div className="td-title-row">
            <div>
              <div className="td-badges-group">
                {badge && (
                  <div className="td-badge-pill">
                    <FaFire /> {badge}
                  </div>
                )}
                {isIntl ? (
                  <div className="domain-pill pill-intl" title="Hành trình Quốc Tế: Hàng không quốc tế, bảo hiểm toàn cầu 1 Tỷ, hỗ trợ Visa trọn gói">
                    <FaGlobeAsia style={{ marginRight: '5px' }} /> HÀNH TRÌNH QUỐC TẾ 5 SAO
                  </div>
                ) : (
                  <div className="domain-pill pill-dom" title="Hành trình Nội Địa: Khám phá Việt Nam với thủ tục CCCD nhanh gọn, bảo hiểm 100 Triệu">
                    <FaCompass style={{ marginRight: '5px' }} /> HÀNH TRÌNH NỘI ĐỊA CHỌN LỌC
                  </div>
                )}
              </div>
              <h1 className="td-title">{tour.name || tour.tourName}</h1>
            </div>
            <button
              type="button"
              className={`td-save-btn${isSaved(tour) ? ' is-saved' : ''}`}
              aria-pressed={isSaved(tour)}
              onClick={handleToggleSaved}
            >
              <FaHeart aria-hidden="true" />
              {isSaved(tour) ? 'Đã lưu' : 'Lưu tour'}
            </button>
          </div>

          <div className="td-meta-bar">
            {tour.category && (
              <span className="badge-cat">
                {tour.category.name || tour.category.categoryName}
              </span>
            )}
            <span className="td-meta-rating">
              <FaStar className="star-icon" /> {tour.rating || 4.8} / 5 (Đánh giá tuyệt hảo)
            </span>
            <span className="location">
              <FaMapMarkerAlt /> {isIntl ? 'Ga Quốc Tế T2: ' : 'Điểm đón / Ga T1: '} <b>{tour.departureLocation || 'TP. Hồ Chí Minh'}</b>
            </span>
            <span className="td-provider-tag" style={{ borderColor: `${providerInfo.brandColor}40`, color: providerInfo.brandColor, background: `${providerInfo.brandColor}0d` }}>
              <FaBuilding style={{ marginRight: '5px' }} />
              Đơn vị tổ chức: <b>{providerInfo.shortName}</b>
              <FaCheckCircle style={{ color: '#059669', marginLeft: '5px' }} title="Đối tác lữ hành chính thức được kiểm duyệt bởi Du Lịch Việt" />
            </span>
          </div>
        </div>

        {/* Bộ sưu tập ảnh Bento Mosaic, Video trải nghiệm và Lightbox */}
        <TourGalleryBento tour={tour} gallery={getTourGallery(tour)} />

        {/* Thông tin nhanh: Thời lượng, phương tiện, khách sạn, số chỗ */}
        <div className="td-highlights mb-4">
          <div className="hl-item">
            <FaClock className="hl-icon" /> 
            <div className="hl-text">
              <span>Thời lượng</span>
              <b>{tour.duration} Ngày {Math.max(1, tour.duration - 1)} Đêm</b>
            </div>
          </div>
          <div className="hl-item">
            <span className="hl-icon-vehicle">{getVehicleIcon(vehicle)}</span>
            <div className="hl-text">
              <span>Phương tiện</span>
              <b>{vehicle}</b>
            </div>
          </div>
          <div className="hl-item">
            <FaHotel className="hl-icon" /> 
            <div className="hl-text">
              <span>Khách sạn</span>
              <b>{hotelStar} Sao Cao Cấp</b>
            </div>
          </div>
          <div className="hl-item">
            <FaUserFriends className="hl-icon" /> 
            <div className="hl-text">
              <span>Số chỗ còn lại</span>
              <b style={{ color: availableSeats <= 5 ? '#f97316' : '#10b981' }}>
                {availableSeats > 0 ? `${availableSeats} chỗ` : 'Đã hết chỗ'}
              </b>
            </div>
          </div>
        </div>

        {/* Content Layout: 2 Columns */}
        <div className="td-layout">
          {/* Main Info Left Column */}
          <div className="td-main">
            {/* Highlights Box */}
            <div className="td-features-highlight mb-4">
              <h3 className="sub-title"><FaAward style={{ color: "#0194F3", marginRight: "8px" }} /> Điểm nhấn đặc sắc của hành trình</h3>
              <div className="highlight-points-grid">
                {highlights.map((item, idx) => (
                  <div key={idx} className="highlight-point">
                    <FaCheckCircle className="hl-point-icon" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* THẺ ĐƠN VỊ TỔ CHỨC & ĐIỀU HÀNH TOUR (Multi-Vendor Partner Card) */}
            <div className="tour-organizer-card mb-4">
              <div className="organizer-header">
                <div className="organizer-brand-box" style={{ borderColor: `${providerInfo.brandColor}33` }}>
                  <div className="organizer-logo-avatar" style={{ backgroundColor: providerInfo.brandColor }}>
                    <FaBuilding className="organizer-icon" />
                  </div>
                  <div className="organizer-info">
                    <div className="organizer-top-row">
                      <span className="organizer-kicker">Đơn vị tổ chức & điều hành tour</span>
                      <span className="organizer-verified-badge">
                        <FaCheckCircle className="check-icon" /> Đã xác thực OTA
                      </span>
                    </div>
                    <h4 className="organizer-name">{providerInfo.name}</h4>
                    <div className="organizer-meta-chips">
                      <span className="organizer-chip chip-badge">{providerInfo.badgeText}</span>
                      <span className="organizer-chip chip-rating">
                        <FaStar className="star-sm" /> <b>{providerInfo.rating}</b> ({providerInfo.reviewCount.toLocaleString()} đánh giá)
                      </span>
                      <span className="organizer-chip chip-exp">Kinh nghiệm từ {providerInfo.establishedYear}</span>
                    </div>
                  </div>
                </div>
              </div>

              <div className="organizer-body">
                <p className="organizer-desc">{providerInfo.description}</p>
                <div className="organizer-credentials-grid">
                  <div className="cred-item">
                    <FaAward className="cred-icon" />
                    <div>
                      <span className="cred-label">Giấy phép Lữ Hành Quốc Tế</span>
                      <b className="cred-val">{providerInfo.license}</b>
                    </div>
                  </div>
                  <div className="cred-item">
                    <FaPhoneAlt className="cred-icon" />
                    <div>
                      <span className="cred-label">Hotline điều hành 24/7</span>
                      <b className="cred-val">{providerInfo.hotline}</b>
                    </div>
                  </div>
                  <div className="cred-item">
                    <FaMapMarkerAlt className="cred-icon" />
                    <div>
                      <span className="cred-label">Trụ sở điều hành</span>
                      <b className="cred-val">{providerInfo.address}</b>
                    </div>
                  </div>
                  <div className="cred-item">
                    <FaShieldAlt className="cred-icon" />
                    <div>
                      <span className="cred-label">Chính sách bảo trợ</span>
                      <b className="cred-val">Bảo lãnh chất lượng bởi Du Lịch Việt</b>
                    </div>
                  </div>
                </div>
                <div className="organizer-action-row">
                  <Link to={`/tours?provider=${providerInfo.id}`} className="btn-provider-tours">
                    Xem tất cả tour do {providerInfo.shortName} tổ chức
                    <FaChevronRight style={{ fontSize: '0.75rem', marginLeft: '6px' }} />
                  </Link>
                </div>
              </div>
            </div>

            {/* Navigation Tabs */}
            <div className="td-nav-tabs">
              <button 
                type="button"
                className={`td-nav-tab-btn ${activeTab === 'itinerary' ? 'active' : ''}`}
                onClick={() => setActiveTab('itinerary')}
              >
                Lịch trình
              </button>
              <button 
                type="button"
                className={`td-nav-tab-btn ${activeTab === 'domain_guide' ? 'active' : ''}`}
                onClick={() => setActiveTab('domain_guide')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                {isIntl ? <><FaPassport style={{ color: activeTab === 'domain_guide' ? '#fff' : '#8b5cf6' }} /> Thủ tục & Visa</> : <><FaSuitcase style={{ color: activeTab === 'domain_guide' ? '#fff' : '#0284c7' }} /> Quy chuẩn</>}
              </button>
              <button 
                type="button"
                className={`td-nav-tab-btn ${activeTab === 'services' ? 'active' : ''}`}
                onClick={() => setActiveTab('services')}
              >
                Bao gồm & Loại trừ
              </button>
              <button 
                type="button"
                className={`td-nav-tab-btn ${activeTab === 'policy' ? 'active' : ''}`}
                onClick={() => setActiveTab('policy')}
              >
                Chính sách cọc
              </button>
              <button 
                type="button"
                className={`td-nav-tab-btn ${activeTab === 'ai_insights' ? 'active' : ''}`}
                onClick={() => setActiveTab('ai_insights')}
                style={{ display: 'inline-flex', alignItems: 'center', gap: '6px' }}
              >
                <FaComments style={{ color: activeTab === 'ai_insights' ? '#fff' : '#0194F3' }} /> Đánh giá ({reviewsList.length})
              </button>
            </div>

            {/* Tab 1: Itinerary Accordion Timeline */}
            {activeTab === 'itinerary' && (
              <div className="tab-pane-content">
                <div className="td-section mb-4">
                  <h3 className="section-tab-heading">Giới thiệu tổng quan chuyến đi</h3>
                  <p className="td-overview-desc">
                    {tour.description || 'Hành trình được thiết kế chuẩn mực bởi đội ngũ lữ hành chuyên nghiệp, mang đến trải nghiệm trọn vẹn và an tâm tuyệt đối.'}
                  </p>
                </div>

                {/* Bản đồ Google Maps & Lộ trình Tích hợp Lịch trình Từng ngày */}
                <div className="td-section mb-4" ref={routeMapSectionRef}>
                  {(() => {
                    const activeDay = selectedDayFilter !== null
                      ? itineraryDays.find((d) => d.day === selectedDayFilter)
                      : itineraryDays[0];
                    const selectedDayObj = selectedDayFilter !== null ? itineraryDays.find((d) => d.day === selectedDayFilter) : null;
                    const depPlace = tour.departureLocation || 'TP. Hồ Chí Minh, Việt Nam';
                    const destPlace = selectedDayObj ? selectedDayObj.title : (tour.name || depPlace);
                    const localRoute = resolveLocalDayRoute(tour, selectedDayObj, itineraryDays);
                    const originCoord = localRoute.hotelCoords ? `${localRoute.hotelCoords[0]},${localRoute.hotelCoords[1]}` : depPlace;
                    const destCoord = localRoute.destCoords ? `${localRoute.destCoords[0]},${localRoute.destCoords[1]}` : destPlace;
                    const gmapDirUrl = `https://www.google.com/maps/dir/?api=1&origin=${encodeURIComponent(originCoord)}&destination=${encodeURIComponent(destCoord)}&travelmode=driving`;

                    const tourNumId = Number(tour.id || tour.tourId || 1);
                    const driverNames = ['Lê Văn Hùng', 'Phạm Quốc Khánh', 'Nguyễn Thanh Tâm', 'Trần Hoàng Long'];
                    const guideNames = ['Nguyễn Minh Tuấn', 'Trần Thu Hà', 'Võ Ngọc Lan Anh', 'Đỗ Quang Huy'];
                    const transparentDispatch = {
                      provider: tour.providerName || 'Du Lịch Việt Travel',
                      license: formatPartnerLicense(tour.providerName || 'Du Lịch Việt'),
                      vehicle: `${tour.vehicle || 'Xe Universe 45 chỗ'} · Biển số 51B-${480 + (tourNumId % 90)}.${10 + (tourNumId % 80)}`,
                      driver: `${driverNames[tourNumId % driverNames.length]} · SĐT: 0903 ${String(210 + (tourNumId % 700)).padStart(3, '0')} ${String(110 + (tourNumId % 800)).padStart(3, '0')}`,
                      guide: `${guideNames[tourNumId % guideNames.length]} · SĐT: 0909 ${String(120 + (tourNumId % 700)).padStart(3, '0')} ${String(450 + (tourNumId % 500)).padStart(3, '0')}`,
                    };

                    const activityMilestones = activeDay ? [
                      { key: 'morning', icon: <FaSun style={{ color: '#d97706' }} />, time: 'Sáng 08:00', title: `Xe đón đoàn tại Khách sạn trung tâm & di chuyển tới ${activeDay.title}` },
                      { key: 'noon', icon: <FaUtensils style={{ color: '#059669' }} />, time: 'Trưa 12:00', title: 'Dùng bữa đặc sản địa phương & nhận phòng / nghỉ ngơi' },
                      { key: 'afternoon', icon: <FaCamera style={{ color: '#0284c7' }} />, time: 'Chiều 15:30', title: activeDay.content.split('\n')[0]?.slice(0, 110) || 'Tham quan các điểm nổi bật trong ngày' },
                    ] : [];

                    return (
                      <>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '10px' }}>
                          <h3 className="section-tab-heading" style={{ margin: 0 }}>
                            <FaMapMarkerAlt style={{ color: '#ef4444', marginRight: '6px' }} />
                            {selectedDayObj ? `Bản đồ chặng Ngày ${selectedDayObj.day}: ${selectedDayObj.title}` : 'Bản đồ Lộ trình & Điều phối Minh bạch'}
                          </h3>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                            <div style={{ display: 'inline-flex', background: '#f1f5f9', padding: '3px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                              <button
                                type="button"
                                onClick={() => setRouteMapEngine('interactive')}
                                style={{
                                  border: 'none', borderRadius: '6px', padding: '4px 10px', fontSize: '0.76rem', fontWeight: 700, cursor: 'pointer',
                                  background: routeMapEngine === 'interactive' ? '#0194F3' : 'transparent',
                                  color: routeMapEngine === 'interactive' ? '#fff' : '#475569',
                                }}
                              >
                                🗺️ Tuyến đường
                              </button>
                              <button
                                type="button"
                                onClick={() => setRouteMapEngine('google')}
                                style={{
                                  border: 'none', borderRadius: '6px', padding: '4px 10px', fontSize: '0.76rem', fontWeight: 700, cursor: 'pointer',
                                  background: routeMapEngine === 'google' ? '#0194F3' : 'transparent',
                                  color: routeMapEngine === 'google' ? '#fff' : '#475569',
                                }}
                              >
                                📍 Google Maps
                              </button>
                            </div>
                            <a
                              href={gmapDirUrl}
                              target="_blank"
                              rel="noopener noreferrer"
                              style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0194F3', textDecoration: 'none' }}
                            >
                              Chỉ đường Google Maps ↗
                            </a>
                          </div>
                        </div>

                        {/* Chọn nhanh ngày ngay trên đầu bản đồ để đồng bộ 2 chiều */}
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '12px' }}>
                          <button
                            type="button"
                            onClick={() => { setSelectedDayFilter(null); setSelectedActivitySlot(null); }}
                            style={{
                              padding: '5px 12px', borderRadius: '999px', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer',
                              border: selectedDayFilter === null ? '1px solid #0194F3' : '1px solid #cbd5e1',
                              background: selectedDayFilter === null ? '#0194F3' : '#ffffff',
                              color: selectedDayFilter === null ? '#ffffff' : '#334155',
                            }}
                          >
                            Toàn tuyến ({itineraryDays.length} ngày)
                          </button>
                          {itineraryDays.map((d) => (
                            <button
                              key={d.day}
                              type="button"
                              onClick={() => { setSelectedDayFilter(d.day); setSelectedActivitySlot(null); }}
                              style={{
                                padding: '5px 12px', borderRadius: '999px', fontSize: '0.78rem', fontWeight: 700, cursor: 'pointer',
                                border: selectedDayFilter === d.day ? '1px solid #0194F3' : '1px solid #cbd5e1',
                                background: selectedDayFilter === d.day ? '#e0f2fe' : '#ffffff',
                                color: selectedDayFilter === d.day ? '#0369a1' : '#334155',
                              }}
                            >
                              Ngày {d.day}
                            </button>
                          ))}
                        </div>

                        {/* Split View 2 chiều: Map bên trái | Hoạt động & Tài xế/HDV minh bạch bên phải */}
                        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(310px, 1fr))', gap: '14px', alignItems: 'stretch' }}>
                          <div>
                            {routeMapEngine === 'google' ? (
                              <GoogleMapEmbed
                                query={`${destPlace}, Việt Nam`}
                                title={selectedDayObj ? `Ngày ${selectedDayObj.day}: ${selectedDayObj.title}` : `Điểm đến: ${tour.name}`}
                                subtitle={`Khởi hành từ ${depPlace} • Chọn từng ngày hoặc hoạt động bên phải để đổi điểm trên bản đồ`}
                                height={300}
                              />
                            ) : (
                              <VietnamInteractiveMap
                                mode="tour"
                                height="300px"
                                tourRoute={resolveLocalDayRoute(tour, selectedDayObj, itineraryDays)}
                              />
                            )}
                          </div>

                          <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '14px' }}>
                            {/* Khối Minh bạch Tài xế, Xe & Hướng dẫn viên */}
                            <div style={{ background: '#ffffff', border: '1px solid #dbeafe', borderRadius: '10px', padding: '10px 12px' }}>
                              <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0369a1', marginBottom: '6px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                                <FaShieldAlt /> Minh bạch Điều phối &amp; Nhân sự Đoàn
                              </div>
                              <div style={{ display: 'grid', gap: '4px', fontSize: '0.78rem', color: '#334155' }}>
                                <div><FaBus style={{ color: '#0284c7', marginRight: '6px' }} /><b>Phương tiện:</b> {transparentDispatch.vehicle}</div>
                                <div><FaUsers style={{ color: '#059669', marginRight: '6px' }} /><b>Tài xế phụ trách:</b> {transparentDispatch.driver}</div>
                                <div><FaHeadset style={{ color: '#ea580c', marginRight: '6px' }} /><b>Hướng dẫn viên:</b> {transparentDispatch.guide}</div>
                                <div style={{ color: '#64748b', fontSize: '0.74rem' }}>
                                  Đơn vị tổ chức: <b>{transparentDispatch.provider}</b> ({transparentDispatch.license})
                                </div>
                              </div>
                            </div>

                            {/* Khối Hoạt động chặng đang chọn (bấm vào từng hoạt động để focus trên Map) */}
                            {activeDay && (
                              <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0f172a' }}>
                                  Hoạt động Ngày {activeDay.day}: {activeDay.title}
                                </div>
                                {activityMilestones.map((m) => {
                                  const isSlotActive = selectedActivitySlot === m.key && (selectedDayFilter === activeDay.day || selectedDayFilter === null);
                                  return (
                                    <button
                                      key={m.key}
                                      type="button"
                                      onClick={() => {
                                        setSelectedDayFilter(activeDay.day);
                                        setSelectedActivitySlot(m.key);
                                      }}
                                      style={{
                                        textAlign: 'left',
                                        padding: '8px 10px',
                                        borderRadius: '8px',
                                        border: isSlotActive ? '1.5px solid #0194F3' : '1px solid #e2e8f0',
                                        background: isSlotActive ? '#eff6ff' : '#ffffff',
                                        cursor: 'pointer',
                                        display: 'flex',
                                        alignItems: 'flex-start',
                                        gap: '8px',
                                        fontSize: '0.78rem',
                                        color: '#1e293b',
                                      }}
                                    >
                                      <span style={{ marginTop: '2px', flexShrink: 0 }}>{m.icon}</span>
                                      <span>
                                        <b style={{ color: '#0369a1' }}>{m.time}:</b> {m.title}
                                      </span>
                                    </button>
                                  );
                                })}
                              </div>
                            )}
                          </div>
                        </div>
                      </>
                    );
                  })()}
                </div>

                <div
                  className="ai-itinerary-tailor-box mb-4"
                  style={{
                    background: 'linear-gradient(135deg, #f0f9ff 0%, #f8fafc 100%)',
                    border: '1px solid #bae6fd',
                    borderRadius: '16px',
                    padding: '18px 20px',
                  }}
                >
                  <div className="ai-tailor-header" style={{ marginBottom: '6px' }}>
                    <div className="ai-tailor-title" style={{ color: '#0369a1' }}>
                      <FaMagic className="ai-icon-pulse" style={{ color: '#0194F3' }} />
                      <span>Tư Vấn Lịch Trình Theo Đối Tượng Du Khách (5 Phong Cách)</span>
                    </div>
                    <span className="ai-tailor-badge" style={{ background: '#0194F3', color: '#fff' }}>Tối ưu theo đoàn</span>
                  </div>
                  <p className="ai-tailor-sub" style={{ color: '#475569', marginBottom: '12px' }}>
                    Chọn nhóm khách của bạn để xem gợi ý lưu trú, ẩm thực, hành trang và áp dụng nhanh cấu hình đặt chỗ:
                  </p>
                  <div className="ai-persona-pills" style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginBottom: '14px' }}>
                    {personaOptions.map((p) => {
                      const IconComp = p.icon;
                      const isActive = selectedPersona === p.id;
                      return (
                        <button
                          key={p.id}
                          type="button"
                          onClick={() => setSelectedPersona(p.id)}
                          style={{
                            display: 'inline-flex', alignItems: 'center', gap: '6px',
                            padding: '8px 13px', borderRadius: '999px', fontSize: '0.82rem', fontWeight: 700, cursor: 'pointer',
                            border: isActive ? '1.5px solid #0194F3' : '1px solid #cbd5e1',
                            background: isActive ? '#0194F3' : '#ffffff',
                            color: isActive ? '#ffffff' : '#334155',
                            boxShadow: isActive ? '0 4px 12px rgba(1,148,243,0.22)' : 'none',
                          }}
                        >
                          <IconComp />
                          <span>{p.label}</span>
                        </button>
                      );
                    })}
                  </div>
                  <div
                    className="ai-tailor-advice-card animate-fade-in"
                    style={{
                      background: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '14px', padding: '14px 16px'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '8px', marginBottom: '8px' }}>
                      <div style={{ fontSize: '0.9rem', color: '#0f172a', fontWeight: 700 }}>
                        <FaLightbulb style={{ color: '#f59e0b', marginRight: '6px' }} />
                        Gợi ý tối ưu dành cho <b>{currentPersona.label}</b>
                      </div>
                      <span style={{ background: '#e0f2fe', color: '#0369a1', fontSize: '0.73rem', fontWeight: 700, padding: '3px 9px', borderRadius: '999px' }}>
                        {currentPersona.pace}
                      </span>
                    </div>
                    <p style={{ margin: '0 0 12px', fontSize: '0.86rem', color: '#334155', lineHeight: 1.55 }}>{currentPersona.advice}</p>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '10px', marginBottom: '12px' }}>
                      <div style={{ background: '#f8fafc', borderRadius: '10px', padding: '10px 12px', border: '1px solid #e2e8f0', fontSize: '0.8rem' }}>
                        <div style={{ fontWeight: 800, color: '#0369a1', marginBottom: '3px' }}>🏨 Lưu trú gợi ý</div>
                        <div style={{ color: '#475569', lineHeight: 1.45 }}>{currentPersona.stayTip}</div>
                      </div>
                      <div style={{ background: '#f8fafc', borderRadius: '10px', padding: '10px 12px', border: '1px solid #e2e8f0', fontSize: '0.8rem' }}>
                        <div style={{ fontWeight: 800, color: '#ea580c', marginBottom: '3px' }}>🍽️ Ẩm thực địa phương</div>
                        <div style={{ color: '#475569', lineHeight: 1.45 }}>{currentPersona.foodTip}</div>
                      </div>
                      <div style={{ background: '#f8fafc', borderRadius: '10px', padding: '10px 12px', border: '1px solid #e2e8f0', fontSize: '0.8rem' }}>
                        <div style={{ fontWeight: 800, color: '#15803d', marginBottom: '3px' }}>🎒 Checklist chuẩn bị</div>
                        <div style={{ color: '#475569', lineHeight: 1.45 }}>{currentPersona.packingTip}</div>
                      </div>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <button
                        type="button"
                        onClick={() => {
                          const cfg = currentPersona.applyConfig;
                          const maxSeats = availableSeats || 100;
                          const resolvedAdults = Math.min(maxSeats, cfg.adults);
                          const resolvedMode = cfg.mode === 'enterprise' && resolvedAdults < 10 ? 'family' : cfg.mode;
                          setBookingMode(resolvedMode);
                          setQuantity(resolvedAdults);
                          setChildCount(Math.min(Math.max(0, maxSeats - resolvedAdults), cfg.children || 0));
                          toast.info(`Đã cập nhật khung đặt tour: ${cfg.label}`);
                        }}
                        style={{
                          border: 'none', borderRadius: '8px', padding: '7px 14px',
                          background: '#ff5e1f', color: '#ffffff', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer'
                        }}
                      >
                        {currentPersona.applyConfig.label} →
                      </button>
                    </div>
                  </div>
                </div>

                <div className="td-section">
                  <div className="itinerary-section-top">
                    <div>
                      <h3 className="section-tab-heading">Lịch trình chi tiết & Hình ảnh thực tế từng ngày</h3>
                      <p className="itinerary-sub-hint">Nhấp vào từng ngày để xem nhanh lộ trình, thời gian biểu và ảnh điểm tham quan:</p>
                    </div>
                  </div>

                  {/* Horizontal Interactive Day Stepper */}
                  <div className="itinerary-day-stepper mb-3">
                    <button
                      type="button"
                      className={`day-stepper-btn ${selectedDayFilter === null ? 'active' : ''}`}
                      onClick={() => setSelectedDayFilter(null)}
                    >
                      Tất cả các ngày ({itineraryDays.length} ngày)
                    </button>
                    {itineraryDays.map((dayItem) => (
                      <button
                        key={dayItem.day}
                        type="button"
                        className={`day-stepper-btn ${selectedDayFilter === dayItem.day ? 'active' : ''}`}
                        onClick={() => setSelectedDayFilter(dayItem.day)}
                      >
                        Ngày {dayItem.day}: {dayItem.title?.substring(0, 20) || `Hành trình ngày ${dayItem.day}`}{dayItem.title?.length > 20 ? '...' : ''}
                      </button>
                    ))}
                  </div>

                  <div className="itinerary-timeline">
                    {itineraryDays
                      .filter((item) => selectedDayFilter === null || selectedDayFilter === item.day)
                      .map((item) => {
                        const dayPhotos = getItineraryDayPhotos(tour, item.day, item.title);
                        return (
                          <div key={item.day} className="itinerary-day-card modern-day-card">
                            <div className="itinerary-day-header" style={{ justifyContent: 'space-between', flexWrap: 'wrap', gap: '8px' }}>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '10px', flex: 1 }}>
                                <div className="itinerary-day-badge">
                                  NGÀY {item.day}
                                </div>
                                <h4 className="itinerary-day-title">{item.title}</h4>
                              </div>
                              <button
                                type="button"
                                onClick={() => {
                                  setSelectedDayFilter(item.day);
                                  setSelectedActivitySlot(null);
                                  routeMapSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                                }}
                                style={{
                                  padding: '5px 10px',
                                  borderRadius: '8px',
                                  border: '1px solid #bae6fd',
                                  background: '#f0f9ff',
                                  color: '#0369a1',
                                  fontSize: '0.76rem',
                                  fontWeight: 700,
                                  cursor: 'pointer',
                                  display: 'inline-flex',
                                  alignItems: 'center',
                                  gap: '5px',
                                }}
                              >
                                <FaMapMarkerAlt /> Xem trên Map
                              </button>
                            </div>

                            {/* Time Slot Milestones Badges (bấm vào để định vị trên bản đồ) */}
                            <div className="day-time-slots">
                              <button
                                type="button"
                                className="time-slot-pill slot-morning"
                                style={{ cursor: 'pointer', border: selectedDayFilter === item.day && selectedActivitySlot === 'morning' ? '1.5px solid #d97706' : undefined }}
                                onClick={() => {
                                  setSelectedDayFilter(item.day);
                                  setSelectedActivitySlot('morning');
                                  routeMapSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                                }}
                              >
                                <FaSun className="slot-icon" /> Sáng 08:00 · Đón đoàn & Khởi hành
                              </button>
                              <button
                                type="button"
                                className="time-slot-pill slot-noon"
                                style={{ cursor: 'pointer', border: selectedDayFilter === item.day && selectedActivitySlot === 'noon' ? '1.5px solid #059669' : undefined }}
                                onClick={() => {
                                  setSelectedDayFilter(item.day);
                                  setSelectedActivitySlot('noon');
                                  routeMapSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                                }}
                              >
                                <FaUtensils className="slot-icon" /> Trưa 12:00 · Dùng bữa đặc sản
                              </button>
                              <button
                                type="button"
                                className="time-slot-pill slot-afternoon"
                                style={{ cursor: 'pointer', border: selectedDayFilter === item.day && selectedActivitySlot === 'afternoon' ? '1.5px solid #0284c7' : undefined }}
                                onClick={() => {
                                  setSelectedDayFilter(item.day);
                                  setSelectedActivitySlot('afternoon');
                                  routeMapSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                                }}
                              >
                                <FaCamera className="slot-icon" /> Chiều 15:30 · Tham quan & Sống ảo
                              </button>
                            </div>

                            {/* Reference Destination Photos for this Day */}
                            {dayPhotos && dayPhotos.length > 0 && (
                              <div className="day-ref-photos-section">
                                <div className="ref-photos-label">
                                  <FaCamera style={{ color: '#0194f3', marginRight: '6px' }} />
                                  <span>Ảnh thực tế điểm đến Ngày {item.day}:</span>
                                </div>
                                <div className="day-photos-grid">
                                  {dayPhotos.map((photo, pIdx) => (
                                    <div
                                      key={pIdx}
                                      className="day-photo-item"
                                      onClick={() => setDayLightboxPhoto(photo)}
                                      title={photo.title}
                                    >
                                      <img src={photo.url} alt={photo.title} loading="lazy" />
                                      <div className="day-photo-overlay">
                                        <span className="day-photo-tag">{photo.tag || 'Điểm đến'}</span>
                                        <span className="day-photo-title">{photo.title}</span>
                                        <span className="day-photo-zoom-btn">
                                          <FaExpand />
                                        </span>
                                      </div>
                                    </div>
                                  ))}
                                </div>
                              </div>
                            )}

                            <div className="itinerary-day-body">
                              <div className="itinerary-day-text">
                                {item.content.split('\n').map((line, lIdx) => (
                                  <p key={lIdx} style={{ margin: '0 0 8px 0' }}>{line}</p>
                                ))}
                              </div>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
              </div>
            )}

            {/* Tab: Hộ Chiếu, Visa & Cẩm Nang Hành Trang Chuyên Sâu */}
            {activeTab === 'domain_guide' && (
              <div className="tab-pane-content animate-fade-in">
                {/* 1. Header Banner Phân Định Nghiệp Vụ */}
                <div className="domain-overview-banner card-surface mb-4">
                  <div className="domain-banner-header">
                    <span className={`domain-tag-pill ${isIntl ? 'tag-intl' : 'tag-dom'}`}>
                      {domainProfile.badge}
                    </span>
                    <h3 className="domain-banner-title">{domainProfile.label}</h3>
                    <p className="domain-banner-desc">{domainProfile.tagline}</p>
                  </div>

                  <div className="domain-pillars-grid">
                    <div className="pillar-item">
                      <FaPassport className="pillar-icon" />
                      <div className="pillar-body">
                        <strong>{domainProfile.passportVisa.title}</strong>
                        <p>{domainProfile.passportVisa.summary}</p>
                      </div>
                    </div>

                    <div className="pillar-item">
                      <FaPlane className="pillar-icon" />
                      <div className="pillar-body">
                        <strong>Hàng Không & Ga Đón</strong>
                        <p>{domainProfile.aviationBaggage.airportTerminal} · {domainProfile.aviationBaggage.carrierStandard}</p>
                      </div>
                    </div>

                    <div className="pillar-item">
                      <FaShieldAlt className="pillar-icon" />
                      <div className="pillar-body">
                        <strong>Bảo Hiểm Toàn Diện</strong>
                        <p>{domainProfile.insurance.name} (Tối đa <strong>{domainProfile.insurance.maxCoverage}</strong>)</p>
                      </div>
                    </div>

                    <div className="pillar-item">
                      <FaUsers className="pillar-icon" />
                      <div className="pillar-body">
                        <strong>Đội Ngũ Hướng Dẫn Viên</strong>
                        <p>{domainProfile.guides.system}</p>
                      </div>
                    </div>
                  </div>
                </div>

                {/* 2. Interactive AI Passport & Visa Clearance Checker (Dành cho Tour Quốc Tế) */}
                {isIntl ? (
                  <div className="ai-passport-checker-card card-surface mb-4">
                    <div className="checker-header">
                      <div className="checker-title-box">
                        <FaPassport className="checker-magic-icon" style={{ color: '#0284c7' }} />
                        <div>
                          <h4 className="checker-title">Kiểm Tra Thời Hạn Hộ Chiếu & Thủ Tục Visa</h4>
                          <span className="checker-sub">Kiểm tra ngay tính hợp lệ của hộ chiếu theo quy định xuất nhập cảnh quốc tế:</span>
                        </div>
                      </div>
                      <span className="checker-badge">Quy Chuẩn Xuất Nhập Cảnh</span>
                    </div>

                    <form onSubmit={handlePassportCheck} className="checker-form-wrap">
                      <div className="checker-input-row">
                        <div className="input-group-date">
                          <label className="input-label">
                            <FaPassport style={{ marginRight: '6px', color: '#0284c7' }} /> Ngày hết hạn trên Hộ chiếu của bạn:
                          </label>
                          <input 
                            type="date"
                            className="form-control date-picker-input"
                            value={passportInputDate}
                            onChange={(e) => {
                              setPassportInputDate(e.target.value);
                              if (passportCheckResult) setPassportCheckResult(null);
                            }}
                          />
                        </div>
                        <button type="submit" className="btn btn-primary btn-check-passport">
                          <FaCheckCircle style={{ marginRight: '6px' }} /> Kiểm Tra Điều Kiện Xuất Cảnh
                        </button>
                      </div>
                    </form>

                    {passportCheckResult && (
                      <div className={`passport-result-card animate-fade-in ${passportCheckResult.alertType}`}>
                        <div className="result-status-header">
                          {passportCheckResult.isValid ? (
                            <FaCheckCircle className="result-icon success" />
                          ) : (
                            <FaExclamationTriangle className="result-icon danger" />
                          )}
                          <strong>{passportCheckResult.message}</strong>
                        </div>
                        <p className="result-action-hint">{passportCheckResult.actionHint}</p>
                      </div>
                    )}

                    {/* Visa Checklist Breakdown */}
                    <div className="visa-breakdown-box mt-3">
                      <h5 className="breakdown-title">
                        <FaFileContract style={{ marginRight: '6px', color: '#7c3aed' }} />
                        Quy định thị thực tại nước sở tại ({smartPack.country}):
                      </h5>
                      <div className="visa-notice-banner">
                        <p>{smartPack.visaNotice}</p>
                      </div>
                      <ul className="visa-doc-checklist">
                        {domainProfile.passportVisa.details.map((d, dIdx) => (
                          <li key={dIdx}><FaCheck className="check-bullet" /> {d}</li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ) : (
                  /* Hướng dẫn giấy tờ nội địa */
                  <div className="domestic-papers-card card-surface mb-4">
                    <h4 className="checker-title">
                      <FaFileContract style={{ marginRight: '8px', color: '#0284c7' }} />
                      Giấy tờ tùy thân cần chuẩn bị cho chuyến đi trong nước:
                    </h4>
                    <ul className="domestic-papers-list">
                      {domainProfile.passportVisa.details.map((d, dIdx) => (
                        <li key={dIdx}><FaCheckCircle className="check-bullet text-primary" /> {d}</li>
                      ))}
                    </ul>
                  </div>
                )}

                {/* 3. Cẩm Nang Chuẩn Bị Hành Trang & Ngoại Tệ (Smart Pack-List Bento) */}
                <div className="smart-pack-bento-grid">
                  <div className="bento-pack-card pack-essentials card-surface">
                    <h4 className="bento-pack-title">
                      <FaSuitcase className="bento-pack-icon" /> Hành trang thiết yếu cần mang theo
                    </h4>
                    <ul className="pack-checklist">
                      {smartPack.essentials.map((item, itemIdx) => (
                        <li key={itemIdx}><FaCheck className="pack-bullet" /> {item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="bento-pack-card pack-meta card-surface">
                    <h4 className="bento-pack-title">
                      <FaExchangeAlt className="bento-pack-icon" /> Tiền tệ & Ổ cắm điện tại {smartPack.country}
                    </h4>
                    <div className="currency-box mb-3">
                      <span className="currency-label">Đơn vị tiền tệ:</span>
                      <b className="currency-val">{smartPack.currency.name} ({smartPack.currency.code})</b>
                      <span className="exchange-rate-hint">Tỷ giá tham khảo: {smartPack.currency.exchangeRate}</span>
                    </div>

                    <div className="plug-box">
                      <span className="currency-label">Chuẩn chân cắm điện thoại / laptop:</span>
                      <p className="plug-val">{smartPack.plugType}</p>
                    </div>

                    <div className="aviation-luggage-box mt-3">
                      <span className="currency-label">Quy chuẩn hành lý miễn cước:</span>
                      <p className="luggage-val">{domainProfile.aviationBaggage.baggageAllowance}</p>
                      <span className="meetup-hint">{domainProfile.aviationBaggage.meetupNotice}</span>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 2: Services 2-Column Standard */}
            {activeTab === 'services' && (
              <div className="tab-pane-content">
                <div className="services-two-cols">
                  <div className="service-col-box included-box">
                    <h3 className="service-box-title title-inclusions">
                      <FaCheckCircle /> Dịch vụ bao gồm trọn gói
                    </h3>
                    <ul className="service-list">
                      {inclusions.map((item, idx) => (
                        <li key={idx}><FaCheckCircle className="li-icon inc-icon" /> {item}</li>
                      ))}
                    </ul>
                  </div>

                  <div className="service-col-box excluded-box">
                    <h3 className="service-box-title title-exclusions">
                      <FaTimesCircle /> Dịch vụ không bao gồm
                    </h3>
                    <ul className="service-list">
                      {exclusions.map((item, idx) => (
                        <li key={idx}><FaTimesCircle className="li-icon exc-icon" /> {item}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 3: Policy & B2B Rules */}
            {activeTab === 'policy' && (
              <div className="tab-pane-content">
                <div className="policy-box">
                  <h3 className="policy-heading"><FaShieldAlt /> Quy định & Chính sách áp dụng cho chuyến đi</h3>
                  
                  <div className="policy-grid">
                    <div className="policy-detail-card">
                      <div className="policy-card-header text-amber" style={{ color: '#d97706' }}>
                        <FaChild style={{ color: '#d97706' }} /> Chính Sách Giá Vé Trẻ Em
                      </div>
                      <ul className="policy-card-list">
                        <li><strong>Dưới 2 tuổi:</strong> 10% giá vé người lớn (miễn phí ăn ngủ cùng bố mẹ, có bảo hiểm).</li>
                        <li><strong>Từ 2 đến dưới 10 tuổi:</strong> 75% giá tour (có ghế ngồi riêng trên xe, suất ăn riêng, ngủ chung giường với bố mẹ).</li>
                        <li><strong>Từ 11 tuổi trở lên:</strong> Tính 100% tiêu chuẩn người lớn (đầy đủ giường riêng, suất ăn).</li>
                      </ul>
                    </div>

                    <div className="policy-detail-card">
                      <div className="policy-card-header text-danger" style={{ color: '#dc2626' }}>
                        <FaCalendarCheck style={{ color: '#dc2626' }} /> Điều Kiện Hoàn Hủy Tour Linh Hoạt
                      </div>
                      <ul className="policy-card-list">
                        <li><strong>Hủy trước 20 ngày:</strong> Miễn phí 100% (hoàn tiền không thu phí chuyển khoản).</li>
                        <li><strong>Hủy từ 10 - 19 ngày:</strong> Phí hủy 30% tổng giá trị dịch vụ tour.</li>
                        <li><strong>Hủy từ 05 - 09 ngày:</strong> Phí hủy 50% tổng giá trị tour.</li>
                        <li><strong>Hủy dưới 05 ngày hoặc vắng mặt:</strong> Phí hủy 100% theo quy định hàng không/khách sạn.</li>
                      </ul>
                    </div>

                    <div className="policy-detail-card">
                      <div className="policy-card-header text-primary" style={{ color: '#0194f3' }}>
                        <FaShieldAlt style={{ color: '#0194f3' }} /> Bảo Hiểm Du Lịch & Hỗ Trợ Y Tế
                      </div>
                      <ul className="policy-card-list">
                        <li>Bảo hiểm du lịch nội địa mức bồi thường tối đa <strong>100.000.000 VNĐ/khách/vụ</strong>.</li>
                        <li>Tour quốc tế được bảo hiểm toàn cầu mức bồi thường <strong>1.000.000.000 VNĐ (1 Tỷ đồng)</strong>.</li>
                        <li>Tổng đài hỗ trợ cứu hộ khẩn cấp y tế Bảo Việt Tourism Care sẵn sàng 24/7.</li>
                      </ul>
                    </div>

                    <div className="policy-detail-card">
                      <div className="policy-card-header text-success" style={{ color: '#16a34a' }}>
                        <FaBuilding style={{ color: '#16a34a' }} /> Chính Sách Khách Đoàn Doanh Nghiệp (B2B)
                      </div>
                      <ul className="policy-card-list">
                        <li><strong>Chiết khấu 5%:</strong> Tự động giảm trực tiếp cho đoàn từ 10 - 19 khách.</li>
                        <li><strong>Chiết khấu 10%:</strong> Tự động giảm trực tiếp cho đoàn từ 20 khách trở lên.</li>
                        <li><strong>Hóa đơn VAT điện tử:</strong> Hỗ trợ xuất hóa đơn tài chính hợp lệ ngay trong ngày.</li>
                        <li><strong>Gala Dinner & Teambuilding:</strong> Hỗ trợ thiết kế backdrop chụp ảnh và MC teambuilding.</li>
                      </ul>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Tab 4: Verified customer reviews */}
            {activeTab === 'ai_insights' && (
              <div className="tab-pane-content">
                <div className="ai-sentiment-dashboard">
                  <div className="ai-sentiment-score-header">
                    <div className="ai-score-circle">
                      <span className="score-num">{reviewsList.length ? averageReviewRating.toFixed(1) : '—'}</span>
                      <span className="score-max">/ 5.0</span>
                    </div>
                    <div className="ai-score-meta">
                      <div className="ai-score-rating">
                        {[...Array(5)].map((_, i) => (
                          <FaStar key={i} style={{ color: i < Math.round(averageReviewRating) ? '#f59e0b' : '#cbd5e1', fontSize: '1.1rem' }} />
                        ))}
                        <span className="ai-score-text">{reviewsList.length ? 'Điểm trung bình đánh giá' : 'Chưa có đánh giá'}</span>
                      </div>
                      <p className="ai-score-desc">
                        Dựa trên <strong>{reviewsList.length} đánh giá</strong> của khách đã hoàn thành tour.
                      </p>
                    </div>
                  </div>

                  <div className="ai-bento-grid">
                    <div className="ai-bento-card">
                      <div className="bento-card-title text-primary">
                        <FaCheckCircle style={{ color: '#0194f3', marginRight: '6px' }} />
                        Đánh giá từ khách đã hoàn thành tour
                      </div>
                      <p className="ai-score-desc">
                        Mỗi tài khoản chỉ được đánh giá một lần sau khi đơn hàng có tour này được xác nhận hoàn thành.
                      </p>
                    </div>
                  </div>

                  {/* Customer Reviews & Feedback Section */}
                  <div className="customer-reviews-section">
                    <div className="reviews-section-header">
                      <h4 className="reviews-title">
                        <FaComments style={{ color: '#0194f3', marginRight: '8px' }} />
                        Nhận xét đã xác thực ({reviewsList.length} đánh giá)
                      </h4>
                      <button 
                        type="button" 
                        className="btn btn-outline-primary btn-sm btn-open-review"
                        onClick={handleOpenReviewForm}
                      >
                        <FaPen style={{ marginRight: '6px' }} /> {showReviewForm ? 'Đóng biểu mẫu' : 'Viết đánh giá của bạn'}
                      </button>
                    </div>
                    {user && !reviewEligibility?.canReview && !reviewEligibility?.alreadyReviewed && (
                      <p style={{ color: '#64748b', fontSize: '0.86rem', marginBottom: '14px' }}>
                        Bạn có thể đánh giá sau khi đơn đặt tour này được đánh dấu hoàn thành.
                      </p>
                    )}

                    {/* Review Form */}
                    {showReviewForm && (
                      <div className="write-review-box animate-fade-in mb-4">
                        <h5 className="write-review-heading">Chia sẻ cảm nhận thực tế của bạn về chuyến đi</h5>
                        <form onSubmit={handleCustomReviewSubmit}>
                          <div className="form-row-grid">
                            <div className="form-group">
                              <label style={{ fontSize: '0.84rem', fontWeight: '600', color: '#334155' }}>Hình thức chuyến đi:</label>
                              <select 
                                className="form-control"
                                value={newReviewType}
                                onChange={e => setNewReviewType(e.target.value)}
                              >
                                <option value="Gia đình">Gia đình có trẻ em / người lớn tuổi</option>
                                <option value="Cặp đôi">Cặp đôi / Nghỉ dưỡng</option>
                                <option value="Khách đoàn B2B">Đoàn thể Doanh nghiệp (B2B)</option>
                                <option value="Nhóm bạn">Nhóm bạn bè</option>
                                <option value="Một mình">Du lịch cá nhân (Solo)</option>
                              </select>
                            </div>
                            <div className="form-group">
                              <label style={{ fontSize: '0.84rem', fontWeight: '600', color: '#334155' }}>Đánh giá số sao:</label>
                              <div className="star-rating-select">
                                {[1, 2, 3, 4, 5].map(s => (
                                  <FaStar 
                                    key={s} 
                                    className={`star-select-icon ${s <= newReviewRating ? 'active' : ''}`}
                                    onClick={() => setNewReviewRating(s)}
                                  />
                                ))}
                                <span className="rating-select-text">{newReviewRating}/5 Sao</span>
                              </div>
                            </div>
                          </div>
                          <div className="form-group mt-2">
                            <label style={{ fontSize: '0.84rem', fontWeight: '600', color: '#334155' }}>Nội dung nhận xét chi tiết:</label>
                            <textarea 
                              className="form-control" 
                              rows="3" 
                              placeholder="Hãy chia sẻ trải nghiệm về khách sạn, xe đưa đón, hướng dẫn viên, ẩm thực và cảnh quan..."
                              value={newReviewComment}
                              onChange={e => setNewReviewComment(e.target.value)}
                              required
                            ></textarea>
                          </div>
                          <div className="form-action-row mt-3">
                            <button type="submit" className="btn btn-primary" style={{ borderRadius: '20px', padding: '8px 22px' }}>
                              <FaCheckCircle style={{ marginRight: '6px' }} /> Đăng đánh giá ngay
                            </button>
                          </div>
                        </form>
                      </div>
                    )}

                    {/* Filter Pills */}
                    <div className="reviews-filter-pills mb-3">
                      {['Tất cả', '5 Sao', '4 Sao'].map(f => (
                        <button 
                          key={f}
                          type="button" 
                          className={`filter-pill-btn ${reviewFilter === f ? 'active' : ''}`}
                          onClick={() => setReviewFilter(f)}
                        >
                          {f}
                        </button>
                      ))}
                    </div>

                    {/* Reviews List */}
                    <div className="reviews-cards-list">
                      {filteredReviews.map(r => (
                        <div key={r.id} className="review-card-item">
                          <div className="review-card-header">
                            <div className="reviewer-info-group">
                              <div className="reviewer-avatar-circle" style={{ backgroundColor: '#0194f3' }}>
                                {(r.author || 'K').trim().slice(0, 2).toUpperCase()}
                              </div>
                              <div>
                                <div className="reviewer-name-row">
                                  <span className="reviewer-name">{r.author}</span>
                                  <span className="reviewer-badge-verified">
                                    <FaCheckCircle className="verified-icon" /> Đã hoàn thành tour
                                  </span>
                                </div>
                                <div className="reviewer-meta-sub">
                                  {r.tripType && <span className="trip-type-tag">{r.tripType}</span>}
                                  <span className="review-date-text">{new Date(r.createdAt).toLocaleDateString('vi-VN')}</span>
                                </div>
                              </div>
                            </div>
                            <div className="review-stars-box">
                              {[...Array(5)].map((_, i) => (
                                <FaStar key={i} style={{ color: i < r.rating ? '#f59e0b' : '#cbd5e1', fontSize: '0.9rem' }} />
                              ))}
                            </div>
                          </div>

                          <p className="review-body-text">{r.comment}</p>
                        </div>
                      ))}
                      {filteredReviews.length === 0 && (
                        <p style={{ color: '#64748b', padding: '20px 0' }}>
                          {reviewsList.length === 0 ? 'Chưa có đánh giá đã xác thực cho tour này.' : 'Không có đánh giá phù hợp bộ lọc.'}
                        </p>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sticky Booking Sidebar Right Column */}
          <div className="td-sidebar">
            <div className="booking-card">
              {!isTourActive && (
                <div style={{
                  background: '#fffbeb',
                  border: '1px solid #fde68a',
                  borderRadius: '10px',
                  padding: '12px 14px',
                  marginBottom: '16px',
                  color: '#92400e',
                  fontSize: '0.86rem',
                  lineHeight: '1.4',
                  display: 'flex',
                  alignItems: 'flex-start',
                  gap: '8px'
                }}>
                  <FaExclamationTriangle style={{ color: '#d97706', fontSize: '1.1rem', flexShrink: 0, marginTop: '2px' }} />
                  <div>
                    <strong style={{ display: 'block', marginBottom: '2px', color: '#b45309' }}>Tour đang tạm ẩn</strong>
                    Tour du lịch này hiện đang tạm ẩn / đóng nhận khách, vui lòng chọn tour khác hoặc liên hệ hotline để được hỗ trợ.
                  </div>
                </div>
              )}
              <div className="price-box">
                {hasDiscount && (
                  <div className="sidebar-original-row">
                    <span className="sidebar-original-price">{formatPrice(originalPrice)}</span>
                    <span className="sidebar-discount-pill">-{discountPercent}% TIẾT KIỆM</span>
                  </div>
                )}
                <div className="sidebar-price-row">
                  <span className="price">{formatPrice(price)}</span>
                  <span className="price-unit">/ 1 vé người lớn</span>
                </div>
              </div>
              
              {/* Upcoming Departure Dates Calendar Picker */}
              {(() => {
                const departureMap = new Map(departureDatesList.map((d) => [d.isoDate, d]));
                const refIso = activeDepartureDate || (departureDatesList[0] && departureDatesList[0].isoDate);
                const refDateObj = refIso ? new Date(`${refIso}T00:00:00`) : new Date();
                const viewYear = calendarMonth ? calendarMonth.year : refDateObj.getFullYear();
                const viewMonth = calendarMonth ? calendarMonth.month : refDateObj.getMonth();
                const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
                // Monday = 0 ... Sunday = 6
                const firstDayDow = (new Date(viewYear, viewMonth, 1).getDay() + 6) % 7;
                const formatShortPrice = (val) => {
                  const num = Number(val || 0);
                  if (num >= 1000000) return `${Number((num / 1000000).toFixed(2))}tr`;
                  if (num >= 1000) return `${Math.round(num / 1000)}k`;
                  return `${num}đ`;
                };
                const shiftMonth = (delta) => {
                  const next = new Date(viewYear, viewMonth + delta, 1);
                  setCalendarMonth({ year: next.getFullYear(), month: next.getMonth() });
                };
                const cells = [];
                for (let b = 0; b < firstDayDow; b++) cells.push(null);
                for (let day = 1; day <= daysInMonth; day++) {
                  const mm = String(viewMonth + 1).padStart(2, '0');
                  const dd = String(day).padStart(2, '0');
                  const iso = `${viewYear}-${mm}-${dd}`;
                  cells.push({ day, iso, info: departureMap.get(iso) || null });
                }

                const todayIso = (() => {
                  const now = new Date();
                  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(now.getDate()).padStart(2, '0')}`;
                })();
                const pickDateAndSyncCalendar = (iso) => {
                  if (!iso) return;
                  setSelectedDepartureDate(iso);
                  const d = new Date(`${iso}T00:00:00`);
                  if (!Number.isNaN(d.getTime())) {
                    setCalendarMonth({ year: d.getFullYear(), month: d.getMonth() });
                  }
                };
                const estimatedReturnStr = (() => {
                  if (!selectedDateObj?.isoDate) return '';
                  const start = new Date(`${selectedDateObj.isoDate}T00:00:00`);
                  const days = Math.max(1, Number(tour.duration || 1));
                  const ret = new Date(start.getFullYear(), start.getMonth(), start.getDate() + (days - 1));
                  return ret.toLocaleDateString('vi-VN');
                })();

                return (
                  <div className="departure-schedule-box mb-3">
                    <label className="schedule-box-label">
                      <FaCalendarAlt style={{ color: '#0194f3', marginRight: '6px' }} />
                      Chọn ngày khởi hành phù hợp:
                    </label>

                    {/* Chọn nhanh theo danh sách đợt khởi hành hoặc chọn ngày bất kỳ */}
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '10px' }}>
                      <select
                        aria-label="Chọn đợt khởi hành"
                        value={matchedPresetDate ? activeDepartureDate : ''}
                        onChange={(e) => pickDateAndSyncCalendar(e.target.value)}
                        style={{
                          padding: '8px 10px',
                          borderRadius: '8px',
                          border: '1px solid #cbd5e1',
                          background: '#ffffff',
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          color: '#0f172a',
                          width: '100%',
                          cursor: 'pointer'
                        }}
                      >
                        {!matchedPresetDate && (
                          <option value="">Ngày tự chọn ({selectedDateObj?.dateStr})</option>
                        )}
                        {departureDatesList.filter((d) => !hasTourDatePassed(d.isoDate)).map((d) => (
                          <option key={d.isoDate} value={d.isoDate}>
                            {d.dateStr} ({d.dayOfWeek}) · {d.seats} chỗ
                          </option>
                        ))}
                      </select>

                      <input
                        type="date"
                        aria-label="Chọn ngày khởi hành tùy ý"
                        min={todayIso}
                        value={activeDepartureDate || todayIso}
                        onChange={(e) => {
                          const val = e.target.value;
                          if (val) pickDateAndSyncCalendar(val);
                        }}
                        style={{
                          padding: '7px 10px',
                          borderRadius: '8px',
                          border: '1px solid #cbd5e1',
                          background: '#ffffff',
                          fontSize: '0.8rem',
                          fontWeight: 600,
                          color: '#0f172a',
                          width: '100%',
                          cursor: 'pointer'
                        }}
                      />
                    </div>

                    <div className="schedule-calendar-card">
                      <div className="schedule-calendar-header">
                        <button
                          type="button"
                          className="calendar-nav-btn"
                          onClick={() => shiftMonth(-1)}
                          aria-label="Tháng trước"
                        >
                          <FaChevronLeft />
                        </button>
                        <span className="calendar-month-title">
                          Tháng {viewMonth + 1} / {viewYear}
                        </span>
                        <button
                          type="button"
                          className="calendar-nav-btn"
                          onClick={() => shiftMonth(1)}
                          aria-label="Tháng sau"
                        >
                          <FaChevronRight />
                        </button>
                      </div>

                      <div className="schedule-calendar-weekdays">
                        {['T2', 'T3', 'T4', 'T5', 'T6', 'T7', 'CN'].map((w) => (
                          <span key={w}>{w}</span>
                        ))}
                      </div>

                      <div className="schedule-calendar-grid">
                        {cells.map((cell, idx) => {
                          if (!cell) return <span key={`empty-${idx}`} className="calendar-day-empty" />;
                          const isExpired = hasTourDatePassed(cell.iso);
                          const isScheduled = Boolean(cell.info) && !isExpired;
                          const isAvailable = !isExpired;
                          const isSelected = activeDepartureDate === cell.iso;
                          return (
                            <button
                              key={cell.iso}
                              type="button"
                              disabled={!isAvailable}
                              onClick={() => isAvailable && setSelectedDepartureDate(cell.iso)}
                              className={`calendar-day-cell ${isScheduled ? 'available' : isAvailable ? 'custom-available' : 'disabled'} ${isSelected ? 'active' : ''}`}
                              title={isScheduled ? `${cell.info.dayOfWeek}, ${cell.info.dateStr} — Còn ${cell.info.seats} chỗ` : (isAvailable ? `Chọn ngày ${cell.day}/${viewMonth + 1}/${viewYear}` : 'Ngày đã qua')}
                            >
                              <span className="calendar-day-num">{cell.day}</span>
                              {(isScheduled || isSelected) && (
                                <span className="calendar-day-price">{formatShortPrice(cell.info ? cell.info.price : price)}</span>
                              )}
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {selectedDateObj && (
                      <div className="schedule-selected-summary">
                        <div className="schedule-pill-left">
                          <span className="schedule-pill-dow">{selectedDateObj.dayOfWeek}</span>
                          <span className="schedule-pill-date">{selectedDateObj.dateStr}</span>
                          {estimatedReturnStr && (
                            <span style={{ fontSize: '0.73rem', color: '#64748b', marginTop: '2px' }}>
                              Về dự kiến: {estimatedReturnStr}
                            </span>
                          )}
                        </div>
                        <div className="schedule-pill-right">
                          <span className={`schedule-seats-badge ${selectedDateObj.seats <= 6 ? 'badge-urgent' : 'badge-ok'}`}>
                            {selectedDateObj.seats <= 6 ? `Sắp hết vé (còn ${selectedDateObj.seats})` : `Còn ${selectedDateObj.seats} chỗ`}
                          </span>
                          <span className="schedule-pill-price">{formatPrice(selectedDateObj.price)}</span>
                        </div>
                      </div>
                    )}
                  </div>
                );
              })()}

              {/* Phân luồng nghiệp vụ Đặt Chỗ: Cá Nhân / Gia Đình vs Doanh Nghiệp Lớn B2B */}
              <div style={{ marginBottom: '14px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '6px', background: '#f1f5f9', padding: '4px', borderRadius: '10px', marginBottom: '12px' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setBookingMode('personal');
                      setQuantity((q) => Math.min(9, Math.max(1, q)));
                    }}
                    style={{
                      border: 'none', borderRadius: '8px', padding: '8px 6px', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer',
                      background: bookingMode === 'personal' ? '#0194F3' : 'transparent',
                      color: bookingMode === 'personal' ? '#fff' : '#475569'
                    }}
                  >
                    Cá nhân (1–9 vé)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setBookingMode('enterprise');
                      setQuantity((q) => Math.max(10, Math.min(availableSeats || 50, q)));
                    }}
                    style={{
                      border: 'none', borderRadius: '8px', padding: '8px 6px', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer',
                      background: bookingMode === 'enterprise' ? '#7e22ce' : 'transparent',
                      color: bookingMode === 'enterprise' ? '#fff' : '#475569'
                    }}
                  >
                    Doanh nghiệp B2B
                  </button>
                </div>

                {bookingMode === 'personal' ? (
                  <div className="quantity-box" style={{ marginBottom: 0 }}>
                    <label>Chọn nhanh số khách cá nhân / gia đình:</label>
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '6px', marginBottom: '10px' }}>
                      {[1, 2, 4, 6].map((preset) => (
                        <button
                          key={preset}
                          type="button"
                          disabled={preset > availableSeats}
                          onClick={() => setQuantity(preset)}
                          style={{
                            padding: '7px 4px', borderRadius: '8px', fontSize: '0.8rem', fontWeight: 700, cursor: 'pointer',
                            border: quantity === preset ? '1.5px solid #0194F3' : '1px solid #cbd5e1',
                            background: quantity === preset ? '#e0f2fe' : '#fff',
                            color: quantity === preset ? '#0369a1' : '#334155'
                          }}
                        >
                          {preset} khách
                        </button>
                      ))}
                    </div>
                    <div className="qty-controls">
                      <button type="button" aria-label="Giảm số lượng vé" onClick={() => setQuantity(q => Math.max(1, q - 1))}>-</button>
                      <input type="number" value={quantity} readOnly />
                      <button
                        type="button"
                        aria-label="Tăng số lượng vé"
                        disabled={quantity >= Math.min(9, Math.max(1, availableSeats - childCount))}
                        onClick={() => setQuantity(q => Math.min(Math.min(9, Math.max(1, availableSeats - childCount)), q + 1))}
                      >+</button>
                    </div>
                    <small className="seats-indicator-text">
                      {departureHasPassed
                        ? 'Ngày khởi hành đã qua; vui lòng chọn đợt khởi hành khác bên trên'
                        : availableSeats > 0
                          ? `✓ Đặt lẻ tối đa 9 vé (Còn ${availableSeats} chỗ) · Đi đoàn ≥10 người? Chọn tab Doanh nghiệp B2B`
                          : 'Đợt khởi hành này hiện đã hết chỗ'}
                    </small>
                  </div>
                ) : (
                  <div style={{ background: '#faf5ff', border: '1px solid #e9d5ff', borderRadius: '12px', padding: '12px' }}>
                    <div style={{ fontSize: '0.82rem', fontWeight: 800, color: '#6b21a8', marginBottom: '8px' }}>
                      Quy mô đoàn Doanh nghiệp / B2B:
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '6px', marginBottom: '10px' }}>
                      {[
                        { label: '10–19 khách', sub: 'Giảm 5%', val: 10 },
                        { label: '20–49 khách', sub: 'Giảm 10%', val: 20 },
                        { label: '50+ khách', sub: 'Xe riêng', val: 50 },
                      ].map((tier) => (
                        <button
                          key={tier.val}
                          type="button"
                          onClick={() => setQuantity(Math.min(availableSeats || 100, tier.val))}
                          style={{
                            padding: '6px 4px', borderRadius: '8px', cursor: 'pointer', textAlign: 'center',
                            border: quantity >= tier.val && ((tier.val === 10 && quantity < 20) || (tier.val === 20 && quantity < 50) || (tier.val === 50 && quantity >= 50))
                              ? '1.5px solid #7e22ce' : '1px solid #d8b4fe',
                            background: '#fff'
                          }}
                        >
                          <div style={{ fontSize: '0.74rem', fontWeight: 800, color: '#581c87' }}>{tier.label}</div>
                          <div style={{ fontSize: '0.68rem', color: '#7e22ce', fontWeight: 700 }}>{tier.sub}</div>
                        </button>
                      ))}
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '8px' }}>
                      <label style={{ fontSize: '0.78rem', fontWeight: 700, color: '#4c1d95', whiteSpace: 'nowrap' }}>Số lượng đoàn:</label>
                      <input
                        type="number"
                        min={10}
                        max={availableSeats || 200}
                        value={quantity}
                        onChange={(e) => setQuantity(Math.max(10, Math.min(availableSeats || 200, Number(e.target.value) || 10)))}
                        style={{ width: '100%', padding: '6px 10px', borderRadius: '8px', border: '1px solid #c084fc', fontWeight: 800, color: '#4c1d95' }}
                      />
                    </div>
                    <div style={{ fontSize: '0.75rem', color: '#5b21b6', lineHeight: 1.45 }}>
                      {isEnterpriseAccount ? (
                        <>✓ Đã xác thực B2B: <b>{user.companyName || user.fullName}</b> (MST: {user.taxCode || '0301465890'}) · Hỗ trợ xuất VAT & Công nợ.</>
                      ) : (
                        <>✓ Hỗ trợ Hợp đồng đoàn <code>HD-DDMMYYYY-XXX</code>, hóa đơn VAT & xe Universe/HDV riêng.</>
                      )}
                    </div>
                  </div>
                )}
              </div>

              {/* B2B Group discount alert */}
              {isB2bEligible && (
                <div className="b2b-discount-alert">
                  <FaPercent /> <b>Ưu đãi khách đoàn:</b> Đã giảm {Math.round(b2bDiscountRate * 100)}% ({formatPrice(discountAmount)}) cho đoàn {quantity} khách!
                </div>
              )}

              {/* Tùy chọn Trẻ em & Phòng lưu trú cho Khách cá nhân (Chuẩn Traveloka) */}
              {bookingMode === 'personal' && (
                <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '10px', padding: '10px 12px', marginBottom: '12px', fontSize: '0.8rem' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                    <span style={{ fontWeight: 700, color: '#334155' }}>Trẻ em (5–11 tuổi · 70% vé):</span>
                    <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                      <button type="button" onClick={() => setChildCount((c) => Math.max(0, c - 1))} style={{ width: '24px', height: '24px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#fff', fontWeight: 700, cursor: 'pointer' }}>-</button>
                      <b style={{ minWidth: '14px', textAlign: 'center' }}>{childCount}</b>
                      <button
                        type="button"
                        disabled={childCount >= 4 || (quantity + childCount) >= availableSeats}
                        onClick={() => setChildCount((c) => Math.min(4, Math.max(0, availableSeats - quantity), c + 1))}
                        style={{ width: '24px', height: '24px', borderRadius: '6px', border: '1px solid #cbd5e1', background: '#fff', fontWeight: 700, cursor: (childCount >= 4 || (quantity + childCount) >= availableSeats) ? 'not-allowed' : 'pointer' }}
                      >+</button>
                    </div>
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer', color: '#334155', fontWeight: 600 }}>
                    <input type="checkbox" checked={singleRoom} onChange={(e) => setSingleRoom(e.target.checked)} style={{ accentColor: '#0194F3' }} />
                    Phụ thu phòng đơn khách sạn (+650.000 đ)
                  </label>
                </div>
              )}

              {/* Bảng kê giá minh bạch chuẩn OTA */}
              <div style={{ background: '#f8fafc', border: '1px solid #e2e8f0', borderRadius: '12px', padding: '12px', marginBottom: '12px', fontSize: '0.84rem' }}>
                {bookingMode === 'personal' && (childCount > 0 || singleRoom) && (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', fontSize: '0.78rem', marginBottom: '4px' }}>
                      <span>Người lớn ({quantity} vé):</span>
                      <span>{formatPrice(price * quantity)}</span>
                    </div>
                    {childCount > 0 && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', fontSize: '0.78rem', marginBottom: '4px' }}>
                        <span>Trẻ em 70% ({childCount} bé):</span>
                        <span>{formatPrice(childSubtotal)}</span>
                      </div>
                    )}
                    {singleRoom && (
                      <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', fontSize: '0.78rem', marginBottom: '6px' }}>
                        <span>Phụ thu phòng đơn:</span>
                        <span>+{formatPrice(roomSupplement)}</span>
                      </div>
                    )}
                  </>
                )}
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#475569', marginBottom: '5px' }}>
                  <span>Tổng giá trị hành trình:</span>
                  <strong style={{ color: '#0f172a' }}>{formatPrice(finalTotal)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#0194F3', marginBottom: '5px' }}>
                  <span>Đặt cọc giữ chỗ hôm nay ({depositPercent}%):</span>
                  <strong>{formatPrice(depositNowAmount)}</strong>
                </div>
                <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b', fontSize: '0.78rem', borderTop: '1px dashed #cbd5e1', paddingTop: '5px' }}>
                  <span>Thanh toán phần còn lại trước khởi hành:</span>
                  <span>{formatPrice(remainingLaterAmount)}</span>
                </div>
              </div>

              <div className="action-btns" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                <button
                  type="button"
                  className="btn btn-primary btn-full btn-buy-now"
                  disabled={!isTourActive || !availableSeats || departureHasPassed}
                  onClick={handleBuyNow}
                >
                  <FaBolt /> {!isTourActive ? 'Tạm ngừng nhận chỗ' : (departureHasPassed ? 'Lịch khởi hành đã qua' : availableSeats ? 'ĐẶT TOUR NGAY' : 'Hiện hết chỗ')}
                </button>
                <button
                  type="button"
                  className="btn btn-outline btn-full btn-add-cart"
                  disabled={!isTourActive || !availableSeats || departureHasPassed}
                  onClick={handleAddToCart}
                >
                  <FaShoppingCart /> Thêm Vào Giỏ Hàng
                </button>
              </div>
              
              <div className="support-info mt-4">
                <div className="trust-bullets">
                  <span><FaCheckCircle style={{ color: '#10b981', marginRight: '6px' }} /> Miễn phí giữ chỗ trong 24 giờ</span>
                  <span><FaShieldAlt style={{ color: '#0194F3', marginRight: '6px' }} /> Bảo mật thanh toán trực tuyến</span>
                  <span><FaHeadset style={{ color: '#8b5cf6', marginRight: '6px' }} /> Hỗ trợ tư vấn đoàn B2B 24/7</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Personalized Recommendations */}
        {recommendedTours && recommendedTours.length > 0 && (
          <div className="td-recommendations mt-5 pt-4">
            <div className="rec-header">
              <h3 className="rec-title">
                <FaCompass style={{ color: '#0194F3', marginRight: '8px' }} /> Gợi ý tour tương tự dành riêng cho bạn
              </h3>
              <p className="rec-subtitle">
                Hệ thống đề xuất dựa trên sở thích danh mục và hành vi xem tour gần đây của bạn.
              </p>
            </div>
            <div className="tour-grid">
              {recommendedTours.map((item) => (
                <TourCard key={item.id} tour={item} />
              ))}
            </div>
          </div>
        )}
      </div>

      {/* Day Photo Detail Lightbox Modal */}
      {dayLightboxPhoto && (
        <div className="lightbox-backdrop animate-fade-in" onClick={() => setDayLightboxPhoto(null)}>
          <div className="lightbox-container" onClick={(e) => e.stopPropagation()}>
            <div className="lightbox-header">
              <div className="lightbox-meta">
                <span className="lightbox-title-text">{dayLightboxPhoto.title}</span>
                <span className="lightbox-counter-pill">{dayLightboxPhoto.tag || 'Ảnh thực tế'}</span>
              </div>
              <button
                type="button"
                className="lightbox-close-btn"
                onClick={() => setDayLightboxPhoto(null)}
                aria-label="Đóng ảnh"
              >
                <FaTimes />
              </button>
            </div>
            <div className="lightbox-stage">
              <div className="lightbox-img-wrapper">
                <img
                  src={dayLightboxPhoto.url}
                  alt={dayLightboxPhoto.title}
                  className="lightbox-large-img"
                />
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Mobile / Compact Viewport Sticky Bottom Booking Bar (Traveloka/Airbnb Pattern) */}
      <div className="mobile-sticky-bottom-bar" aria-label="Thanh đặt tour nhanh trên thiết bị di động">
        <div className="mobile-bar-price-info">
          <span className="mobile-bar-price-label">Tổng cộng tạm tính</span>
          <span className="mobile-bar-price-value">{formatPrice(finalTotal)}</span>
        </div>
        <div className="mobile-bar-actions">
          <button
            type="button"
            className="btn btn-primary mobile-bar-buy-btn"
            disabled={!isTourActive || !availableSeats || departureHasPassed}
            onClick={handleBuyNow}
          >
            <FaBolt /> {!isTourActive ? 'Tạm ẩn' : (availableSeats ? 'Đặt Ngay' : 'Hết chỗ')}
          </button>
        </div>
      </div>
    </div>
  );
};

export default TourDetailPage;
