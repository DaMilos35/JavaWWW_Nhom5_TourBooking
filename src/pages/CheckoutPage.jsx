import React, { useState, useEffect, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import GoogleMapEmbed from '../components/common/GoogleMapEmbed';
import { useCart, calcCartItemSubtotal } from '../context/CartContext';
import { useAuth } from '../context/AuthContext';
import { orderApi, paymentApi } from '../api/axiosConfig';
import { toast } from 'react-toastify';
import { hasTourDatePassed } from '../utils/tourDate';
import {
  FaCheckCircle, FaClipboardList, FaArrowLeft, FaEnvelope, FaUser, FaPhone,
  FaMapMarkerAlt, FaCreditCard, FaQrcode, FaShieldAlt, FaTag, FaClock,
  FaTicketAlt, FaPrint, FaCopy, FaCheck, FaLock, FaBuilding, FaFileInvoice,
  FaUsers, FaChevronDown, FaChevronUp, FaInfoCircle, FaCalendarAlt, FaPercent,
  FaArrowRight, FaMoneyBillWave, FaBarcode, FaPlaneDeparture, FaStar
} from 'react-icons/fa';
import './CheckoutPage.css';
import { getTierInfo } from '../utils/membershipUtils';
import { isInternationalTour } from '../utils/travelBusinessRules';
import { formatContractId } from '../utils/contractDispatch';
import { b2bEcosystemStore } from '../utils/b2bEcosystemStore';
import { FaGlobeAsia } from 'react-icons/fa';
import { FaCrown, FaGem, FaMedal, FaCoins } from 'react-icons/fa';

// Mã giảm giá hợp lệ mô phỏng hệ thống
const AVAILABLE_VOUCHERS = {
  'TRAVELOKA2026': { code: 'TRAVELOKA2026', type: 'PERCENT', value: 10, label: 'Giảm 10% tổng đơn' },
  'DULICHVIET': { code: 'DULICHVIET', type: 'FIXED', value: 200000, label: 'Giảm 200.000₫' },
  'SUMMER500': { code: 'SUMMER500', type: 'FIXED', value: 500000, label: 'Giảm 500.000₫ đơn từ 5 triệu', minSpend: 5000000 },
};

const CheckoutPage = () => {
  const { items, getTotal, clearCart } = useCart();
  const { user, isAuthenticated } = useAuth();
  const navigate = useNavigate();

  const [step, setStep] = useState(1); // 1: Thông tin, 2: Thanh toán, 3: Vé E-Ticket
  const [useMyProfile, setUseMyProfile] = useState(true);
  const [isB2bInvoice, setIsB2bInvoice] = useState(false);

  // Nhận diện tài khoản Doanh nghiệp B2B
  const isCorporateAccount = useMemo(() => {
    if (!user) return false;
    if (String(user.accountType || '').toUpperCase() === 'ENTERPRISE') return true;
    const corpKeywords = ['corp', 'group', 'company', 'vietnam', 'vin', 'fpt', 'viettel', 'vcb'];
    const u = (user.username || '').toLowerCase();
    const e = (user.email || '').toLowerCase();
    return corpKeywords.some(kw => u.includes(kw) || e.includes(kw));
  }, [user]);

  const corpCompany = useMemo(
    () => (isCorporateAccount ? b2bEcosystemStore.getCompanyByUser(user) : null),
    [isCorporateAccount, user]
  );

  const corpEmployees = useMemo(
    () => (corpCompany ? b2bEcosystemStore.getEmployees(corpCompany.companyId) : []),
    [corpCompany]
  );

  // Form liên hệ
  const [formData, setFormData] = useState({
    contactName: '',
    contactPhone: '',
    contactEmail: '',
    contactAddress: '',
    companyName: '',
    taxId: '',
    notes: '',
  });

  // Tự động điền dữ liệu của riêng từng tài khoản ngay khi load
  useEffect(() => {
    if (user && useMyProfile) {
      setFormData(prev => ({
        ...prev,
        contactName: user.fullName || user.username || '',
        contactPhone: user.phone || '0901234567',
        contactEmail: user.email || '',
        contactAddress: user.address || 'Hồ Chí Minh, Việt Nam',
        companyName: isCorporateAccount ? (user.companyName || corpCompany?.companyName || user.fullName || 'Tập đoàn Doanh nghiệp') : prev.companyName,
        taxId: isCorporateAccount ? (user.taxCode || corpCompany?.taxCode || '') : prev.taxId,
      }));
      if (isCorporateAccount) {
        setIsB2bInvoice(true);
      }
    }
  }, [user, useMyProfile, isCorporateAccount]);

  // Danh sách hành khách đi cùng (bao gồm người lớn + trẻ em)
  const totalAdultTravelers = useMemo(() => {
    return items.reduce((sum, item) => sum + (item.quantity || 1), 0);
  }, [items]);
  const totalChildTravelers = useMemo(() => {
    return items.reduce((sum, item) => sum + Math.max(0, Number(item.childCount || 0)), 0);
  }, [items]);
  const totalTravelers = totalAdultTravelers + totalChildTravelers;

  const [passengers, setPassengers] = useState([]);
  useEffect(() => {
    // Khởi tạo / cập nhật danh sách hành khách theo tổng số vé mà vẫn giữ tên đã nhập
    const count = Math.max(1, totalTravelers);
    setPassengers((prev) => Array.from({ length: count }, (_, i) => {
      const existing = prev[i];
      const defaultAgeGroup = i >= totalAdultTravelers ? 'Trẻ em (5 - 11 tuổi)' : 'Người lớn (> 12 tuổi)';
      if (existing) {
        return {
          ...existing,
          id: i + 1,
          name: existing.name || (i === 0 && user ? (user.fullName || user.username) : ''),
        };
      }
      return {
        id: i + 1,
        name: i === 0 && user ? (user.fullName || user.username) : '',
        gender: 'Nam',
        ageGroup: defaultAgeGroup
      };
    }));
  }, [totalTravelers, totalAdultTravelers, user]);

  // Đồng hồ đếm ngược giữ chỗ 15 phút
  const [timeLeft, setTimeLeft] = useState(900); // 15 phút
  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft(prev => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  const formatTimer = (secs) => {
    const m = Math.floor(secs / 60);
    const s = secs % 60;
    return `${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  };

  // Phương thức thanh toán
  const [paymentMethod, setPaymentMethod] = useState('VIETQR'); // VIETQR, VNPAY, MOMO, CREDIT_CARD, OFFICE
  const [cardInfo, setCardInfo] = useState({
    cardNumber: '',
    cardHolder: '',
    expiry: '',
    cvv: ''
  });

  // Voucher
  const [voucherInput, setVoucherInput] = useState('');
  const [appliedVoucher, setAppliedVoucher] = useState(null);
  const [voucherError, setVoucherError] = useState('');

  // Trạng thái đơn hàng
  const [loading, setLoading] = useState(false);
  const [createdOrder, setCreatedOrder] = useState(null);
  const [paymentInfo, setPaymentInfo] = useState(null);
  const [copiedKey, setCopiedKey] = useState(null);

  const isItemPassed = (item) => {
    const departureDate = item?.tour?.selectedDepartureDate || item?.tour?.departureDate || item?.tour?.startDate;
    return !departureDate || hasTourDatePassed(departureDate);
  };

  const hasExpiredTours = (items || []).some(isItemPassed);

  const hasInactiveTours = useMemo(() => {
    return (items || []).some(item => {
      const tour = item?.tour || {};
      const status = tour.status || item.status;
      if (status && status !== 'ACTIVE') return true;
      if (tour.isActive === false || tour.is_active === 0) return true;
      return false;
    });
  }, [items]);

  // Kiểm tra giỏ hàng trống hoặc có tour tạm ẩn (chỉ kiểm tra ở bước 1 và 2 trước khi tạo đơn hàng)
  useEffect(() => {
    if (step !== 3 && !createdOrder && (!items || items.length === 0)) {
      navigate('/cart');
    } else if (step !== 3 && !createdOrder && hasInactiveTours) {
      toast.error('Có tour trong giỏ hàng đang tạm ngừng mở bán, vui lòng kiểm tra lại giỏ hàng');
      navigate('/cart');
    }
  }, [items, navigate, createdOrder, step, hasInactiveTours]);

  // Tính toán giá và chiết khấu (đồng bộ 100% với OrderService)
  const subTotal = getTotal();

  // Chiết khấu đoàn B2B / Khách đoàn: >=20 người giảm 10%, >=10 người giảm 5%
  const b2bDiscountAmount = useMemo(() => items.reduce((sum, item) => {
    const guestCount = Number(item.quantity || 1) + Math.max(0, Number(item.childCount || 0));
    const rate = guestCount >= 20 ? 0.10 : guestCount >= 10 ? 0.05 : 0;
    return sum + Math.round(calcCartItemSubtotal(item) * rate);
  }, 0), [items]);
  const b2bDiscountPercent = useMemo(() => items.reduce((maxRate, item) => {
    const guestCount = Number(item.quantity || 1) + Math.max(0, Number(item.childCount || 0));
    return Math.max(maxRate, guestCount >= 20 ? 10 : guestCount >= 10 ? 5 : 0);
  }, 0), [items]);
  const afterGroupDiscount = Math.max(0, subTotal - b2bDiscountAmount);

  // Membership discount is applied before a voucher on the server.
  const tierInfo = useMemo(() => getTierInfo(user?.membershipTier, user?.totalSpent), [user]);
  const memberDiscountAmount = useMemo(() => {
    return Math.round(afterGroupDiscount * (tierInfo.discountRate || 0));
  }, [afterGroupDiscount, tierInfo]);

  // Chiết khấu voucher
  const voucherDiscountAmount = useMemo(() => {
    if (!appliedVoucher) return 0;
    const base = Math.max(0, afterGroupDiscount - memberDiscountAmount);
    if (appliedVoucher.type === 'PERCENT') {
      return Math.min(base, Math.round((base * appliedVoucher.value) / 100));
    }
    return Math.min(base, appliedVoucher.value);
  }, [appliedVoucher, afterGroupDiscount, memberDiscountAmount]);

  // 2. Điểm thưởng tích lũy (Points Redemption: 1 điểm = 1.000 VNĐ)
  const userLoyaltyPoints = user?.loyaltyPoints || 0;
  const maxSpendBeforePoints = Math.max(0, afterGroupDiscount - voucherDiscountAmount - memberDiscountAmount);
  const maxPointsUsable = Math.min(userLoyaltyPoints, Math.floor(maxSpendBeforePoints / 1000));
  const [useLoyaltyPoints, setUseLoyaltyPoints] = useState(false);
  const pointsDiscountAmount = useLoyaltyPoints ? (maxPointsUsable * 1000) : 0;

  // 3. Gói bảo hiểm du lịch (BASIC 0đ vs PLUS +150.000đ/khách) & Tổng giá trị đơn
  const [insuranceTier, setInsuranceTier] = useState('BASIC'); // 'BASIC' | 'PLUS'
  const totalPassengersCount = totalTravelers;
  const insuranceFee = insuranceTier === 'PLUS' ? totalPassengersCount * 150000 : 0;
  const finalTotalAmount = Math.max(0, afterGroupDiscount - memberDiscountAmount - voucherDiscountAmount - pointsDiscountAmount + insuranceFee);

  // 4. Kế hoạch thanh toán: FULL (100%) vs DEPOSIT (30%)
  const [paymentPlan, setPaymentPlan] = useState('FULL'); // 'FULL' or 'DEPOSIT'
  const hasIntlTour = useMemo(() => items.some(item => isInternationalTour(item.tour || item)), [items]);
  const depositPercent = hasIntlTour ? 50 : 30;
  const depositAmount = paymentPlan === 'DEPOSIT' ? Math.round((finalTotalAmount * depositPercent) / 100) : finalTotalAmount;
  const remainingAmount = paymentPlan === 'DEPOSIT' ? (finalTotalAmount - depositAmount) : 0;
  const amountToPayNow = paymentPlan === 'DEPOSIT' ? depositAmount : finalTotalAmount;

  const formatPrice = (price) => {
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(price);
  };

  // Xử lý Voucher
  const handleApplyVoucher = (e) => {
    e.preventDefault();
    setVoucherError('');
    const code = voucherInput.trim().toUpperCase();
    if (!code) return;

    const voucher = AVAILABLE_VOUCHERS[code];
    if (!voucher) {
      setVoucherError('Mã ưu đãi không tồn tại hoặc đã hết hạn.');
      return;
    }
    if (voucher.minSpend && (afterGroupDiscount - memberDiscountAmount) < voucher.minSpend) {
      setVoucherError(`Mã này chỉ áp dụng cho đơn từ ${formatPrice(voucher.minSpend)} trở lên.`);
      return;
    }
    setAppliedVoucher(voucher);
    toast.success(`Đã áp dụng mã ưu đãi ${code}: ${voucher.label}!`);
  };

  const handleRemoveVoucher = () => {
    setAppliedVoucher(null);
    setVoucherInput('');
    setVoucherError('');
  };

  // Sao chép nhanh số tài khoản / nội dung
  const copyToClipboard = (text, key) => {
    navigator.clipboard.writeText(text);
    setCopiedKey(key);
    toast.info('Đã sao chép vào bộ nhớ tạm!');
    setTimeout(() => setCopiedKey(null), 2500);
  };

  // Bước 1: Tiếp tục đến thanh toán
  const handleProceedToPayment = (e) => {
    e.preventDefault();
    if (hasInactiveTours) {
      toast.error('Có tour trong giỏ hàng đang tạm ngừng mở bán, vui lòng kiểm tra lại giỏ hàng');
      navigate('/cart');
      return;
    }
    if (!formData.contactName?.trim() || !formData.contactPhone?.trim() || !formData.contactEmail?.trim()) {
      toast.error('Vui lòng cung cấp đầy đủ họ tên, số điện thoại và email nhận vé.');
      return;
    }

    const phoneRegex = /^(0|\+84)[0-9]{8,10}$/;
    const cleanPhone = formData.contactPhone.replace(/[\s.-]+/g, '');
    if (!phoneRegex.test(cleanPhone)) {
      toast.warning('Số điện thoại không hợp lệ (Vui lòng nhập 10-11 số bắt đầu bằng 0, VD: 0912345678 hoặc 02473007300)');
      return;
    }

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(formData.contactEmail.trim())) {
      toast.warning('Địa chỉ email nhận vé điện tử không đúng định dạng.');
      return;
    }

    const emptyPassenger = passengers.find(p => !(p.name?.trim() || p.fullName?.trim()));
    if (emptyPassenger) {
      toast.warning('Vui lòng điền đầy đủ tên các hành khách trong danh sách.');
      return;
    }

    if (isB2bInvoice && (!formData.companyName.trim() || !formData.taxId.trim())) {
      toast.warning('Vui lòng nhập đầy đủ Tên công ty và Mã số thuế để xuất hóa đơn VAT.');
      return;
    }

    setStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  // Bước 2: Tạo đơn và thanh toán
  const handlePlaceOrder = async () => {
    if (hasInactiveTours) {
      toast.error('Có tour trong giỏ hàng đang tạm ngừng mở bán, vui lòng kiểm tra lại giỏ hàng');
      navigate('/cart');
      return;
    }
    if (hasExpiredTours) {
      toast.error('Tour đã hết hạn khởi hành. Vui lòng kiểm tra lại giỏ hàng.');
      return;
    }
    if (!['VIETQR', 'VNPAY', 'OFFICE'].includes(paymentMethod)) {
      toast.error('Phương thức thanh toán này chưa được tích hợp. Vui lòng chọn VietQR, VNPay hoặc Thanh toán tại văn phòng.');
      return;
    }

    if (paymentMethod === 'CREDIT_CARD') {
      const cardNum = cardInfo.cardNumber || cardInfo.number;
      const cardName = cardInfo.cardHolder || cardInfo.name;
      if (!cardNum?.trim() || !cardName?.trim() || !cardInfo.expiry?.trim() || !cardInfo.cvv?.trim()) {
        toast.warning('Vui lòng điền đầy đủ số thẻ, tên chủ thẻ, ngày hết hạn và mã CVV.');
        return;
      }
    }

    setLoading(true);
    try {
      const orderPayload = {
        contactName: formData.contactName,
        contactPhone: formData.contactPhone,
        contactEmail: formData.contactEmail,
        notes: [
          formData.notes,
          `[Phương thức: ${paymentMethod}]`,
          `[Bảo hiểm: ${insuranceTier === 'PLUS' ? `Gói Toàn Diện Plus (+${formatPrice(insuranceFee)})` : 'Gói Cơ Bản (Đã bao gồm)'}]`,
          (isB2bInvoice && formData.companyName) ? `[Doanh nghiệp: ${formData.companyName} | MST: ${formData.taxId}]` : null
        ].filter(Boolean).join(' - '),
        isB2b: isB2bInvoice || b2bDiscountPercent > 0 || isCorporateAccount,
        companyName: isB2bInvoice ? formData.companyName : null,
        taxId: isB2bInvoice ? formData.taxId : null,
        paymentMethod,
        paymentType: paymentPlan,
        depositPercent: paymentPlan === 'DEPOSIT' ? depositPercent : 100,
        pointsUsed: useLoyaltyPoints ? maxPointsUsable : 0,
        insuranceFee,
        insuranceTier,
        voucherCode: appliedVoucher?.code || null,
        passengers: passengers.map(p => ({
          fullName: (p.name || p.fullName || '').trim(),
          gender: p.gender,
          ageGroup: p.ageGroup
        })),
        items: items.map(item => ({
          tourId: item?.tour?.id || item?.tour?.tourId || item?.tourId || item?.id,
          quantity: item.quantity,
          childCount: Math.max(0, Number(item.childCount || 0)),
          singleRoom: Boolean(item.singleRoom),
          departureDate: item.selectedDepartureDate || item.departureDate || item.tour?.selectedDepartureDate || item.tour?.departureDate || item.tour?.startDate || null
        }))
      };

      const res = await orderApi.createOrder(orderPayload);
      const newOrder = res.data;
      setCreatedOrder(newOrder);

      // Nếu thanh toán qua cổng VNPay, chuyển hướng người dùng sang VNPay Gateway:
      if (paymentMethod === 'VNPAY') {
        try {
          const vnpayRes = await paymentApi.createVnPayUrl(newOrder.id, window.location.origin + '/vnpay/return');
          if (vnpayRes && vnpayRes.data && vnpayRes.data.paymentUrl) {
            clearCart();
            window.location.href = vnpayRes.data.paymentUrl;
            return;
          }
        } catch (vnpayErr) {
          console.warn('VNPay is unavailable:', vnpayErr);
          toast.error(vnpayErr.response?.data?.message || 'Cổng VNPay chưa sẵn sàng; đơn vẫn chờ thanh toán bằng chuyển khoản.');
          setPaymentMethod('VIETQR');
          try {
            const infoRes = await paymentApi.getInfo(newOrder.id);
            setPaymentInfo(infoRes.data);
          } catch (infoErr) {
            console.warn('Không tải được thông tin thanh toán dự phòng:', infoErr);
          }
        }
      }

      if (paymentMethod === 'VIETQR') {
        try {
          const infoRes = await paymentApi.getInfo(newOrder.id);
          setPaymentInfo(infoRes.data);
        } catch (infoErr) {
          console.warn('Không tải được thông tin VietQR:', infoErr);
        }
      }

      setStep(3); // Chuyển sang màn hình E-Ticket TRƯỚC khi dọn giỏ hàng
      clearCart();
      window.scrollTo({ top: 0, behavior: 'smooth' });
      toast.success('Đơn đặt tour đã được tạo. Chỗ được giữ tạm trong 30 phút.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Có lỗi xảy ra khi tạo đơn hàng. Vui lòng thử lại.');
    } finally {
      setLoading(false);
    }
  };

  const handlePaymentNotice = async () => {
    if (!createdOrder) return;
    try {
      const res = await paymentApi.confirm({ orderId: createdOrder.id, paymentMethod: 'VIETQR' });
      setCreatedOrder(res.data);
      toast.success('Đã gửi thông báo chuyển khoản; đơn sẽ được xác nhận sau khi đối soát.');
    } catch (err) {
      toast.error(err.response?.data?.message || 'Không thể gửi thông báo thanh toán.');
    }
  };

  // ==============================================================
  // MÀN HÌNH BƯỚC 3: VÉ ĐIỆN TỬ E-TICKET (BOARDING PASS TRAVELOKA)
  // ==============================================================
  if (step === 3 && createdOrder) {
    return (
      <div className="checkout-page py-5">
        <div className="container" style={{ maxWidth: '820px' }}>
          
          {/* Banner Hoàn Tất */}
          <div className="checkout-success-banner text-center mb-4">
            <div className="success-icon-wrap">
              <FaCheckCircle className="success-icon" />
            </div>
            <h1 className="success-title">ĐƠN ĐẶT TOUR ĐÃ ĐƯỢC TẠO</h1>
            <p className="success-subtitle">
              Mã đơn hàng: <strong className="highlight-code">{createdOrder.orderCode || `ORD-${createdOrder.id}`}</strong>
              <span className="badge-paid-pill ml-2">
                <FaCheck /> {createdOrder.paymentStatus === 'PAID' ? 'ĐÃ THANH TOÁN' : createdOrder.paymentStatus === 'PENDING_PAYMENT' ? 'CHỜ XÁC MINH THANH TOÁN' : 'CHỜ THANH TOÁN'}
              </span>
            </p>
          </div>

          {/* Vé Điện Tử E-Ticket (Traveloka Flight / Hotel Pass Style) */}
          <div className="eticket-card" id="e-ticket-print">
            {/* Header Vé */}
            <div className="eticket-header">
              <div className="eticket-brand">
                <span className="brand-logo-text"><FaPlaneDeparture style={{ marginRight: "8px", color: "#0194F3" }} /> DU LỊCH VIỆT</span>
                <span className="brand-tag">THÔNG TIN ĐƠN ĐẶT TOUR</span>
              </div>
              <div className="eticket-status-badge">
                <FaShieldAlt /> GIỮ CHỖ TẠM THỜI 30 PHÚT
              </div>
            </div>

            {/* Thân Vé */}
            <div className="eticket-body">
              <div className="eticket-row">
                <div className="eticket-col">
                  <span className="eticket-label">MÃ ĐƠN HÀNG / BOOKING CODE</span>
                  <span className="eticket-value code-accent">{createdOrder.orderCode || `ORD-${createdOrder.id}`}</span>
                </div>
                <div className="eticket-col">
                  <span className="eticket-label">NGÀY ĐẶT CHỖ</span>
                  <span className="eticket-value">{new Date(createdOrder.orderDate || Date.now()).toLocaleDateString('vi-VN')}</span>
                </div>
                <div className="eticket-col">
                  <span className="eticket-label">PHƯƠNG THỨC THANH TOÁN</span>
                  <span className="eticket-value">{paymentMethod}</span>
                </div>
              </div>

              <div className="eticket-divider-dashed"></div>

              {/* Thông tin khách hàng */}
              <div className="eticket-row">
                <div className="eticket-col">
                  <span className="eticket-label">NGƯỜI ĐẠI DIỆN ĐẶT TOUR</span>
                  <span className="eticket-value name-bold">{createdOrder.contactName || user?.fullName}</span>
                </div>
                <div className="eticket-col">
                  <span className="eticket-label">SỐ ĐIỆN THOẠI</span>
                  <span className="eticket-value">{createdOrder.contactPhone || user?.phone}</span>
                </div>
                <div className="eticket-col">
                  <span className="eticket-label">EMAIL NHẬN VÉ</span>
                  <span className="eticket-value">{createdOrder.contactEmail || user?.email}</span>
                </div>
              </div>

              <div className="eticket-divider-dashed"></div>

              {/* Danh sách Tour đã đặt */}
              <div className="eticket-tours-section">
                <span className="eticket-label mb-2 d-block">CHI TIẾT CHUYẾN ĐI ({createdOrder.details?.length || items.length} TOUR)</span>
                {(createdOrder.details && createdOrder.details.length > 0 ? createdOrder.details : items).map((item, idx) => {
                  const t = item.tour || item;
                  return (
                    <div key={idx} className="eticket-tour-item">
                      <div className="tour-thumb-box">
                        <img src={t.imageUrl || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=200'} alt={t.name} />
                      </div>
                      <div className="tour-info-box">
                        <h4 className="tour-name">{t.name || t.tourName}</h4>
                        <div className="tour-meta-row">
                          <span><FaMapMarkerAlt style={{ color: '#0194F3', marginRight: '4px' }} /> Điểm đón: <b>{t.departureLocation || 'TP. Hồ Chí Minh'}</b></span>
                          <span><FaClock aria-hidden="true" style={{ color: '#0194F3', marginRight: '4px' }} /> Thời lượng: <b>{t.duration || 3} ngày</b></span>
                          {(item.departureDate || t.startDate) && <span><FaCalendarAlt style={{ color: '#0194F3', marginRight: '4px' }} /> Khởi hành: <b>{new Date((item.departureDate || t.startDate) + 'T00:00:00').toLocaleDateString('vi-VN')}</b></span>}
                          <span><FaUsers style={{ color: '#0194F3', marginRight: '4px' }} /> Số vé: <b>{item.quantity || 1} khách</b></span>
                        </div>
                      </div>
                      <div className="tour-price-box text-right">
                        <span className="price-tag">{formatPrice((item.unitPrice || t.price) * (item.quantity || 1))}</span>
                      </div>
                    </div>
                  );
                })}
              </div>

              <div className="eticket-divider-dashed"></div>

              {/* Bảng kê chi tiết hóa đơn trên E-Ticket */}
              <div style={{ fontSize: '0.88rem', color: '#334155', display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '12px' }}>
                {createdOrder.discountPercent > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#15803d' }}>
                    <span>Ưu đãi khách đoàn (đã áp dụng vào đơn giá):</span>
                    <b>-{createdOrder.discountPercent}%</b>
                  </div>
                )}
                {Number(createdOrder.memberDiscount || 0) > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#15803d' }}>
                    <span>Đặc quyền hội viên:</span>
                    <b>-{formatPrice(createdOrder.memberDiscount)}</b>
                  </div>
                )}
                {Number(createdOrder.voucherDiscount || 0) > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#15803d' }}>
                    <span>Mã ưu đãi ({createdOrder.voucherCode}):</span>
                    <b>-{formatPrice(createdOrder.voucherDiscount)}</b>
                  </div>
                )}
                {Number(createdOrder.pointsDiscount || 0) > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#15803d' }}>
                    <span>Đổi điểm tích lũy ({createdOrder.pointsUsed} điểm):</span>
                    <b>-{formatPrice(createdOrder.pointsDiscount)}</b>
                  </div>
                )}
                {insuranceFee > 0 && (
                  <div style={{ display: 'flex', justifyContent: 'space-between', color: '#0369a1' }}>
                    <span>Bảo hiểm Toàn Diện Plus ({totalPassengersCount} khách):</span>
                    <b>+{formatPrice(insuranceFee)}</b>
                  </div>
                )}
                {createdOrder.paymentType === 'DEPOSIT' && (
                  <>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#b45309', paddingTop: '4px', borderTop: '1px dashed #e2e8f0' }}>
                      <span>Đặt cọc đợt 1 ({createdOrder.depositPercent || depositPercent}%):</span>
                      <b>{formatPrice(createdOrder.depositAmount || depositAmount)}</b>
                    </div>
                    <div style={{ display: 'flex', justifyContent: 'space-between', color: '#64748b' }}>
                      <span>Còn lại thanh toán sau:</span>
                      <b>{formatPrice(createdOrder.remainingAmount ?? remainingAmount)}</b>
                    </div>
                  </>
                )}
              </div>

              <div className="eticket-divider-dashed"></div>

              {/* Footer vé: Mã QR tra cứu, Bảo hiểm & Tổng tiền */}
              <div className="eticket-footer-row">
                <div className="barcode-box">
                  <img
                    src={`https://api.qrserver.com/v1/create-qr-code/?size=110x110&data=TOURBOOKING-${createdOrder.orderCode || createdOrder.id}`}
                    alt="Mã QR tra cứu đơn đặt tour"
                    className="qr-img"
                  />
                  <div className="barcode-caption">
                    <span>Mã tra cứu đơn đặt tour / Hợp đồng</span>
                    <strong>{formatContractId(createdOrder)}</strong>
                    <span style={{ display: 'block', marginTop: '4px', color: '#0369a1', fontWeight: 600, fontSize: '0.82rem' }}>
                      🛡️ Mã HĐ Bảo Hiểm: {`${hasIntlTour ? 'CHUBB' : 'BV'}-TB-${createdOrder.id || '2026'}-${insuranceTier === 'PLUS' ? 'PLUS' : 'STD'}`}
                      {' '}({insuranceTier === 'PLUS' ? (hasIntlTour ? 'Gói Plus 2 Tỷ VNĐ' : 'Gói Plus 200 Tr VNĐ') : (hasIntlTour ? '1 Tỷ VNĐ' : '100 Tr VNĐ')})
                    </span>
                  </div>
                </div>

                <div className="final-amount-box text-right">
                <span className="final-label">TỔNG GIÁ TRỊ ĐƠN HÀNG</span>
                  <span className="final-val">{formatPrice(createdOrder.totalAmount ?? finalTotalAmount)}</span>
                  <span className="tax-included-note">
                    {paymentMethod === 'OFFICE'
                      ? 'Vui lòng mang mã đơn hàng đến quầy giao dịch trong 24 giờ để thanh toán và nhận hợp đồng.'
                      : 'Chỗ được giữ tạm 30 phút; đơn chỉ được xác nhận sau khi thanh toán được đối soát.'}
                  </span>
                </div>
              </div>
            </div>

            {/* Thông báo Email */}
            <div className="eticket-notice">
              <FaEnvelope className="notice-icon" />
              <span>
                Thông tin đơn hàng được lưu trong tài khoản của quý khách. Đây chưa phải vé xác nhận khởi hành.
              </span>
            </div>
          </div>

          {paymentMethod === 'VIETQR' && paymentInfo && createdOrder.paymentStatus !== 'PAID' && (
            <div className="vietqr-details-box mt-4 no-print" style={{ background: '#fff', borderRadius: '16px', padding: '20px', border: '1px solid #e2e8f0' }}>
              <h3>Thanh toán bằng chuyển khoản ngân hàng</h3>
              <div className="vietqr-row">
                <div className="vietqr-image-wrapper"><img src={paymentInfo.vietQrUrl} alt="Mã VietQR thanh toán đơn hàng" className="vietqr-img" /></div>
                <div className="vietqr-info-list">
                  <div className="info-item"><span className="lbl">Ngân hàng:</span><span className="val">{paymentInfo.bankName}</span></div>
                  <div className="info-item"><span className="lbl">Số tài khoản:</span><span className="val">{paymentInfo.accountNumber}</span></div>
                  <div className="info-item"><span className="lbl">Chủ tài khoản:</span><span className="val">{paymentInfo.accountName}</span></div>
                  <div className="info-item"><span className="lbl">Số tiền cần chuyển:</span><span className="val text-danger font-bold">{formatPrice(paymentInfo.amount)}</span></div>
                  <div className="info-item"><span className="lbl">Nội dung chuyển khoản:</span><span className="val font-mono font-bold">{paymentInfo.transferContent}</span></div>
                  {createdOrder.paymentStatus !== 'PENDING_PAYMENT' && (
                    <button type="button" className="btn btn-primary mt-3" onClick={handlePaymentNotice}>Tôi đã chuyển khoản</button>
                  )}
                </div>
              </div>
            </div>
          )}
          {paymentMethod === 'VIETQR' && !paymentInfo && createdOrder.paymentStatus !== 'PAID' && (
            <div className="vietqr-details-box mt-4 no-print">
              <p>Chưa tải được thông tin chuyển khoản. Đơn hàng đã được lưu; bạn có thể mở lại mục “Đơn hàng của tôi” để thử thanh toán.</p>
            </div>
          )}

          {/* Các nút hành động */}
          <div className="success-actions mt-4">
            <button
              type="button"
              className="btn btn-outline-primary btn-action"
              onClick={() => window.print()}
            >
              <FaPrint /> In Vé / Tải PDF
            </button>
            <Link to="/my-orders" className="btn btn-primary btn-action">
              <FaClipboardList /> Xem Đơn Hàng Của Tôi
            </Link>
            <Link to="/tours" className="btn btn-ghost btn-action">
              <FaArrowLeft /> Khám Phá Thêm Tour
            </Link>
          </div>
        </div>
      </div>
    );
  }

  // ==============================================================
  // GIAO DIỆN CHÍNH: CHECKOUT BƯỚC 1 & 2
  // ==============================================================
  return (
    <div className="checkout-page py-4">
      <div className="container">

        {/* Thanh Stepper 3 Bước Thông Minh */}
        <div className="checkout-stepper-wrap mb-4">
          <div className={`stepper-node ${step >= 1 ? 'active' : ''} ${step > 1 ? 'completed' : ''}`}>
            <div className="stepper-circle">{step > 1 ? <FaCheck /> : '1'}</div>
            <div className="stepper-label">
              <span className="step-num">BƯỚC 1</span>
              <span className="step-name">Thông tin người đặt</span>
            </div>
          </div>
          <div className={`stepper-line ${step >= 2 ? 'active' : ''}`}></div>
          <div className={`stepper-node ${step >= 2 ? 'active' : ''} ${step > 2 ? 'completed' : ''}`}>
            <div className="stepper-circle">{step > 2 ? <FaCheck /> : '2'}</div>
            <div className="stepper-label">
              <span className="step-num">BƯỚC 2</span>
              <span className="step-name">Phương thức thanh toán</span>
            </div>
          </div>
          <div className={`stepper-line ${step === 3 ? 'active' : ''}`}></div>
          <div className={`stepper-node ${step === 3 ? 'active' : ''}`}>
            <div className="stepper-circle">3</div>
            <div className="stepper-label">
              <span className="step-num">BƯỚC 3</span>
              <span className="step-name">Vé điện tử E-Ticket</span>
            </div>
          </div>
        </div>

        {/* Banner Đếm Ngược Giữ Chỗ 15 Phút */}
        <div className="booking-countdown-bar mb-4">
          <div className="countdown-content">
            <FaClock className="timer-icon" />
            <div className="timer-text">
              <strong>Chỗ ngồi đang được giữ tạm thời:</strong> Hệ thống giữ giá và chỗ cho bạn trong vòng{' '}
              <span className="timer-badge">{formatTimer(timeLeft)}</span> phút.
            </div>
          </div>
          <div className="countdown-progress-bar">
            <div className="countdown-progress-fill" style={{ width: `${(timeLeft / 900) * 100}%` }}></div>
          </div>
        </div>

        <div className="checkout-layout">
          {/* ========================================================= */}
          {/* CỘT TRÁI: FORM BƯỚC 1 HOẶC BƯỚC 2 */}
          {/* ========================================================= */}
          <div className="checkout-main-col">

            {/* ----------------- BƯỚC 1: THÔNG TIN LIÊN HỆ & HÀNH KHÁCH ----------------- */}
            {step === 1 && (
              <div className="checkout-step-card animate-fade-in">
                {/* Header Card */}
                <div className="card-header-styled">
                  <div className="header-title-box">
                    <span className="step-tag">BƯỚC 1 / 2</span>
                    <h2>Thông Tin Liên Hệ & Hành Khách</h2>
                    <p className="text-muted">Thông tin vé điện tử và hợp đồng lữ hành sẽ được gửi về thông tin này.</p>
                  </div>
                </div>

                {/* Khối Profile Thông Minh Của Tài Khoản */}
                {isAuthenticated && user && (
                  <div className="smart-profile-banner">
                    <div className="profile-badge-row">
                      <div className="user-avatar-circle">
                        {(user.fullName || user.username || 'U').charAt(0).toUpperCase()}
                      </div>
                      <div className="user-info-text">
                        <div className="user-name-title">
                          <strong>{user.fullName || user.username}</strong>
                          <span className="vip-tag">
                            {isCorporateAccount ? (<><FaBuilding style={{ marginRight: '6px' }} /> KHÁCH HÀNG DOANH NGHIỆP VIP</>) : (<><FaStar style={{ marginRight: '6px', color: '#f59e0b' }} /> THÀNH VIÊN ĐÃ XÁC THỰC</>)}
                          </span>
                        </div>
                        <span className="user-sub">{user.email} · {user.phone || '0901234567'}</span>
                      </div>
                    </div>

                    <div className="profile-toggle-row">
                      <label className="switch-toggle-label">
                        <input
                          type="checkbox"
                          checked={useMyProfile}
                          onChange={(e) => setUseMyProfile(e.target.checked)}
                        />
                        <span className="toggle-slider"></span>
                        <span className="toggle-text">
                          {useMyProfile
                            ? 'Sử dụng thông tin tài khoản của tôi (Tự động điền, không cần nhập lại)'
                            : 'Nhập thông tin người liên hệ khác'}
                        </span>
                      </label>
                    </div>
                  </div>
                )}

                {/* Form thông tin chi tiết */}
                <form onSubmit={handleProceedToPayment} className="checkout-form mt-4">
                  <div className="form-grid-2">
                    <div className="form-group">
                      <label className="form-label">
                        <FaUser className="input-icon" /> Họ và tên người liên hệ *
                      </label>
                      <input
                        type="text"
                        name="contactName"
                        className="form-input"
                        value={formData.contactName}
                        onChange={(e) => setFormData({ ...formData, contactName: e.target.value })}
                        placeholder="VD: Nguyễn Văn An"
                        required
                        disabled={isAuthenticated && useMyProfile}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">
                        <FaPhone className="input-icon" /> Số điện thoại nhận tin nhắn SMS/Zalo *
                      </label>
                      <input
                        type="tel"
                        name="contactPhone"
                        className="form-input"
                        value={formData.contactPhone}
                        onChange={(e) => setFormData({ ...formData, contactPhone: e.target.value })}
                        placeholder="VD: 0901234567"
                        required
                        disabled={isAuthenticated && useMyProfile}
                      />
                    </div>
                  </div>

                  <div className="form-grid-2 mt-3">
                    <div className="form-group">
                      <label className="form-label">
                        <FaEnvelope className="input-icon" /> Địa chỉ Email nhận vé điện tử *
                      </label>
                      <input
                        type="email"
                        name="contactEmail"
                        className="form-input"
                        value={formData.contactEmail}
                        onChange={(e) => setFormData({ ...formData, contactEmail: e.target.value })}
                        placeholder="VD: email@example.com"
                        required
                        disabled={isAuthenticated && useMyProfile}
                      />
                    </div>

                    <div className="form-group">
                      <label className="form-label">
                        <FaMapMarkerAlt className="input-icon" /> Địa chỉ cư trú (Ghi trên hợp đồng du lịch)
                      </label>
                      <input
                        type="text"
                        name="contactAddress"
                        className="form-input"
                        value={formData.contactAddress}
                        onChange={(e) => setFormData({ ...formData, contactAddress: e.target.value })}
                        placeholder="VD: Quận 1, TP. Hồ Chí Minh"
                        disabled={isAuthenticated && useMyProfile}
                      />
                    </div>
                  </div>

                  {/* Tùy chọn Xuất hóa đơn VAT Doanh nghiệp */}
                  <div className="b2b-invoice-section mt-4">
                    <label className="checkbox-custom-label">
                      <input
                        type="checkbox"
                        checked={isB2bInvoice}
                        onChange={(e) => setIsB2bInvoice(e.target.checked)}
                      />
                      <span className="checkbox-box"></span>
                      <span className="checkbox-text">
                        <FaFileInvoice className="mr-1 text-primary" /> Yêu cầu xuất hóa đơn đỏ VAT điện tử (Doanh nghiệp / Đoàn thể)
                      </span>
                    </label>

                    {isB2bInvoice && (
                      <div className="invoice-fields-box mt-3 animate-fade-in">
                        <div className="form-grid-2">
                          <div className="form-group">
                            <label className="form-label"><FaBuilding /> Tên công ty / Doanh nghiệp *</label>
                            <input
                              type="text"
                              className="form-input"
                              value={formData.companyName}
                              onChange={(e) => setFormData({ ...formData, companyName: e.target.value })}
                              placeholder="VD: Công ty Cổ phần Du Lịch Việt"
                              required={isB2bInvoice}
                            />
                          </div>
                          <div className="form-group">
                            <label className="form-label">Mã số thuế doanh nghiệp (MST) *</label>
                            <input
                              type="text"
                              className="form-input"
                              value={formData.taxId}
                              onChange={(e) => setFormData({ ...formData, taxId: e.target.value })}
                              placeholder="VD: 0312345678"
                              required={isB2bInvoice}
                            />
                          </div>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Banner Lưu ý Xuất nhập cảnh Quốc tế */}
                  {hasIntlTour && (
                    <div className="intl-checkout-notice mb-4">
                      <div className="intl-notice-title">
                        <FaGlobeAsia className="intl-globe-icon" />
                        <strong>Quy định bắt buộc đối với Hành trình Quốc tế:</strong>
                      </div>
                      <ul className="intl-notice-list">
                        <li>Họ và tên hành khách vui lòng nhập <strong>chữ in hoa không dấu chính xác theo Hộ chiếu</strong> (VD: NGUYEN VAN A).</li>
                        <li>Hộ chiếu phải còn <strong>hạn sử dụng trên 6 tháng</strong> tính từ ngày trở về Việt Nam.</li>
                        <li><strong>Bảo lãnh an tâm 100%:</strong> Du Lịch Việt hoàn lại trọn vẹn tiền cọc tour nếu quý khách không may bị từ chối Visa vì lý do khách quan từ Sứ quán.</li>
                      </ul>
                    </div>
                  )}

                  {/* Danh sách Hành khách (Passenger Roster) */}
                  <div className="passengers-roster-section mt-4">
                    <div className="roster-header">
                      <h3><FaUsers /> Danh sách hành khách tham gia ({totalTravelers} người)</h3>
                      <span className="roster-sub">
                        {hasIntlTour 
                          ? 'Phục vụ mua bảo hiểm lữ hành quốc tế toàn cầu Chubb 1 Tỷ VNĐ và đăng ký danh sách đoàn với Lãnh sự quán.'
                          : 'Phục vụ mua bảo hiểm lữ hành bắt buộc theo quy định Tổng cục Du Lịch.'}
                      </span>
                    </div>

                    {(isCorporateAccount || isB2bInvoice) && corpEmployees.length > 0 && (
                      <div style={{ marginTop: 12, padding: '10px 12px', background: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: 10 }}>
                        <div style={{ fontSize: '0.82rem', fontWeight: 700, color: '#0369a1', marginBottom: 8 }}>
                          Chọn nhanh nhân sự từ {corpCompany?.companyName || 'Doanh nghiệp'} (hoặc tự nhập bên dưới):
                        </div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                          {corpEmployees.map((emp) => {
                            const alreadyPicked = passengers.some((px) => (px.name || '').trim().toLowerCase() === (emp.name || '').trim().toLowerCase());
                            return (
                              <button
                                key={emp.id}
                                type="button"
                                disabled={alreadyPicked}
                                onClick={() => {
                                  const next = [...passengers];
                                  let targetIdx = next.findIndex((px) => !String(px.name || '').trim());
                                  if (targetIdx === -1) targetIdx = next.length - 1;
                                  if (targetIdx >= 0) {
                                    next[targetIdx] = {
                                      ...next[targetIdx],
                                      name: emp.name,
                                      fullName: emp.name,
                                      idNumber: emp.idNumber || next[targetIdx].idNumber || '',
                                    };
                                    setPassengers(next);
                                  }
                                }}
                                style={{
                                  padding: '5px 10px',
                                  borderRadius: 999,
                                  border: alreadyPicked ? '1px solid #86efac' : '1px solid #7dd3fc',
                                  background: alreadyPicked ? '#dcfce7' : '#ffffff',
                                  color: alreadyPicked ? '#15803d' : '#0369a1',
                                  fontSize: '0.78rem',
                                  fontWeight: 600,
                                  cursor: alreadyPicked ? 'default' : 'pointer',
                                }}
                              >
                                {alreadyPicked ? '✓ ' : '+ '}{emp.name} ({emp.department})
                              </button>
                            );
                          })}
                        </div>
                      </div>
                    )}

                    <div className="passenger-items-list mt-3">
                      {passengers.map((p, idx) => (
                        <div key={p.id} className="passenger-row-item">
                          <div className="passenger-index">Khách {idx + 1}</div>
                          <div className="passenger-name-field">
                            <input
                              type="text"
                              className="form-input form-input-sm"
                              value={p.name}
                              onChange={(e) => {
                                const newP = [...passengers];
                                newP[idx].name = e.target.value;
                                newP[idx].fullName = e.target.value;
                                setPassengers(newP);
                              }}
                              placeholder={`Họ và tên hành khách ${idx + 1}`}
                              required
                            />
                          </div>
                          <div className="passenger-gender-field">
                            <select
                              className="form-select form-input-sm"
                              value={p.gender}
                              onChange={(e) => {
                                const newP = [...passengers];
                                newP[idx].gender = e.target.value;
                                setPassengers(newP);
                              }}
                            >
                              <option value="Nam">Nam</option>
                              <option value="Nữ">Nữ</option>
                            </select>
                          </div>
                          <div className="passenger-age-field">
                            <select
                              className="form-select form-input-sm"
                              value={p.ageGroup}
                              onChange={(e) => {
                                const newP = [...passengers];
                                newP[idx].ageGroup = e.target.value;
                                setPassengers(newP);
                              }}
                            >
                              <option value="Người lớn (> 12 tuổi)">Người lớn (&gt; 12 tuổi)</option>
                              <option value="Trẻ em (5 - 11 tuổi)">Trẻ em (5 - 11 tuổi)</option>
                              <option value="Em bé (< 5 tuổi)">Em bé (&lt; 5 tuổi)</option>
                            </select>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Ghi chú đặc biệt */}
                  <div className="form-group mt-4">
                    <label className="form-label">Yêu cầu đặc biệt cho chuyến đi (nếu có)</label>
                    <textarea
                      className="form-input form-textarea"
                      rows="2"
                      value={formData.notes}
                      onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                      placeholder="VD: Yêu cầu ăn chay, ghế ngồi đầu xe, phòng giường đôi (Double Bed), điểm đón dọc đường..."
                    ></textarea>
                  </div>

                  {/* Nút Chuyển Tiếp Sang Thanh Toán */}
                  <div className="form-action-footer mt-4">
                    <button
                      type="submit"
                      className="btn btn-primary btn-proceed btn-lg w-100"
                    >
                      Tiếp Tục Đến Phương Thức Thanh Toán <FaArrowRight />
                    </button>
                    <span className="ssl-lock-notice">
                      <FaLock /> Thông tin được bảo mật chuẩn mã hóa SSL 256-bit
                    </span>
                  </div>
                </form>
              </div>
            )}

            {/* ----------------- BƯỚC 2: PHƯƠNG THỨC THANH TOÁN ----------------- */}
            {step === 2 && (
              <div className="checkout-step-card animate-fade-in">
                <div className="card-header-styled">
                  <div className="header-title-box">
                    <span className="step-tag">BƯỚC 2 / 2</span>
                    <h2>Chọn Phương Thức Thanh Toán</h2>
                    <p className="text-muted">Chọn phương thức thanh toán an toàn và tiện lợi nhất cho bạn.</p>
                  </div>
                  <button
                    type="button"
                    className="btn btn-outline-secondary btn-sm"
                    onClick={() => setStep(1)}
                  >
                    <FaArrowLeft /> Sửa thông tin
                  </button>
                </div>

                {/* BENTO 1: LỰA CHỌN HÌNH THỨC THANH TOÁN (FULL vs DEPOSIT 30%) */}
                <div className="payment-strategy-bento">
                  <div className="strategy-title-row">
                    <h4 className="strategy-title">
                      <FaShieldAlt style={{ color: '#16a34a' }} /> Gói Bảo Hiểm Du Lịch Hành Khách ({totalPassengersCount} khách)
                    </h4>
                    <span style={{ fontSize: '0.82rem', color: '#64748b' }}>Cấp mã chứng nhận bảo hiểm điện tử kèm E-Ticket</span>
                  </div>
                  <div className="strategy-grid" style={{ marginBottom: '18px' }}>
                    <div
                      className={`payment-plan-card ${insuranceTier === 'BASIC' ? 'selected' : ''}`}
                      onClick={() => setInsuranceTier('BASIC')}
                      style={{ cursor: 'pointer' }}
                    >
                      <div className="plan-header">
                        <span className="plan-name">
                          <input type="radio" name="insuranceTier" checked={insuranceTier === 'BASIC'} onChange={() => setInsuranceTier('BASIC')} />
                          Bảo hiểm Cơ Bản (Mặc định)
                        </span>
                        <span className="badge-pill-soft" style={{ background: '#dcfce7', color: '#15803d' }}>Miễn phí 0đ</span>
                      </div>
                      <p style={{ margin: '6px 0 0', fontSize: '0.82rem', color: '#475569' }}>
                        {hasIntlTour ? 'Bảo hiểm Chubb Toàn cầu tối đa 1 Tỷ VNĐ/vụ.' : 'Bảo hiểm Bảo Việt Nội địa tối đa 100 Triệu VNĐ/vụ.'}
                      </p>
                    </div>
                    <div
                      className={`payment-plan-card ${insuranceTier === 'PLUS' ? 'selected' : ''}`}
                      onClick={() => setInsuranceTier('PLUS')}
                      style={{ cursor: 'pointer' }}
                    >
                      <div className="plan-header">
                        <span className="plan-name">
                          <input type="radio" name="insuranceTier" checked={insuranceTier === 'PLUS'} onChange={() => setInsuranceTier('PLUS')} />
                          Bảo hiểm Toàn Diện Plus
                        </span>
                        <span className="badge-pill-soft" style={{ background: '#dbeafe', color: '#1d4ed8' }}>+{formatPrice(150000)}/khách</span>
                      </div>
                      <p style={{ margin: '6px 0 0', fontSize: '0.82rem', color: '#475569' }}>
                        Gấp đôi hạn mức ({hasIntlTour ? '2 Tỷ' : '200 Triệu'}), bồi thường trễ chuyến & hủy bất khả kháng. Tổng: <b>{formatPrice(totalPassengersCount * 150000)}</b>
                      </p>
                    </div>
                  </div>
                </div>

                <div className="payment-strategy-bento">
                  <div className="strategy-title-row">
                    <h4 className="strategy-title">
                      <FaCreditCard style={{ color: '#0ea5e9' }} /> Lựa chọn hình thức thanh toán
                    </h4>
                    <span style={{ fontSize: '0.82rem', color: '#64748b' }}>Linh hoạt tài chính cho chuyến đi</span>
                  </div>

                  <div className="strategy-grid">
                    {/* Option 1: Thanh toán 100% */}
                    <div 
                      className={`payment-plan-card ${paymentPlan === 'FULL' ? 'selected' : ''}`}
                      onClick={() => setPaymentPlan('FULL')}
                    >
                      <div className="plan-header">
                        <span className="plan-name">
                          <input 
                            type="radio" 
                            name="paymentPlan" 
                            checked={paymentPlan === 'FULL'} 
                            onChange={() => setPaymentPlan('FULL')} 
                          />
                          Thanh toán 100%
                        </span>
                        <span className="plan-badge full">TẶNG +100 ĐIỂM</span>
                      </div>
                      <div className="plan-price-row">{formatPrice(finalTotalAmount)}</div>
                      <p className="plan-desc">Thanh toán toàn bộ giá trị đơn; đơn được xác nhận sau khi hệ thống đối soát giao dịch.</p>
                    </div>

                    {/* Option 2: Đặt cọc */}
                    <div 
                      className={`payment-plan-card ${paymentPlan === 'DEPOSIT' ? 'selected' : ''}`}
                      onClick={() => setPaymentPlan('DEPOSIT')}
                    >
                      <div className="plan-header">
                        <span className="plan-name">
                          <input 
                            type="radio" 
                            name="paymentPlan" 
                            checked={paymentPlan === 'DEPOSIT'} 
                            onChange={() => setPaymentPlan('DEPOSIT')} 
                          />
                          Đặt cọc giữ chỗ {depositPercent}%
                          <span 
                            className="deposit-tooltip-trigger" 
                            title={hasIntlTour
                              ? 'Tour Quốc Tế: Bắt buộc đặt cọc 50% để tiến hành nộp hồ sơ xin Visa và cam kết đặt chỗ vé máy bay quốc tế (thay vì 30% như tour nội địa).'
                              : 'Tour Nội Địa: Áp dụng mức cọc linh hoạt 30% để giữ chỗ. Với tour Quốc tế áp dụng cọc 50% do quy định giữ vé máy bay và xét duyệt Visa.'}
                            style={{
                              marginLeft: '6px',
                              display: 'inline-flex',
                              alignItems: 'center',
                              cursor: 'help',
                              color: '#0284c7'
                            }}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <FaInfoCircle size={14} />
                          </span>
                        </span>
                        <span className="plan-badge deposit">CHỈ TRẢ TRƯỚC {depositPercent}%</span>
                      </div>
                      <div className="plan-price-row">{formatPrice(depositAmount)}</div>
                      <p className="plan-desc">
                        {hasIntlTour
                          ? 'Thanh toán trước 50% để khóa vé máy bay quốc tế và nộp hồ sơ xin Visa. Số tiền 50% còn lại thanh toán trước ngày khởi hành 15 ngày.'
                          : 'Chỉ cần thanh toán trước 30% để chốt chỗ giữ vé. Số tiền 70% còn lại thanh toán trước ngày khởi hành 7 ngày.'}
                      </p>
                      <div 
                        className="deposit-reason-info"
                        style={{
                          marginTop: '8px',
                          padding: '8px 10px',
                          backgroundColor: '#f0f9ff',
                          borderRadius: '6px',
                          border: '1px solid #bae6fd',
                          fontSize: '0.8rem',
                          color: '#0369a1',
                          display: 'flex',
                          alignItems: 'flex-start',
                          gap: '6px'
                        }}
                      >
                        <FaInfoCircle style={{ color: '#0284c7', flexShrink: 0, marginTop: '2px' }} />
                        <span>
                          <strong>{hasIntlTour ? 'Chính sách cọc Quốc Tế 50%:' : 'Chính sách cọc Nội Địa 30%:'}</strong>{' '}
                          {hasIntlTour 
                            ? 'Bắt buộc cọc 50% để phục vụ quy trình xét duyệt hồ sơ Visa và cam kết giữ chỗ vé máy bay quốc tế.'
                            : 'Mức cọc 30% giữ chỗ linh hoạt. Tour Quốc Tế yêu cầu cọc 50% do thủ tục hồ sơ Visa và vé máy bay.'}
                        </span>
                      </div>
                      <div className="plan-installment-detail">
                        <span>Đợt 2 ({100 - depositPercent}%): <strong>{formatPrice(remainingAmount)}</strong></span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* BENTO 2: ĐẶC QUYỀN HỘI VIÊN & ĐỔI ĐIỂM THƯỞNG */}
                <div className="loyalty-perks-bento">
                  <div className="loyalty-header-row">
                    <h4 className="loyalty-title">
                      {tierInfo.key === 'VIP_PLATINUM' ? <FaCrown style={{ color: '#6366f1' }} /> : 
                       tierInfo.key === 'DIAMOND' ? <FaGem style={{ color: '#0ea5e9' }} /> : 
                       <FaMedal style={{ color: '#f59e0b' }} />}
                      Đặc quyền Hội Viên {tierInfo.shortName}
                    </h4>
                    <span style={{ fontSize: '0.85rem', fontWeight: 700, color: '#15803d' }}>
                      {tierInfo.discountPercent > 0 ? `Giảm ${tierInfo.discountPercent}% giá tour` : 'Tích 1% điểm thưởng'}
                    </span>
                  </div>

                  {userLoyaltyPoints > 0 && maxPointsUsable > 0 && (
                    <div className="points-redeem-box">
                      <div className="points-label-col">
                        <input 
                          type="checkbox" 
                          id="usePointsCheck" 
                          checked={useLoyaltyPoints} 
                          onChange={(e) => setUseLoyaltyPoints(e.target.checked)} 
                        />
                        <label htmlFor="usePointsCheck" style={{ margin: 0, cursor: 'pointer' }}>
                          <span className="points-label-text">
                            Dùng <strong>{maxPointsUsable.toLocaleString('vi-VN')} điểm</strong> tích lũy để giảm thêm
                          </span>
                          <span className="points-sub-text"> (Quy đổi: {formatPrice(maxPointsUsable * 1000)})</span>
                        </label>
                      </div>
                      <span style={{ fontWeight: 800, color: '#16a34a', fontSize: '0.95rem' }}>
                        -{formatPrice(maxPointsUsable * 1000)}
                      </span>
                    </div>
                  )}
                </div>

                {/* Danh sách các phương thức thanh toán */}
                <div className="payment-options-grid mt-4">

                  {/* 1. VietQR Chuyển Khoản Tức Thì */}
                  <div
                    className={`payment-option-card ${paymentMethod === 'VIETQR' ? 'selected' : ''}`}
                    onClick={() => setPaymentMethod('VIETQR')}
                  >
                    <div className="option-radio-col">
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === 'VIETQR'}
                        onChange={() => setPaymentMethod('VIETQR')}
                      />
                    </div>
                    <div className="option-info-col">
                      <div className="option-title-row">
                        <span className="option-name">Chuyển khoản Ngân hàng (Quét mã VietQR 24/7)</span>
                        <span className="badge-recommend">CHUYỂN KHOẢN</span>
                      </div>
                      <p className="option-desc">Mã QR điền sẵn số tiền và nội dung. Thanh toán được xác nhận sau khi đối soát.</p>
                    </div>
                    <div className="option-logo-col">
                      <FaQrcode className="payment-icon text-primary" />
                    </div>
                  </div>

                  {/* Chi tiết hiển thị khi chọn VietQR */}
                  {paymentMethod === 'VIETQR' && (
                    <div className="vietqr-details-box animate-fade-in">
                      <p>Hệ thống sẽ tạo mã VietQR với đúng số tiền và nội dung đơn hàng sau khi đơn được lưu.</p>
                    </div>
                  )}

                  {/* 2. Cổng Thanh Toán VNPAY */}
                  <div
                    className={`payment-option-card ${paymentMethod === 'VNPAY' ? 'selected' : ''}`}
                    onClick={() => setPaymentMethod('VNPAY')}
                  >
                    <div className="option-radio-col">
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === 'VNPAY'}
                        onChange={() => setPaymentMethod('VNPAY')}
                      />
                    </div>
                    <div className="option-info-col">
                      <div className="option-title-row">
                        <span className="option-name">Cổng Thanh Toán Quốc Gia VNPAY-QR</span>
                        <span className="badge-pill-soft">40+ Ngân Hàng</span>
                      </div>
                      <p className="option-desc">Thanh toán qua VNPAY, Agribank, Vietcombank, BIDV, Techcombank, VPBank...</p>
                    </div>
                    <div className="option-logo-col">
                      <span className="brand-pill-vnpay">VNPAY</span>
                    </div>
                  </div>

                  {/* Chi tiết hiển thị khi chọn VNPAY */}
                  {paymentMethod === 'VNPAY' && (
                    <div className="vietqr-details-box animate-fade-in" style={{ borderLeft: '4px solid #005baa' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '16px', marginBottom: '12px' }}>
                        <div style={{ background: '#005baa', color: '#fff', padding: '6px 12px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px' }}>
                          VNPAY Gateway
                        </div>
                        <span style={{ fontSize: '14px', color: '#1e293b', fontWeight: '600' }}>
                          Chuyển hướng cổng thanh toán chuẩn Quốc gia
                        </span>
                      </div>
                      <p style={{ fontSize: '13.5px', color: '#475569', lineHeight: '1.6', margin: '0 0 12px 0' }}>
                        Khi nhấn <b>"Xác Nhận & Hoàn Tất Đặt Tour"</b>, hệ thống sẽ bảo mật chuyển hướng quý khách sang cổng <b>VNPAY</b> để quét mã QR hoặc nhập thẻ ATM nội địa / Internet Banking từ hơn 40+ ngân hàng tại Việt Nam.
                      </p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', fontSize: '12px', color: '#64748b' }}>
                        <span style={{ background: '#f1f5f9', padding: '4px 10px', borderRadius: '4px' }}>Vietcombank</span>
                        <span style={{ background: '#f1f5f9', padding: '4px 10px', borderRadius: '4px' }}>BIDV</span>
                        <span style={{ background: '#f1f5f9', padding: '4px 10px', borderRadius: '4px' }}>VietinBank</span>
                        <span style={{ background: '#f1f5f9', padding: '4px 10px', borderRadius: '4px' }}>Agribank</span>
                        <span style={{ background: '#f1f5f9', padding: '4px 10px', borderRadius: '4px' }}>Techcombank</span>
                        <span style={{ background: '#f1f5f9', padding: '4px 10px', borderRadius: '4px' }}>MB Bank</span>
                      </div>
                    </div>
                  )}

                  {/* 3. Ví Điện Tử MoMo */}
                  <div
                    className={`payment-option-card ${paymentMethod === 'MOMO' ? 'selected' : ''}`}
                    style={{ opacity: 0.55, cursor: 'not-allowed' }}
                  >
                    <div className="option-radio-col">
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === 'MOMO'}
                        disabled
                      />
                    </div>
                    <div className="option-info-col">
                      <div className="option-title-row">
                        <span className="option-name">Ví điện tử MoMo (chưa tích hợp)</span>
                        <span className="badge-pill-soft">Chưa khả dụng</span>
                      </div>
                      <p className="option-desc">Phương thức này chưa nhận thanh toán trong hệ thống.</p>
                    </div>
                    <div className="option-logo-col">
                      <span className="brand-pill-momo">MoMo</span>
                    </div>
                  </div>

                  {/* Chi tiết hiển thị khi chọn MOMO */}
                  {paymentMethod === 'MOMO' && (
                    <div className="vietqr-details-box animate-fade-in" style={{ borderLeft: '4px solid #a50064' }}>
                      <div className="vietqr-row">
                        <div className="vietqr-image-wrapper">
                          <img
                            src={`https://api.vietqr.io/image/970422-0901234567899-compact2.jpg?amount=${amountToPayNow}&addInfo=MOMO%20DULICHVIET%20${(user?.username || 'GUEST').toUpperCase()}`}
                            alt="MoMo QR Code"
                            className="vietqr-img"
                            style={{ borderColor: '#a50064' }}
                          />
                          <small className="qr-hint" style={{ color: '#a50064' }}>Mở App MoMo quét mã thanh toán</small>
                        </div>
                        <div className="vietqr-info-list">
                          <div className="info-item">
                            <span className="lbl">Ví nhận tiền:</span>
                            <span className="val font-bold" style={{ color: '#a50064' }}>Ví Điện Tử MoMo Doanh Nghiệp</span>
                          </div>
                          <div className="info-item">
                            <span className="lbl">Số điện thoại nhận:</span>
                            <div className="val-with-copy">
                              <span className="val font-bold text-primary">0901 234 567</span>
                              <button
                                type="button"
                                className="btn-copy"
                                onClick={() => copyToClipboard('0901234567', 'momo_phone')}
                              >
                                {copiedKey === 'momo_phone' ? <FaCheck className="text-success" /> : <FaCopy />}
                              </button>
                            </div>
                          </div>
                          <div className="info-item">
                            <span className="lbl">Tên đơn vị thụ hưởng:</span>
                            <span className="val">CÔNG TY CP TRUYỀN THÔNG DU LỊCH VIỆT</span>
                          </div>
                          <div className="info-item">
                            <span className="lbl">Số tiền thanh toán:</span>
                            <span className="val text-danger font-bold text-lg">{formatPrice(finalTotalAmount)}</span>
                          </div>
                          <div className="info-item">
                            <span className="lbl">Lời nhắn MoMo:</span>
                            <span className="val font-mono font-bold">DULICHVIET {(user?.username || 'GUEST').toUpperCase()}</span>
                          </div>
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 4. Thẻ Quốc Tế Visa / MasterCard */}
                  <div
                    className={`payment-option-card ${paymentMethod === 'CREDIT_CARD' ? 'selected' : ''}`}
                    style={{ opacity: 0.55, cursor: 'not-allowed' }}
                  >
                    <div className="option-radio-col">
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === 'CREDIT_CARD'}
                        disabled
                      />
                    </div>
                    <div className="option-info-col">
                      <div className="option-title-row">
                        <span className="option-name">Thẻ quốc tế (chưa tích hợp)</span>
                        <span className="badge-pill-soft">Chưa khả dụng</span>
                      </div>
                      <p className="option-desc">Không nhập thông tin thẻ tại thời điểm này.</p>
                    </div>
                    <div className="option-logo-col">
                      <FaCreditCard className="payment-icon text-muted" />
                    </div>
                  </div>

                  {/* Form thẻ quốc tế */}
                  {paymentMethod === 'CREDIT_CARD' && (
                    <div className="credit-card-form-box animate-fade-in">
                      <div className="form-group mb-3">
                        <label className="form-label">Số thẻ (16 chữ số)</label>
                        <input
                          type="text"
                          className="form-input"
                          maxLength="19"
                          value={cardInfo.cardNumber}
                          onChange={(e) => {
                            const val = e.target.value.replace(/\D/g, '').replace(/(\d{4})/g, '$1 ').trim();
                            setCardInfo({ ...cardInfo, cardNumber: val });
                          }}
                          placeholder="4123 4567 8901 2345"
                        />
                      </div>
                      <div className="form-grid-3">
                        <div className="form-group">
                          <label className="form-label">Tên in trên thẻ</label>
                          <input
                            type="text"
                            className="form-input"
                            value={cardInfo.cardHolder}
                            onChange={(e) => setCardInfo({ ...cardInfo, cardHolder: e.target.value.toUpperCase() })}
                            placeholder="NGUYEN VAN AN"
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">Hạn thẻ (MM/YY)</label>
                          <input
                            type="text"
                            className="form-input"
                            maxLength="5"
                            value={cardInfo.expiry}
                            onChange={(e) => setCardInfo({ ...cardInfo, expiry: e.target.value })}
                            placeholder="12/28"
                          />
                        </div>
                        <div className="form-group">
                          <label className="form-label">CVV / CVC</label>
                          <input
                            type="password"
                            className="form-input"
                            maxLength="3"
                            value={cardInfo.cvv}
                            onChange={(e) => setCardInfo({ ...cardInfo, cvv: e.target.value })}
                            placeholder="•••"
                          />
                        </div>
                      </div>
                    </div>
                  )}

                  {/* 5. Thanh toán tại văn phòng */}
                  <div
                    className={`payment-option-card ${paymentMethod === 'OFFICE' ? 'selected' : ''}`}
                    onClick={() => setPaymentMethod('OFFICE')}
                    style={{ cursor: 'pointer' }}
                  >
                    <div className="option-radio-col">
                      <input
                        type="radio"
                        name="payment"
                        checked={paymentMethod === 'OFFICE'}
                        onChange={() => setPaymentMethod('OFFICE')}
                      />
                    </div>
                    <div className="option-info-col">
                      <div className="option-title-row">
                        <span className="option-name">Thanh toán trực tiếp tại văn phòng</span>
                        <span className="badge-pill-soft" style={{ background: '#dcfce7', color: '#15803d' }}>Giữ chỗ 24h</span>
                      </div>
                      <p className="option-desc">Đến trực tiếp Trụ sở TP.HCM hoặc Chi nhánh Hà Nội để thanh toán tiền mặt/quẹt thẻ và nhận hợp đồng.</p>
                    </div>
                    <div className="option-logo-col">
                      <FaMoneyBillWave className="payment-icon text-success" />
                    </div>
                  </div>

                  {/* Chi tiết hiển thị khi chọn OFFICE */}
                  {paymentMethod === 'OFFICE' && (
                    <div className="vietqr-details-box animate-fade-in" style={{ borderLeft: '4px solid #16a34a' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '14px', flexWrap: 'wrap' }}>
                        <div style={{ background: '#dcfce7', color: '#15803d', padding: '6px 12px', borderRadius: '6px', fontWeight: 'bold', fontSize: '13px' }}>
                          Thanh toán tại quầy giao dịch
                        </div>
                        <span style={{ fontSize: '14px', color: '#1e293b', fontWeight: '600' }}>
                          Thời hạn giữ chỗ đảm bảo: 24 giờ · MST: 0318236950
                        </span>
                      </div>
                      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(260px, 1fr))', gap: '14px', marginBottom: '16px' }}>
                        <div style={{ background: '#f8fafc', padding: '12px 16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                          <strong style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#0f172a', marginBottom: '4px' }}>
                            <FaMapMarkerAlt className="text-primary" /> Trụ sở chính TP. Hồ Chí Minh
                          </strong>
                          <p style={{ margin: 0, fontSize: '13px', color: '#475569', lineHeight: '1.5' }}>
                            239 Ba Tháng Hai, Phường 10, Quận 10, TP.HCM<br />
                            <b>Giờ làm việc:</b> 08:00 - 18:30 (Thứ 2 - Thứ 7)<br />
                            <b>Hotline quầy:</b> 1900 1234 (Nhánh 1)
                          </p>
                        </div>
                        <div style={{ background: '#f8fafc', padding: '12px 16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                          <strong style={{ display: 'flex', alignItems: 'center', gap: '6px', color: '#0f172a', marginBottom: '4px' }}>
                            <FaMapMarkerAlt className="text-primary" /> Chi nhánh Thủ Đô Hà Nội
                          </strong>
                          <p style={{ margin: 0, fontSize: '13px', color: '#475569', lineHeight: '1.5' }}>
                            Tòa nhà FPT, Số 10 Phạm Văn Bạch, Cầu Giấy, Hà Nội<br />
                            <b>Giờ làm việc:</b> 08:30 - 17:30 (Thứ 2 - Thứ 6)<br />
                            <b>Hotline quầy:</b> 1900 1234 (Nhánh 2)
                          </p>
                        </div>
                      </div>
                      <GoogleMapEmbed
                        query="239 Ba Tháng Hai, Phường 10, Quận 10, TP. Hồ Chí Minh"
                        title="Bản đồ Trụ sở Giao dịch Du Lịch Việt (TP.HCM)"
                        subtitle="239 Ba Tháng Hai, Phường 10, Quận 10, TP. Hồ Chí Minh"
                        height={240}
                      />
                      <p style={{ margin: '14px 0 0 0', fontSize: '13px', color: '#64748b', fontStyle: 'italic' }}>
                        * Quý khách vui lòng cung cấp mã đơn hàng <b>(E-Ticket)</b> hoặc số điện thoại đăng ký cho nhân viên thu ngân để in hợp đồng và phiếu thu.
                      </p>
                    </div>
                  )}
                </div>

                {/* Điều khoản & Cam kết */}
                <div className="terms-agreement-box mt-4">
                  <div className="terms-bullet">
                    <FaShieldAlt className="text-primary mr-2" />
                    <span>
                      Bằng việc nhấn <b>"Xác Nhận & Hoàn Tất Đặt Tour"</b>, quý khách đồng ý với{' '}
                      <Link to="/help?tab=don-dat" target="_blank" className="text-primary underline">Điều khoản dịch vụ & Chính sách hoàn hủy</Link>{' '}
                      của Công ty Du Lịch Việt.
                    </span>
                  </div>
                </div>

                {/* Nút Hoàn tất đặt tour */}
                <div className="form-action-footer mt-4">
                  <button
                    type="button"
                    className="btn btn-primary btn-submit-order btn-lg w-100"
                    disabled={loading || hasExpiredTours || hasInactiveTours}
                    onClick={handlePlaceOrder}
                  >
                    {loading ? (
                      'Đang lưu đơn đặt tour...'
                    ) : (
                      paymentPlan === 'DEPOSIT' ? (
                        <>Xác Nhận Đặt Cọc {depositPercent}% ({formatPrice(amountToPayNow)})</>
                      ) : (
                        <>Xác Nhận Đặt Tour & Thanh Toán {formatPrice(amountToPayNow)}</>
                      )
                    )}
                  </button>
                  <div className="return-step-btn mt-2 text-center">
                    <button type="button" className="btn-link-simple" onClick={() => setStep(1)}>
                      <FaArrowLeft /> Quay lại kiểm tra thông tin người đặt
                    </button>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* ========================================================= */}
          {/* CỘT PHẢI: TÓM TẮT ĐƠN HÀNG & MÃ ƯU ĐÃI (STICKY SIDEBAR) */}
          {/* ========================================================= */}
          <div className="checkout-sidebar-col">
            <div className="checkout-summary-card">
              <div className="summary-card-header">
                <h3>Chi Tiết Chuyến Đi ({items.length} tour)</h3>
                <span className="travelers-badge"><FaUsers /> {totalTravelers} khách</span>
              </div>

              {/* Danh sách các tour trong giỏ */}
              <div className="summary-tours-list">
                {items.map((item) => (
                  <div key={item.tour.id || item.tour.tourId} className="summary-tour-item">
                    <div className="tour-mini-thumb">
                      <img src={item.tour.imageUrl || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=160'} alt={item.tour.name} />
                    </div>
                    <div className="tour-mini-info">
                      <h4 className="tour-mini-name">{item.tour.name || item.tour.tourName}</h4>
                      <div className="tour-mini-meta">
                        <span>Số vé: <b>{item.quantity + Math.max(0, Number(item.childCount || 0))} khách</b>{item.childCount > 0 ? ` (${item.quantity} NL, ${item.childCount} TE)` : ''}</span>
                        <span>Điểm đón: <b>{item.tour.departureLocation || 'TP.HCM'}</b></span>
                        {item.singleRoom && <span>Phòng đơn: <b>+650.000₫</b></span>}
                      </div>
                      <div className="tour-mini-price">
                        {formatPrice(calcCartItemSubtotal(item))}
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              {/* Ô Nhập Voucher / Khuyến Mãi */}
              <div className="voucher-section-box">
                <span className="voucher-title"><FaTag /> Mã Ưu Đãi Khuyến Mãi</span>
                {!appliedVoucher ? (
                  <form onSubmit={handleApplyVoucher} className="voucher-form mt-2">
                    <div className="voucher-input-wrap">
                      <input
                        type="text"
                        className="form-input form-input-sm"
                        placeholder="VD: TRAVELOKA2026, DULICHVIET"
                        value={voucherInput}
                        onChange={(e) => setVoucherInput(e.target.value)}
                      />
                      <button type="submit" className="btn btn-primary btn-sm btn-apply-voucher">
                        Áp dụng
                      </button>
                    </div>
                    {voucherError && <small className="text-danger mt-1 d-block">{voucherError}</small>}
                    <div className="voucher-suggestions mt-2">
                      <span className="suggest-hint">Gợi ý mã:</span>
                      <button type="button" className="voucher-pill" onClick={() => setVoucherInput('TRAVELOKA2026')}>TRAVELOKA2026 (-10%)</button>
                      <button type="button" className="voucher-pill" onClick={() => setVoucherInput('DULICHVIET')}>DULICHVIET (-200k)</button>
                      <button type="button" className="voucher-pill" onClick={() => setVoucherInput('SUMMER500')}>SUMMER500 (-500k)</button>
                    </div>
                  </form>
                ) : (
                  <div className="applied-voucher-banner mt-2">
                    <div className="voucher-applied-info">
                      <FaCheck className="text-success mr-2" />
                      <div>
                        <strong>{appliedVoucher.code}</strong>
                        <small className="d-block text-muted">{appliedVoucher.label}</small>
                      </div>
                    </div>
                    <button type="button" className="btn-remove-voucher" onClick={handleRemoveVoucher}>
                      Gỡ bỏ
                    </button>
                  </div>
                )}
              </div>

              {/* Bảng Kê Chi Tiết Giá (Price Breakdown) */}
              <div className="price-breakdown-table">
                <div className="breakdown-row">
                  <span>Giá vé gốc ({totalTravelers} khách):</span>
                  <span>{formatPrice(subTotal)}</span>
                </div>

                {b2bDiscountAmount > 0 && (
                  <div className="breakdown-row discount-row">
                    <span>
                      <FaPercent className="mr-1 text-success" /> Ưu đãi khách đoàn ({b2bDiscountPercent}%):
                    </span>
                    <span className="text-success font-bold">-{formatPrice(b2bDiscountAmount)}</span>
                  </div>
                )}

                {voucherDiscountAmount > 0 && (
                  <div className="breakdown-row discount-row">
                    <span>
                      <FaTag className="mr-1 text-success" /> Ưu đãi Voucher ({appliedVoucher?.code}):
                    </span>
                    <span className="text-success font-bold">-{formatPrice(voucherDiscountAmount)}</span>
                  </div>
                )}

                <div className="breakdown-row">
                  <span>Phí dịch vụ & Bảo hiểm du lịch:</span>
                  <span className={insuranceFee > 0 ? 'font-bold text-dark' : 'text-success font-bold'}>
                    {insuranceFee > 0 ? `+${formatPrice(insuranceFee)}` : 'MIỄN PHÍ'}
                  </span>
                </div>

                <div className="breakdown-divider"></div>

                <div className="breakdown-total-row">
                  {memberDiscountAmount > 0 && (
                    <div className="breakdown-subrow discount-subrow">
                      <span>Đặc quyền {tierInfo.shortName} (-{tierInfo.discountPercent}%):</span>
                      <span>-{formatPrice(memberDiscountAmount)}</span>
                    </div>
                  )}
                  {pointsDiscountAmount > 0 && (
                    <div className="breakdown-subrow discount-subrow">
                      <span>Đổi điểm tích lũy ({maxPointsUsable} điểm):</span>
                      <span>-{formatPrice(pointsDiscountAmount)}</span>
                    </div>
                  )}
                  <div className="breakdown-subrow plan-subrow">
                    <span>Hình thức:</span>
                    <strong style={{ color: paymentPlan === 'DEPOSIT' ? '#b45309' : '#0284c7' }}>
                      {paymentPlan === 'DEPOSIT' ? `Đặt cọc ${depositPercent}%` : 'Thanh toán 100%'}
                    </strong>
                  </div>
                  <div className="breakdown-total-main">
                    <div className="total-label-box">
                      <span className="total-title">TỔNG THANH TOÁN</span>
                      <small className="text-muted">Đã bao gồm toàn bộ thuế & phí</small>
                    </div>
                    <div className="total-amount-box text-right">
                      <div className="payment-stage-note">
                        {paymentPlan === 'DEPOSIT' ? `Số tiền thanh toán đợt 1 (${depositPercent}%):` : 'Tổng thanh toán:'}
                      </div>
                      <span className="final-price-text">{formatPrice(amountToPayNow)}</span>
                      {paymentPlan === 'DEPOSIT' && (
                        <div className="payment-remaining-note">
                          Còn lại đợt 2 ({100 - depositPercent}%): {formatPrice(remainingAmount)}
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              </div>

              {/* Chính Sách Hoàn Hủy Minh Bạch 2026 (Zero-Friction Conversion) */}
              <div className="cancellation-policy-card">
                <div className="cancellation-header">
                  <FaShieldAlt className="text-success" />
                  <strong>Chính Sách Hoàn Hủy Minh Bạch</strong>
                </div>
                <div className="cancellation-stepper">
                  <div className="policy-step step-free">
                    <div className="step-marker">100%</div>
                    <div className="step-info">
                      <div className="step-title">Hủy trước ≥ 7 ngày</div>
                      <div className="step-desc">Hoàn tiền 100% không mất phí</div>
                    </div>
                  </div>
                  <div className="policy-step step-partial">
                    <div className="step-marker">70%</div>
                    <div className="step-info">
                      <div className="step-title">Hủy từ 3 – 6 ngày</div>
                      <div className="step-desc">Phí hủy 30% · Hoàn lại 70%</div>
                    </div>
                  </div>
                  <div className="policy-step step-locked">
                    <div className="step-marker">30%</div>
                    <div className="step-info">
                      <div className="step-title">Dưới 3 ngày / 48 giờ</div>
                      <div className="step-desc">Phí hủy 70% · Hoàn lại 30%</div>
                    </div>
                  </div>
                </div>
              </div>

              {/* Trust & Guarantees */}
              <div className="trust-badges-list">
                <div className="trust-item">
                  <FaShieldAlt className="trust-ico" />
                  <span>Cam kết giá tốt nhất không phí ẩn</span>
                </div>
                <div className="trust-item">
                  <FaCheckCircle className="trust-ico" />
                  <span>Thông tin đơn hàng được gửi qua Email</span>
                </div>
                <div className="trust-item">
                  <FaPhone className="trust-ico" />
                  <span>Tổng đài CSKH hỗ trợ 24/7: <b>1900 1234</b></span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
