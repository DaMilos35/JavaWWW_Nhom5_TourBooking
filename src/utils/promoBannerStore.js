/**
 * Store quản lý & đồng bộ Banner Quảng Cáo Deal Tour trên Header (Navbar)
 * - Hiển thị tối đa 3 tour nổi bật trên thanh Header cho gọn đẹp
 * - Hỗ trợ luồng Provider (bên bán tour) đăng ký gói quảng cáo & % ưu đãi
 * - Admin duyệt yêu cầu, thu doanh thu quảng cáo và tùy chỉnh 3 slot hiển thị
 */

const STORAGE_KEY = 'dlv_promo_banner_config';
const AD_REQUESTS_KEY = 'dlv_promo_ad_requests_v1';
export const PROMO_BANNER_EVENT = 'dlv_promo_banner_updated';
export const MAX_BANNER_SLOTS = 3;

export const AD_PACKAGES = [
  { id: '7D', label: 'Gói Tiêu chuẩn 7 ngày', days: 7, fee: 500000 },
  { id: '15D', label: 'Gói Nổi bật 15 ngày', days: 15, fee: 900000 },
  { id: '30D', label: 'Gói Độc quyền 30 ngày', days: 30, fee: 1500000 },
];

export const DEFAULT_PROMO_BANNER_CONFIG = {
  enabled: true,
  tagText: '🔥 SIÊU SALE HÈ 2026',
  ctaText: 'Săn Deal Ngay →',
  ctaLink: '/tours',
  mode: 'AUTO', // 'AUTO' | 'CUSTOM'
  maxAutoItems: MAX_BANNER_SLOTS,
  selectedTourIds: [],
  customOverrides: {}
};

const DEFAULT_AD_REQUESTS = [
  {
    id: 5001,
    tourId: 1,
    tourName: 'Phú Quốc 3N2Đ: Thị Trấn Hoàng Hôn – Cáp Treo Hòn Thơm – Cano 3 Đảo',
    providerUsername: 'vietravel',
    providerName: 'Vietravel',
    packageId: '15D',
    packageLabel: 'Gói Nổi bật 15 ngày',
    durationDays: 15,
    adFee: 900000,
    discountBadge: '-18%',
    badgeVariant: 'red',
    note: 'Đẩy mạnh tour biển đảo hè, cam kết giữ 30 chỗ khởi hành thứ 6 hàng tuần.',
    status: 'APPROVED',
    revenueRecorded: true,
    createdAt: '2026-12-01T08:30:00Z',
    approvedAt: '2026-12-01T09:10:00Z',
  },
  {
    id: 5002,
    tourId: 6,
    tourName: 'Du Thuyền Hạ Long 5★ Ambassador – Hang Sửng Sốt – Đảo Titop',
    providerUsername: 'saigontourist',
    providerName: 'SaigonTourist',
    packageId: '7D',
    packageLabel: 'Gói Tiêu chuẩn 7 ngày',
    durationDays: 7,
    adFee: 500000,
    discountBadge: '-20%',
    badgeVariant: 'red',
    note: 'Ưu đãi đặt sớm cho nhóm gia đình và đoàn doanh nghiệp.',
    status: 'PENDING',
    revenueRecorded: false,
    createdAt: '2026-12-03T10:15:00Z',
    approvedAt: null,
  },
];

export const getPromoBannerConfig = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROMO_BANNER_CONFIG };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PROMO_BANNER_CONFIG,
      ...(parsed && typeof parsed === 'object' ? parsed : {}),
      maxAutoItems: MAX_BANNER_SLOTS,
      selectedTourIds: Array.isArray(parsed?.selectedTourIds)
        ? parsed.selectedTourIds.slice(0, MAX_BANNER_SLOTS)
        : [],
      customOverrides: parsed?.customOverrides && typeof parsed.customOverrides === 'object'
        ? parsed.customOverrides
        : {}
    };
  } catch {
    return { ...DEFAULT_PROMO_BANNER_CONFIG };
  }
};

