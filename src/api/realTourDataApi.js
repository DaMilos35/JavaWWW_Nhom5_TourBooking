/**
 * Client-Side Real Tour API Service (Traveloka / Saigontourist / Vietravel 2026)
 * Cung cấp dữ liệu tour thực tế phong phú, hỗ trợ chạy mượt mà ngay cả khi
 * hệ thống chuyển sang chế độ API độc lập (Standalone API Mode) hoặc khi MariaDB offline.
 */
import rawTours from '../../database/real_tours_dataset.json';

// Chuẩn hóa cấu trúc TourDto đồng nhất 100% với Spring Boot backend
export const REAL_TOURS = rawTours.map((t) => {
  const highlights = Array.isArray(t.highlights) ? t.highlights : JSON.parse(t.highlights || '[]');
  const itinerary = Array.isArray(t.itinerary) ? t.itinerary : JSON.parse(t.itinerary || '[]');
  const inclusions = Array.isArray(t.inclusions) ? t.inclusions : JSON.parse(t.inclusions || '[]');
  const exclusions = Array.isArray(t.exclusions) ? t.exclusions : JSON.parse(t.exclusions || '[]');

  // Đảm bảo lịch khởi hành luôn hợp lệ ở tương lai (Rolling Departure Invariant)
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  let tourStartDate = t.start_date;
  let tourEndDate = t.end_date;
  const dur = Number(t.duration) || 3;
  if (!tourStartDate || new Date(tourStartDate) <= now) {
    const nextStart = new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000);
    const nextEnd = new Date(nextStart.getTime() + dur * 24 * 60 * 60 * 1000);
    tourStartDate = nextStart.toISOString().slice(0, 10);
    tourEndDate = nextEnd.toISOString().slice(0, 10);
  }

  return {
    id: t.tour_id,
    tourId: t.tour_id,
    name: t.tour_name,
    tourName: t.tour_name,
    description: t.description,
    price: Number(t.price),
    originalPrice: Number(t.original_price),
    duration: t.duration,
    departureLocation: t.departure_location,
    imageUrl: t.image_url,
    image_url: t.image_url,
    availableSeats: t.available_seats,
    available_seats: t.available_seats,
    startDate: tourStartDate,
    endDate: tourEndDate,
    status: t.status,
    rating: Number(t.rating),
    vehicle: t.vehicle,
    hotelStar: t.hotel_star,
    hotel_star: t.hotel_star,
    badge: t.badge,
    highlights: JSON.stringify(highlights),
    itinerary: JSON.stringify(itinerary),
    inclusions: JSON.stringify(inclusions),
    exclusions: JSON.stringify(exclusions),
    categoryId: t.category_id,
    category: {
      id: t.category_id,
      name: getCategoryName(t.category_id)
    },
    categoryName: getCategoryName(t.category_id),
    providerId: t.provider_id,
    provider: {
      id: t.provider_id,
      name: getProviderName(t.provider_id),
      fullName: getProviderName(t.provider_id)
    },
    providerName: getProviderName(t.provider_id)
  };
});

function getCategoryName(cid) {
  const names = {
    1: 'Biển Đảo & Nghỉ Dưỡng',
    2: 'Miền Bắc & Tây Bắc Mùa Vàng',
    3: 'Di Sản & Văn Hóa Miền Trung',
    4: 'Cao Nguyên & Đà Lạt Ngàn Hoa',
    5: 'Sông Nước & Miệt Vườn Miền Tây',
    6: 'Du Thuyền Hạng Sang 5 Sao',
    7: 'Trekking & Thám Hiểm Thiên Nhiên',
    8: 'Tour Quốc Tế Chọn Lọc'
  };
  return names[cid] || 'Du Lịch Việt Nam';
}

function getProviderName(pid) {
  const names = {
    2: 'Công Ty Cổ Phần Du Lịch Vietravel',
    3: 'Tổng Công Ty Du Lịch Sài Gòn (Saigontourist)',
    4: 'Công Ty Cổ Phần Truyền Thông Du Lịch Việt',
    5: 'Công Ty Cổ Phần Dịch Vụ Du Lịch Bến Thành',
    6: 'Tổng Công Ty Du Lịch Hà Nội (Hanoitourist)',
    7: 'Công Ty Cổ Phần Du Lịch BestPrice',
    230: 'Công Ty Cổ Phần Dịch Vụ Du Lịch Bến Thành',
    231: 'Tổng Công Ty Du Lịch Hà Nội (Hanoitourist)',
    232: 'Công Ty Cổ Phần Du Lịch BestPrice'
  };
  return names[pid] || 'Du Lịch Việt';
}

