/**
 * Store quản lý & đồng bộ Banner Quảng Cáo Deal Tour trên Header (Navbar)
 * - Mặc định tự động lấy từ dữ liệu Tour thật (giảm giá / nổi bật) qua tourApi
 * - Admin có thể tùy chỉnh nhãn, nút CTA, bật/tắt hoặc tự chọn danh sách Tour hiển thị
 */

const STORAGE_KEY = 'dlv_promo_banner_config';
export const PROMO_BANNER_EVENT = 'dlv_promo_banner_updated';

export const DEFAULT_PROMO_BANNER_CONFIG = {
  enabled: true,
  tagText: '🔥 SIÊU SALE HÈ 2026',
  ctaText: 'Săn Deal Ngay →',
  ctaLink: '/tours',
  mode: 'AUTO', // 'AUTO' | 'CUSTOM'
  maxAutoItems: 6,
  selectedTourIds: [],
  customOverrides: {}
};

export const getPromoBannerConfig = () => {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return { ...DEFAULT_PROMO_BANNER_CONFIG };
    const parsed = JSON.parse(raw);
    return {
      ...DEFAULT_PROMO_BANNER_CONFIG,
      ...(parsed && typeof parsed === 'object' ? parsed : {}),
      selectedTourIds: Array.isArray(parsed?.selectedTourIds) ? parsed.selectedTourIds : [],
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
    maxAutoItems: Math.min(10, Math.max(2, Number(nextConfig?.maxAutoItems) || 6)),
    selectedTourIds: Array.isArray(nextConfig?.selectedTourIds) ? nextConfig.selectedTourIds : [],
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
  if (clean.length <= 34) return clean;
  return `${clean.slice(0, 32).trim()}…`;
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

  if (config?.mode === 'CUSTOM' && Array.isArray(config.selectedTourIds) && config.selectedTourIds.length > 0) {
    const selected = config.selectedTourIds
      .map((id) => activeTours.find((t) => String(t.id ?? t.tourId) === String(id)))
      .filter(Boolean);
    if (selected.length > 0) {
      return selected.map((tour) => {
        const id = tour.id ?? tour.tourId;
        return toTickerItem(tour, config.customOverrides?.[id] || {});
      });
    }
  }

  // Chế độ AUTO: ưu tiên các tour có mức giảm giá cao, sau đó đến tour có badge nổi bật & rating cao
  const sorted = [...activeTours].sort((a, b) => {
    const diffDiscount = getTourDiscountPercent(b) - getTourDiscountPercent(a);
    if (diffDiscount !== 0) return diffDiscount;
    const badgeScoreA = a.badge ? 1 : 0;
    const badgeScoreB = b.badge ? 1 : 0;
    if (badgeScoreB !== badgeScoreA) return badgeScoreB - badgeScoreA;
    return Number(b.rating || 0) - Number(a.rating || 0);
  });

  const limit = Math.min(10, Math.max(2, Number(config?.maxAutoItems) || 6));
  return sorted.slice(0, limit).map((tour) => toTickerItem(tour));
};