export const savePromoBannerConfig = (nextConfig) => {
  const normalized = {
    ...DEFAULT_PROMO_BANNER_CONFIG,
    ...nextConfig,
    maxAutoItems: MAX_BANNER_SLOTS,
    selectedTourIds: Array.isArray(nextConfig?.selectedTourIds)
      ? nextConfig.selectedTourIds.slice(0, MAX_BANNER_SLOTS)
      : [],
    customOverrides: nextConfig?.customOverrides || {}
  };
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(normalized));
    window.dispatchEvent(new CustomEvent(PROMO_BANNER_EVENT, { detail: normalized }));
  } catch {
    // ignore storage quota errors
  }
  return normalized;
};

export const resetPromoBannerConfig = () => {
  try {
    localStorage.removeItem(STORAGE_KEY);
    window.dispatchEvent(new CustomEvent(PROMO_BANNER_EVENT, { detail: { ...DEFAULT_PROMO_BANNER_CONFIG } }));
  } catch {
    // ignore
  }
  return { ...DEFAULT_PROMO_BANNER_CONFIG };
};

export const getPromoAdRequests = () => {
  try {
    const raw = localStorage.getItem(AD_REQUESTS_KEY);
    if (!raw) return [...DEFAULT_AD_REQUESTS];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? parsed : [...DEFAULT_AD_REQUESTS];
  } catch {
    return [...DEFAULT_AD_REQUESTS];
  }
};

const savePromoAdRequests = (list) => {
  try {
    localStorage.setItem(AD_REQUESTS_KEY, JSON.stringify(list));
    window.dispatchEvent(new CustomEvent(PROMO_BANNER_EVENT, { detail: { adRequests: list } }));
  } catch {
    // ignore
  }
  return list;
};

export const submitPromoAdRequest = (payload) => {
  const pkg = AD_PACKAGES.find((p) => p.id === payload.packageId) || AD_PACKAGES[0];
  const current = getPromoAdRequests();
  const created = {
    id: Date.now(),
    tourId: Number(payload.tourId),
    tourName: String(payload.tourName || `Tour #${payload.tourId}`),
    providerUsername: String(payload.providerUsername || 'provider'),
    providerName: String(payload.providerName || 'Đối tác lữ hành'),
    packageId: pkg.id,
    packageLabel: pkg.label,
    durationDays: pkg.days,
    adFee: pkg.fee,
    discountBadge: String(payload.discountBadge || '-15%').trim(),
    badgeVariant: payload.badgeVariant || 'red',
    note: String(payload.note || '').trim(),
    status: 'PENDING',
    revenueRecorded: false,
    createdAt: new Date().toISOString(),
    approvedAt: null,
  };
  return savePromoAdRequests([created, ...current]);
};

export const approvePromoAdRequest = (requestId, options = {}) => {
  const current = getPromoAdRequests();
  let approvedItem = null;
  const next = current.map((req) => {
    if (String(req.id) !== String(requestId)) return req;
    approvedItem = {
      ...req,
      discountBadge: options.customBadge !== undefined ? String(options.customBadge).trim() || req.discountBadge : req.discountBadge,
      badgeVariant: options.customVariant || req.badgeVariant || 'red',
      status: 'APPROVED',
      revenueRecorded: true,
      approvedAt: new Date().toISOString(),
    };
    return approvedItem;
  });
  savePromoAdRequests(next);

  // Tự động đưa vào 3 slot Banner nếu Admin chọn gắn ngay
  if (approvedItem && options.addToBanner !== false) {
    const cfg = getPromoBannerConfig();
    const tid = Number(approvedItem.tourId);
    const existingIds = (cfg.selectedTourIds || []).filter((id) => Number(id) !== tid);
    const nextIds = [tid, ...existingIds].slice(0, MAX_BANNER_SLOTS);
    savePromoBannerConfig({
      ...cfg,
      mode: 'CUSTOM',
      selectedTourIds: nextIds,
      customOverrides: {
        ...(cfg.customOverrides || {}),
        [tid]: {
          ...(cfg.customOverrides?.[tid] || {}),
          badge: approvedItem.discountBadge,
          badgeVariant: approvedItem.badgeVariant || 'red',
        },
      },
    });
  }
  return next;
};