export const REAL_CATEGORIES = [
  { id: 1, categoryId: 1, name: 'Biển Đảo & Nghỉ Dưỡng', categoryName: 'Biển Đảo & Nghỉ Dưỡng', description: 'Khám phá các thiên đường biển đảo hàng đầu Việt Nam: Phú Quốc, Nha Trang, Côn Đảo, Quy Nhơn.', imageUrl: 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800', status: 'ACTIVE' },
  { id: 2, categoryId: 2, name: 'Miền Bắc & Tây Bắc Mùa Vàng', categoryName: 'Miền Bắc & Tây Bắc Mùa Vàng', description: 'Chinh phục nóc nhà Đông Dương Fansipan, ruộng bậc thang Mù Cang Chải, thung lũng Mộc Châu hoa mận nở rộ.', imageUrl: 'https://images.unsplash.com/photo-1528127269322-539801943592?w=800', status: 'ACTIVE' },
  { id: 3, categoryId: 3, name: 'Di Sản & Văn Hóa Miền Trung', categoryName: 'Di Sản & Văn Hóa Miền Trung', description: 'Con đường di sản Cố đô Huế, Phố cổ Hội An đèn lồng lung linh, Cầu Vàng Bà Nà Hills và Động Thiên Đường kỳ vĩ.', imageUrl: 'https://images.unsplash.com/photo-1559592413-7cec4d0cae2b?w=800', status: 'ACTIVE' },
  { id: 4, categoryId: 4, name: 'Cao Nguyên & Đà Lạt Ngàn Hoa', categoryName: 'Cao Nguyên & Đà Lạt Ngàn Hoa', description: 'Không khí se lạnh lãng mạn xứ sương mù Đà Lạt, đồi chè Cầu Đất bát ngát, văn hóa cồng chiêng đại ngàn Tây Nguyên.', imageUrl: 'https://images.unsplash.com/photo-1506744038136-46273834b3fb?w=800', status: 'ACTIVE' },
  { id: 5, categoryId: 5, name: 'Sông Nước & Miệt Vườn Miền Tây', categoryName: 'Sông Nước & Miệt Vườn Miền Tây', description: 'Trải nghiệm Chợ nổi Cái Răng tấp nập, chèo xuồng ba lá rừng tràm Trà Sư, thưởng thức trái cây miệt vườn trĩu quả.', imageUrl: 'https://images.unsplash.com/photo-1528181304800-259b08848526?w=800', status: 'ACTIVE' },
  { id: 6, categoryId: 6, name: 'Du Thuyền Hạng Sang 5 Sao', categoryName: 'Du Thuyền Hạng Sang 5 Sao', description: 'Nghỉ dưỡng đẳng cấp thượng lưu trên Vịnh Hạ Long, Vịnh Lan Hạ và du ngoạn ngắm hoàng hôn sông Sài Gòn rực rỡ.', imageUrl: 'https://images.unsplash.com/photo-1544551763-46a013bb70d5?w=800', status: 'ACTIVE' },
  { id: 7, categoryId: 7, name: 'Trekking & Thám Hiểm Thiên Nhiên', categoryName: 'Trekking & Thám Hiểm Thiên Nhiên', description: 'Chinh phục Hang Én Quảng Bình, Thác K50 huyền thoại, đỉnh Lảo Thẩn, Tà Xùa săn mây cho tín đồ đam mê phiêu lưu.', imageUrl: 'https://images.unsplash.com/photo-1551632811-561732d1e306?w=800', status: 'ACTIVE' },
  { id: 8, categoryId: 8, name: 'Tour Quốc Tế Chọn Lọc', categoryName: 'Tour Quốc Tế Chọn Lọc', description: 'Hành trình khám phá xứ chùa Vàng Bangkok - Pattaya, Singapore - Malaysia, Tokyo ngắm hoa anh đào, Seoul Hàn Quốc.', imageUrl: 'https://images.unsplash.com/photo-1508804185872-d7badad00f7d?w=800', status: 'ACTIVE' }
];

export function removeVietnameseTones(str) {
  if (!str) return '';
  return str
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .trim();
}

function normalizeSearchKeyword(keyword) {
  if (!keyword) return '';
  let s = removeVietnameseTones(keyword);
  const typos = {
    'dalat': 'da lat',
    'phuquoc': 'phu quoc',
    'nhatrag': 'nha trang',
    'nhatrang': 'nha trang',
    'danang': 'da nang',
    'halong': 'ha long',
    'quynhon': 'quy nhon',
    'vungtau': 'vung tau',
    'condao': 'con dao',
    'mientay': 'mien tay',
    'hagiang': 'ha giang',
    'giare': 'gia re',
    'sanmay': 'san may',
    'nghimat': 'nghi mat',
    'ksan': 'khach san',
    'chauau': 'chau au',
    'triue': 'trieu',
    'chiphi': 'chi phi'
  };
  for (const [typo, fixed] of Object.entries(typos)) {
    if (s.includes(typo)) s = s.split(typo).join(fixed);
  }
  return s;
}

const CAT_STATUS_KEY = 'dlv_category_status_overrides_v1';

const getCategoryStatusOverrides = () => {
  try {
    const raw = localStorage.getItem(CAT_STATUS_KEY);
    return raw ? JSON.parse(raw) : {};
  } catch {
    return {};
  }
};

const saveCategoryStatusOverride = (id, status) => {
  try {
    const prev = getCategoryStatusOverrides();
    localStorage.setItem(CAT_STATUS_KEY, JSON.stringify({ ...prev, [String(id)]: status }));
  } catch {}
};

const getLiveCategories = () => {
  const overrides = getCategoryStatusOverrides();
  return REAL_CATEGORIES.map((c) => {
    const cid = String(c.id || c.categoryId);
    const st = overrides[cid] || c.status || 'ACTIVE';
    return { ...c, status: st };
  });
};

const isCategoryActive = (categoryId) => {
  const cats = getLiveCategories();
  const found = cats.find((c) => Number(c.id || c.categoryId) === Number(categoryId));
  return !found || String(found.status || 'ACTIVE').toUpperCase() === 'ACTIVE';
};

const getPublicActiveTours = () =>
  REAL_TOURS.filter(
    (t) => String(t.status || 'ACTIVE').toUpperCase() === 'ACTIVE' && isCategoryActive(t.categoryId)
  );

export const realTourApi = {
  getAll: async (params = {}) => {
    if (params?.includeInactive) {
      return { data: REAL_TOURS };
    }
    return { data: getPublicActiveTours() };
  },

  getById: async (id) => {
    const tour = REAL_TOURS.find((t) => t.id === Number(id));
    if (!tour) {
      throw new Error(`Tour #${id} không tìm thấy trong bộ dữ liệu thực tế.`);
    }
    const cat = getLiveCategories().find((c) => Number(c.id || c.categoryId) === Number(tour.categoryId));
    return {
      data: {
        ...tour,
        category: cat ? { id: cat.id, name: cat.name, status: cat.status } : tour.category,
      },
    };
  },

  getByCategory: async (categoryId) => {
    const filtered = getPublicActiveTours().filter((t) => t.categoryId === Number(categoryId));
    return { data: filtered };
  },

  search: async (keyword) => {
    const activePool = getPublicActiveTours();
    if (!keyword) return { data: activePool };
    const rawKw = keyword.toLowerCase().trim();
    const cleanKw = normalizeSearchKeyword(keyword);
    const kwTokens = cleanKw.split(/\s+/).filter(Boolean);

    // Geographic continent detection & isolation
    const isQueryAsiaPacific = cleanKw.includes('chau a thai binh duong') || cleanKw.includes('thai binh duong')
      || (cleanKw.includes('chau a') && !cleanKw.includes('chau au')) || cleanKw.includes('apac') || cleanKw.includes('dong nam a') || cleanKw.includes('asean');
    const isQueryAustralia = cleanKw.includes('chau uc') || cleanKw.includes('australia')
      || cleanKw.includes('sydney') || cleanKw.includes('melbourne');
    const isQueryAmericas = cleanKw.includes('chau my') || cleanKw.includes('hoa ky')
      || cleanKw.includes('los angeles') || cleanKw.includes('las vegas') || cleanKw.includes('san francisco');
    const isQueryEurope = cleanKw.includes('chau au') || cleanKw.includes('phap') || cleanKw.includes('thuy si') || cleanKw.includes('italy');

    const isAus = (t) => {
      const txt = removeVietnameseTones((t.name + ' ' + (t.description || '')).toLowerCase());
      return txt.includes('chau uc') || txt.includes('australia') || txt.includes('sydney') || txt.includes('melbourne');
    };
    const isUs = (t) => {
      const txt = removeVietnameseTones((t.name + ' ' + (t.description || '')).toLowerCase());
      return txt.includes('hoa ky') || txt.includes('chau my') || txt.includes('los angeles') || txt.includes('las vegas');
    };
    const isEu = (t) => {
      if (Number(t.categoryId || t.category?.id) <= 7) return false;
      const txt = removeVietnameseTones((t.name + ' ' + (t.description || '')).toLowerCase());
      return txt.includes('chau au') || txt.includes('schengen') || (txt.includes('phap') && txt.includes('thuy si')) || txt.includes('vatican') || txt.includes('colosseum');
    };
    const isAsia = (t) => {
      if (isAus(t) || isUs(t) || isEu(t)) return false;
      return true; // Domestic Vietnam and Asian outbound
    };

    if (isQueryAsiaPacific) {
      const asiaTours = activePool.filter(isAsia);
      return { data: asiaTours.slice(0, 8) };
    }
    if (isQueryAustralia && !isQueryAmericas) {
      return { data: activePool.filter(isAus) };
    }
    if (isQueryAmericas && !isQueryAsiaPacific) {
      return { data: activePool.filter(isUs) };
    }
    if (isQueryEurope) {
      return { data: activePool.filter(isEu) };
    }

    const filtered = activePool.filter((t) => {
      const rawText = (t.name + ' ' + (t.description || '') + ' ' + (t.departureLocation || '')).toLowerCase();
      const cleanText = removeVietnameseTones(rawText);

      // Exact substring match on raw or normalized
      if (rawText.includes(rawKw) || cleanText.includes(cleanKw)) return true;

      // Token overlap match (e.g. "tim tour nha trang 3 ngay")
      const matchesTokens = kwTokens.length > 0 && kwTokens.every(tok => cleanText.includes(tok));
      return matchesTokens;
    });

    return { data: filtered.length > 0 ? filtered : activePool.slice(0, 8) };
  },

  filter: async (filterParams = {}) => {
    let result = [...REAL_TOURS];
    // status + category status
    if (filterParams.status && filterParams.status !== 'ALL') {
      result = result.filter(t => (t.status || 'ACTIVE').toUpperCase() === filterParams.status.toUpperCase());
      if (filterParams.status.toUpperCase() === 'ACTIVE') {
        result = result.filter(t => isCategoryActive(t.categoryId));
      }
    } else if (filterParams.status !== 'ALL') {
      result = result.filter(t => (t.status || 'ACTIVE').toUpperCase() === 'ACTIVE' && isCategoryActive(t.categoryId));
    }
    // keyword
    if (filterParams.keyword) {
      const rawKw = filterParams.keyword.toLowerCase().trim();
      const cleanKw = normalizeSearchKeyword(filterParams.keyword);
      result = result.filter(t => {
        const text = (t.name + ' ' + (t.description || '') + ' ' + (t.departureLocation || '')).toLowerCase();
        return text.includes(rawKw) || removeVietnameseTones(text).includes(cleanKw);
      });
    }
    // categoryId
    if (filterParams.categoryId) {
      result = result.filter(t => Number(t.categoryId) === Number(filterParams.categoryId));
    }
    // providerId
    if (filterParams.providerId) {
      result = result.filter(t => Number(t.providerId) === Number(filterParams.providerId));
    }
    // departureLocation
    if (filterParams.departureLocation && filterParams.departureLocation !== 'ALL') {
      const dep = filterParams.departureLocation.toLowerCase().trim();
      result = result.filter(t => (t.departureLocation || '').toLowerCase().includes(dep));
    }
    // minPrice / maxPrice
    if (filterParams.minPrice != null) {
      result = result.filter(t => t.price >= Number(filterParams.minPrice));
    }
    if (filterParams.maxPrice != null) {
      result = result.filter(t => t.price <= Number(filterParams.maxPrice));
    }
    // minDuration / maxDuration
    if (filterParams.minDuration != null) {
      result = result.filter(t => t.duration >= Number(filterParams.minDuration));
    }
    if (filterParams.maxDuration != null) {
      result = result.filter(t => t.duration <= Number(filterParams.maxDuration));
    }
    // hotelStar
    if (filterParams.hotelStar != null) {
      result = result.filter(t => (t.hotelStar || 3) >= Number(filterParams.hotelStar));
    }
    // vehicle
    if (filterParams.vehicle) {
      const v = filterParams.vehicle.toLowerCase().trim();
      result = result.filter(t => (t.vehicle || '').toLowerCase().includes(v));
    }
    // sortBy
    if (filterParams.sortBy) {
      switch (filterParams.sortBy.toLowerCase()) {
        case 'price_asc':
          result.sort((a, b) => a.price - b.price);
          break;
        case 'price_desc':
          result.sort((a, b) => b.price - a.price);
          break;
        case 'rating_desc':
          result.sort((a, b) => (b.rating || 0) - (a.rating || 0));
          break;
        case 'duration_asc':
          result.sort((a, b) => a.duration - b.duration);
          break;
        case 'duration_desc':
          result.sort((a, b) => b.duration - a.duration);
          break;
        case 'newest':
          result.sort((a, b) => b.id - a.id);
          break;
        case 'bestseller':
        default:
          result.sort((a, b) => (b.rating || 0) - (a.rating || 0) || a.price - b.price);
          break;
      }
    }
    return { data: result };
  },

  getRecommendations: async (_sessionId, limit = 4) => {
    // Trả về ngẫu nhiên các tour nổi bật
    const shuffled = [...REAL_TOURS].sort(() => 0.5 - Math.random());
    return { data: shuffled.slice(0, limit) };
  },

  getRecentlyViewed: async (_sessionId, limit = 6) => {
    return { data: REAL_TOURS.slice(0, limit) };
  },

  recordActivity: async () => {
    return { data: { success: true } };
  }
};

export const realCategoryApi = {
  getAll: async () => {
    return { data: getLiveCategories() };
  },
  getById: async (id) => {
    const cat = getLiveCategories().find((c) => Number(c.id || c.categoryId) === Number(id));
    return { data: cat || getLiveCategories()[0] };
  },
  create: async (data) => {
    const newId = REAL_CATEGORIES.length > 0 ? Math.max(...REAL_CATEGORIES.map(c => Number(c.id || c.categoryId))) + 1 : 1;
    const newCat = {
      id: newId,
      categoryId: newId,
      name: data.name,
      categoryName: data.name,
      description: data.description || '',
      imageUrl: data.imageUrl || 'https://images.unsplash.com/photo-1507525428034-b723cf961d3e?w=800',
      status: data.status || 'ACTIVE'
    };
    REAL_CATEGORIES.push(newCat);
    return { data: newCat };
  },
  update: async (id, data) => {
    const found = REAL_CATEGORIES.find((c) => Number(c.id || c.categoryId) === Number(id));
    if (found) {
      if (data.name) {
        found.name = data.name;
        found.categoryName = data.name;
      }
      if (data.description !== undefined) found.description = data.description;
      if (data.imageUrl !== undefined) found.imageUrl = data.imageUrl;
      if (data.status !== undefined) {
        found.status = data.status;
        saveCategoryStatusOverride(id, data.status);
      }
      return { data: found };
    }
    throw new Error('Không tìm thấy danh mục');
  },
  toggleStatus: async (id) => {
    const found = REAL_CATEGORIES.find((c) => Number(c.id || c.categoryId) === Number(id));
    if (found) {
      const overrides = getCategoryStatusOverrides();
      const cur = overrides[String(id)] || found.status || 'ACTIVE';
      found.status = cur === 'ACTIVE' ? 'INACTIVE' : 'ACTIVE';
      saveCategoryStatusOverride(id, found.status);
      return { data: found };
    }
    throw new Error('Không tìm thấy danh mục');
  },
  delete: async (id) => {
    const found = REAL_CATEGORIES.find((c) => Number(c.id || c.categoryId) === Number(id));
    if (found) {
      found.status = 'INACTIVE';
      saveCategoryStatusOverride(id, 'INACTIVE');
      return { data: { success: true, message: 'Đã chuyển danh mục sang tạm ẩn' } };
    }
    throw new Error('Không tìm thấy danh mục');
  }
};