export const rejectPromoAdRequest = (requestId) => {
  const next = getPromoAdRequests().map((req) =>
    String(req.id) === String(requestId)
      ? { ...req, status: 'REJECTED', revenueRecorded: false }
      : req
  );
  return savePromoAdRequests(next);
};

export const getPromoAdRevenueSummary = () => {
  const list = getPromoAdRequests();
  const approved = list.filter((r) => r.status === 'APPROVED');
  const pending = list.filter((r) => r.status === 'PENDING');
  return {
    totalRevenue: approved.reduce((sum, r) => sum + Number(r.adFee || 0), 0),
    approvedCount: approved.length,
    pendingCount: pending.length,
  };
};

export const getTourDiscountPercent = (tour) => {
  const price = Number(tour?.price || 0);
  const original = Number(tour?.originalPrice || 0);
  if (original > price && price > 0) {
    return Math.round(((original - price) / original) * 100);
  }
  return 0;
};

const shortenTourTitle = (name = '') => {
  const clean = String(name).replace(/^Tour\s+/i, '').trim();
  if (clean.length <= 28) return clean;
  return `${clean.slice(0, 26).trim()}…`;
};

const toTickerItem = (tour, override = {}) => {
  const id = tour.id ?? tour.tourId;
  const discount = getTourDiscountPercent(tour);
  const defaultBadge = discount > 0 ? `-${discount}%` : (tour.badge || 'Cọc 30%');
  const defaultVariant = discount > 0 ? 'red' : 'blue';

  return {
    id,
    title: override.label?.trim() || shortenTourTitle(tour.name || tour.tourName || `Tour #${id}`),
    fullTitle: tour.name || tour.tourName || `Tour #${id}`,
    price: Number(tour.price || 0),
    priceFormatted: `${Number(tour.price || 0).toLocaleString('vi-VN')}đ`,
    badgeText: override.badge?.trim() || defaultBadge,
    badgeVariant: override.badgeVariant || defaultVariant,
    to: `/tours/${id}`
  };
};

export const buildPromoTickerItems = (tours = [], config = DEFAULT_PROMO_BANNER_CONFIG) => {
  if (!Array.isArray(tours) || tours.length === 0) return [];

  const activeTours = tours.filter((t) => !t?.status || t.status === 'ACTIVE');
  if (activeTours.length === 0) return [];

  const approvedAds = getPromoAdRequests().filter((r) => r.status === 'APPROVED');
  const adMap = new Map(approvedAds.map((r) => [String(r.tourId), r]));

  if (config?.mode === 'CUSTOM' && Array.isArray(config.selectedTourIds) && config.selectedTourIds.length > 0) {
    const selected = config.selectedTourIds
      .slice(0, MAX_BANNER_SLOTS)
      .map((id) => activeTours.find((t) => String(t.id ?? t.tourId) === String(id)))
      .filter(Boolean);
    if (selected.length > 0) {
      return selected.map((tour) => {
        const id = tour.id ?? tour.tourId;
        const ad = adMap.get(String(id));
        const override = {
          ...(ad ? { badge: ad.discountBadge, badgeVariant: ad.badgeVariant } : {}),
          ...(config.customOverrides?.[id] || {}),
        };
        return toTickerItem(tour, override);
      });
    }
  }

  // Chế độ AUTO: ưu tiên tối đa 3 tour đã được Admin duyệt quảng cáo, sau đó bổ sung từ tour giảm giá sâu
  const sorted = [...activeTours].sort((a, b) => {
    const aHasAd = adMap.has(String(a.id ?? a.tourId)) ? 1 : 0;
    const bHasAd = adMap.has(String(b.id ?? b.tourId)) ? 1 : 0;
    if (bHasAd !== aHasAd) return bHasAd - aHasAd;
    const diffDiscount = getTourDiscountPercent(b) - getTourDiscountPercent(a);
    if (diffDiscount !== 0) return diffDiscount;
    return Number(b.rating || 0) - Number(a.rating || 0);
  });

  return sorted.slice(0, MAX_BANNER_SLOTS).map((tour) => {
    const id = tour.id ?? tour.tourId;
    const ad = adMap.get(String(id));
    return toTickerItem(tour, ad ? { badge: ad.discountBadge, badgeVariant: ad.badgeVariant } : {});
  });
};
