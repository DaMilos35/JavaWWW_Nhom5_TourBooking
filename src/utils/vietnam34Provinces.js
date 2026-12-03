/**
 * Danh sách 34 Tỉnh / Thành phố Việt Nam (Cơ cấu 34 tỉnh thành) kèm tọa độ chuẩn [lat, lng]
 * và từ khóa tra cứu tour thực tế trên hệ thống Du Lịch Việt.
 */
export const VIETNAM_34_PROVINCES = [
  { id: 'hanoi', name: 'TP. Hà Nội', keyword: 'Hà Nội', region: 'Miền Bắc', lat: 21.0285, lng: 105.8542, badge: 'Thủ đô · Văn hiến' },
  { id: 'haiphong', name: 'TP. Hải Phòng', keyword: 'Cát Bà', region: 'Miền Bắc', lat: 20.8449, lng: 106.6881, badge: 'Cát Bà · Vịnh Lan Hạ' },
  { id: 'quangninh', name: 'Quảng Ninh', keyword: 'Hạ Long', region: 'Miền Bắc', lat: 20.9599, lng: 107.0425, badge: 'Vịnh Hạ Long · Du thuyền 5★' },
  { id: 'laocai', name: 'Lào Cai', keyword: 'Sa Pa', region: 'Miền Bắc', lat: 22.3364, lng: 103.8438, badge: 'Sa Pa · Fansipan' },
  { id: 'caobang', name: 'Cao Bằng', keyword: 'Cao Bằng', region: 'Miền Bắc', lat: 22.6663, lng: 106.2570, badge: 'Thác Bản Giốc' },
  { id: 'langson', name: 'Lạng Sơn', keyword: 'Lạng Sơn', region: 'Miền Bắc', lat: 21.8537, lng: 106.7615, badge: 'Mẫu Sơn · Biên giới' },
  { id: 'laichau', name: 'Lai Châu', keyword: 'Lai Châu', region: 'Miền Bắc', lat: 22.3862, lng: 103.4703, badge: 'Đèo Ô Quy Hồ' },
  { id: 'dienbien', name: 'Điện Biên', keyword: 'Điện Biên', region: 'Miền Bắc', lat: 21.3860, lng: 103.0230, badge: 'Di tích Điện Biên Phủ' },
  { id: 'sonla', name: 'Sơn La', keyword: 'Mộc Châu', region: 'Miền Bắc', lat: 20.8273, lng: 104.6776, badge: 'Mộc Châu · Tà Xùa' },
  { id: 'tuyenquang', name: 'Tuyên Quang', region: 'Miền Bắc', keyword: 'Hà Giang', lat: 22.8233, lng: 104.9836, badge: 'Hà Giang · Mã Pí Lèng' },
  { id: 'thainguyen', name: 'Thái Nguyên', keyword: 'Thái Nguyên', region: 'Miền Bắc', lat: 21.5672, lng: 105.8252, badge: 'Hồ Núi Cốc · Đồi chè' },
  { id: 'phutho', name: 'Phú Thọ', keyword: 'Phú Thọ', region: 'Miền Bắc', lat: 21.3227, lng: 105.4020, badge: 'Đền Hùng · Tam Đảo' },
  { id: 'bacninh', name: 'Bắc Ninh', keyword: 'Bắc Ninh', region: 'Miền Bắc', lat: 21.1861, lng: 106.0763, badge: 'Quan họ · Làng gốm' },
  { id: 'hungyen', name: 'Hưng Yên', keyword: 'Hưng Yên', region: 'Miền Bắc', lat: 20.6464, lng: 106.0511, badge: 'Phố Hiến · Biển Cồn Vành' },
  { id: 'ninhbinh', name: 'Ninh Bình', keyword: 'Ninh Bình', region: 'Miền Bắc', lat: 20.2506, lng: 105.9745, badge: 'Tràng An · Bái Đính' },
  { id: 'thanhhoa', name: 'Thanh Hóa', keyword: 'Pù Luông', region: 'Miền Trung', lat: 19.8067, lng: 105.7852, badge: 'Sầm Sơn · Pù Luông' },
  { id: 'nghean', name: 'Nghệ An', keyword: 'Nghệ An', region: 'Miền Trung', lat: 18.6796, lng: 105.6813, badge: 'Cửa Lò · Làng Sen' },
  { id: 'hatinh', name: 'Hà Tĩnh', keyword: 'Hà Tĩnh', region: 'Miền Trung', lat: 18.3559, lng: 105.8877, badge: 'Thiên Cầm · Ngã ba Đồng Lộc' },
  { id: 'quangtri', name: 'Quảng Trị', keyword: 'Quảng Bình', region: 'Miền Trung', lat: 17.4676, lng: 106.6223, badge: 'Phong Nha · Hang Én' },
  { id: 'hue', name: 'TP. Huế', keyword: 'Huế', region: 'Miền Trung', lat: 16.4637, lng: 107.5909, badge: 'Đại Nội · Cố đô Di sản' },
  { id: 'danang', name: 'TP. Đà Nẵng', keyword: 'Đà Nẵng', region: 'Miền Trung', lat: 16.0544, lng: 108.2022, badge: 'Bà Nà · Hội An · Mỹ Khê' },
  { id: 'quangngai', name: 'Quảng Ngãi', keyword: 'Lý Sơn', region: 'Miền Trung', lat: 15.1214, lng: 108.8044, badge: 'Đảo Lý Sơn · Măng Đen' },
  { id: 'gialai', name: 'Gia Lai', keyword: 'Quy Nhơn', region: 'Tây Nguyên & Nam Trung Bộ', lat: 13.7829, lng: 109.2197, badge: 'Quy Nhơn · Kỳ Co · Biển Hồ' },
  { id: 'khanhhoa', name: 'Khánh Hòa', keyword: 'Nha Trang', region: 'Tây Nguyên & Nam Trung Bộ', lat: 12.2388, lng: 109.1967, badge: 'Nha Trang · Vĩnh Hy' },
  { id: 'daklak', name: 'Đắk Lắk', keyword: 'Tây Nguyên', region: 'Tây Nguyên & Nam Trung Bộ', lat: 12.6667, lng: 108.0500, badge: 'Buôn Ma Thuột · Phú Yên' },
  { id: 'lamdong', name: 'Lâm Đồng', keyword: 'Đà Lạt', region: 'Tây Nguyên & Nam Trung Bộ', lat: 11.9404, lng: 108.4583, badge: 'Đà Lạt · Mũi Né · Tà Đùng' },
  { id: 'dongnai', name: 'Đồng Nai', keyword: 'Đồng Nai', region: 'Miền Nam', lat: 10.9465, lng: 106.8340, badge: 'Nam Cát Tiên · Thác Giang Điền' },
  { id: 'tayninh', name: 'Tây Ninh', keyword: 'Tây Ninh', region: 'Miền Nam', lat: 11.3100, lng: 106.0983, badge: 'Núi Bà Đen · Tòa Thánh' },
  { id: 'hcm', name: 'TP. Hồ Chí Minh', keyword: 'Hồ Chí Minh', region: 'Miền Nam', lat: 10.7769, lng: 106.7009, badge: 'Trung tâm · Côn Đảo · Vũng Tàu' },
  { id: 'dongthap', name: 'Đồng Tháp', keyword: 'Đồng Tháp', region: 'Miền Nam', lat: 10.4938, lng: 105.6882, badge: 'Làng hoa Sa Đéc · Tràm Chim' },
  { id: 'vinhlong', name: 'Vĩnh Long', keyword: 'Bến Tre', region: 'Miền Nam', lat: 10.2537, lng: 105.9722, badge: 'Cù lao An Bình · Bến Tre' },
  { id: 'cantho', name: 'TP. Cần Thơ', keyword: 'Cần Thơ', region: 'Miền Nam', lat: 10.0452, lng: 105.7469, badge: 'Chợ nổi Cái Răng · Tây Đô' },
  { id: 'angiang', name: 'An Giang', keyword: 'Phú Quốc', region: 'Miền Nam', lat: 10.2899, lng: 103.9840, badge: 'Phú Quốc · Rừng tràm Trà Sư' },
  { id: 'camau', name: 'Cà Mau', keyword: 'Cà Mau', region: 'Miền Nam', lat: 9.1769, lng: 105.1524, badge: 'Đất Mũi · Bạc Liêu' },
];

export const VIETNAM_ISLANDS = [
  { name: 'Quần đảo Hoàng Sa (Việt Nam)', lat: 16.5, lng: 112.0 },
  { name: 'Quần đảo Trường Sa (Việt Nam)', lat: 10.7, lng: 114.8 },
];

/**
 * Tìm tọa độ điểm đến & điểm khởi hành cho 1 tour bất kỳ để vẽ lộ trình trên Leaflet Map
 */
export function resolveTourCoordinates(tour) {
  const nameText = String(tour?.name || tour?.tourName || '').toLowerCase();
  const descText = String(tour?.description || '').toLowerCase();
  const text = `${nameText} ${descText}`;
  const depText = String(tour?.departureLocation || '').toLowerCase();

  let depCoords = [10.7769, 106.7009]; // mặc định TP.HCM
  let depProvinceId = 'hcm';
  if (depText.includes('hà nội')) { depCoords = [21.0285, 105.8542]; depProvinceId = 'hanoi'; }
  else if (depText.includes('đà nẵng')) { depCoords = [16.0544, 108.2022]; depProvinceId = 'danang'; }
  else if (depText.includes('quy nhơn')) { depCoords = [13.7829, 109.2197]; depProvinceId = 'gialai'; }
  else if (depText.includes('quảng bình') || depText.includes('đồng hới')) { depCoords = [17.4676, 106.6223]; depProvinceId = 'quangtri'; }
  else if (depText.includes('nha trang')) { depCoords = [12.2388, 109.1967]; depProvinceId = 'khanhhoa'; }
  else if (depText.includes('cần thơ')) { depCoords = [10.0452, 105.7469]; depProvinceId = 'cantho'; }

  // 1. Điểm đến quốc tế & hải đảo đặc biệt
  const specialCoords = [
    { kw: 'hoàng sa', name: 'Quần đảo Hoàng Sa (Việt Nam)', lat: 16.5, lng: 112.0 },
    { kw: 'trường sa', name: 'Quần đảo Trường Sa (Việt Nam)', lat: 10.7, lng: 114.8 },
    { kw: 'đài loan', name: 'Đài Bắc, Đài Loan', lat: 25.0330, lng: 121.5654 },
    { kw: 'đài bắc', name: 'Đài Bắc, Đài Loan', lat: 25.0330, lng: 121.5654 },
    { kw: 'bangkok', name: 'Bangkok, Thái Lan', lat: 13.7563, lng: 100.5018 },
    { kw: 'thái lan', name: 'Bangkok, Thái Lan', lat: 13.7563, lng: 100.5018 },
    { kw: 'singapore', name: 'Singapore', lat: 1.3521, lng: 103.8198 },
    { kw: 'tokyo', name: 'Tokyo, Nhật Bản', lat: 35.6762, lng: 139.6503 },
    { kw: 'nhật bản', name: 'Tokyo, Nhật Bản', lat: 35.6762, lng: 139.6503 },
    { kw: 'seoul', name: 'Seoul, Hàn Quốc', lat: 37.5665, lng: 126.9780 },
    { kw: 'hàn quốc', name: 'Seoul, Hàn Quốc', lat: 37.5665, lng: 126.9780 },
    { kw: 'bắc kinh', name: 'Bắc Kinh, Trung Quốc', lat: 39.9042, lng: 116.4074 },
    { kw: 'trương gia giới', name: 'Trương Gia Giới, Trung Quốc', lat: 29.1170, lng: 110.4792 },
    { kw: 'dubai', name: 'Dubai, UAE', lat: 25.2048, lng: 55.2708 },
    { kw: 'paris', name: 'Paris, Pháp', lat: 48.8566, lng: 2.3522 },
    { kw: 'châu âu', name: 'Paris - Thụy Sĩ - Ý (Châu Âu)', lat: 46.8182, lng: 8.2275 },
    { kw: 'sydney', name: 'Sydney, Úc', lat: -33.8688, lng: 151.2093 },
    { kw: 'châu úc', name: 'Sydney, Úc', lat: -33.8688, lng: 151.2093 },
    { kw: 'los angeles', name: 'Los Angeles, Hoa Kỳ', lat: 34.0522, lng: -118.2437 },
    { kw: 'hoa kỳ', name: 'Los Angeles, Hoa Kỳ', lat: 34.0522, lng: -118.2437 },
    { kw: 'nước mỹ', name: 'Los Angeles, Hoa Kỳ', lat: 34.0522, lng: -118.2437 },
    // Địa danh du lịch nổi tiếng Việt Nam (hỗ trợ cả có dấu & không dấu)
    { kw: 'phú quốc', name: 'Đảo Ngọc Phú Quốc (An Giang)', lat: 10.2899, lng: 103.9840 },
    { kw: 'grand world', name: 'Grand World Phú Quốc', lat: 10.3328, lng: 103.8586 },
    { kw: 'côn đảo', name: 'Côn Đảo (TP. HCM)', lat: 8.6869, lng: 106.6085 },
    { kw: 'sa pa', name: 'Sa Pa (Lào Cai)', lat: 22.3364, lng: 103.8438 },
    { kw: 'fansipan', name: 'Đỉnh Fansipan, Sa Pa', lat: 22.3033, lng: 103.7750 },
    { kw: 'mù cang chải', name: 'Mù Cang Chải (Lào Cai)', lat: 21.8498, lng: 104.0853 },
    { kw: 'hạ long', name: 'Vịnh Hạ Long (Quảng Ninh)', lat: 20.9101, lng: 107.1839 },
    { kw: 'lan hạ', name: 'Vịnh Lan Hạ - Cát Bà', lat: 20.7277, lng: 107.0488 },
    { kw: 'bái tử long', name: 'Vịnh Bái Tử Long', lat: 21.0200, lng: 107.4500 },
    { kw: 'mộc châu', name: 'Mộc Châu (Sơn La)', lat: 20.8286, lng: 104.6791 },
    { kw: 'đà lạt', name: 'Đà Lạt (Lâm Đồng)', lat: 11.9404, lng: 108.4583 },
    { kw: 'mũi né', name: 'Mũi Né - Phan Thiết', lat: 10.9333, lng: 108.2872 },
    { kw: 'nha trang', name: 'Nha Trang (Khánh Hòa)', lat: 12.2388, lng: 109.1967 },
    { kw: 'vĩnh hy', name: 'Vịnh Vĩnh Hy (Khánh Hòa)', lat: 11.7167, lng: 109.2000 },
    { kw: 'quy nhơn', name: 'Quy Nhơn - Kỳ Co', lat: 13.7829, lng: 109.2197 },
    { kw: 'hội an', name: 'Phố Cổ Hội An (Đà Nẵng)', lat: 15.8801, lng: 108.3380 },
    { kw: 'cù lao chàm', name: 'Cù Lao Chàm (Đà Nẵng)', lat: 15.9556, lng: 108.5083 },
    { kw: 'bà nà', name: 'Bà Nà Hills (Đà Nẵng)', lat: 15.9977, lng: 107.9881 },
    { kw: 'ba na', name: 'Bà Nà Hills (Đà Nẵng)', lat: 15.9977, lng: 107.9881 },
    { kw: 'cầu vàng', name: 'Cầu Vàng - Bà Nà Hills (Đà Nẵng)', lat: 15.9953, lng: 107.9961 },
    { kw: 'sơn trà', name: 'Bán Đảo Sơn Trà (Đà Nẵng)', lat: 16.1200, lng: 108.2700 },
    { kw: 'mỹ khê', name: 'Biển Mỹ Khê (Đà Nẵng)', lat: 16.0592, lng: 108.2481 },
    { kw: 'lý sơn', name: 'Đảo Lý Sơn (Quảng Ngãi)', lat: 15.3806, lng: 109.1189 },
    { kw: 'phong nha', name: 'Phong Nha - Kẻ Bàng', lat: 17.5900, lng: 106.2800 },
    { kw: 'măng đen', name: 'Măng Đen (Quảng Ngãi)', lat: 14.5973, lng: 108.2886 },
    { kw: 'cửu phần', name: 'Phố Cổ Cửu Phần (Đài Loan)', lat: 25.1099, lng: 121.8452 },
    { kw: 'hồ nhật nguyệt', name: 'Hồ Nhật Nguyệt (Đài Loan)', lat: 23.8583, lng: 120.9161 },
    { kw: 'cao hùng', name: 'Cao Hùng (Đài Loan)', lat: 22.6273, lng: 120.3014 },
  ];

  const specialMatch = specialCoords.find((c) => nameText.includes(c.kw)) || specialCoords.find((c) => text.includes(c.kw));
  if (specialMatch) {
    return { depCoords, destCoords: [specialMatch.lat, specialMatch.lng], destLabel: specialMatch.name };
  }

  // 2. Tìm trong 34 tỉnh/thành (ưu tiên tỉnh khác với điểm khởi hành)
  const provinceMatches = VIETNAM_34_PROVINCES.filter(
    (p) => nameText.includes(p.keyword.toLowerCase()) || nameText.includes(p.name.replace('TP. ', '').toLowerCase())
  );
  const nonDepMatch = provinceMatches.find((p) => p.id !== depProvinceId) || provinceMatches[0];
  if (nonDepMatch) {
    return { depCoords, destCoords: [nonDepMatch.lat, nonDepMatch.lng], destLabel: nonDepMatch.name };
  }

  return { depCoords, destCoords: depCoords, destLabel: tour?.departureLocation || 'Việt Nam' };
}

/**
 * Tạo lộ trình di chuyển nội địa phương (Khách sạn trung tâm → Các điểm tham quan trong ngày)
 * để bản đồ zoom cận cảnh tại điểm đến và vẽ đường bộ thực tế thay vì đường chim bay từ điểm xuất phát.
 */
export function resolveLocalDayRoute(tour, dayObj = null, allDays = []) {
  const base = resolveTourCoordinates(tour);
  const cityCenter = base.destCoords || [16.0544, 108.2022];

  const specialSpots = [
    { kw: 'mỹ khê', name: 'Biển Mỹ Khê', coords: [16.0592, 108.2481] },
    { kw: 'sơn trà', name: 'Bán Đảo Sơn Trà – Chùa Linh Ứng', coords: [16.1003, 108.2775] },
    { kw: 'linh ứng', name: 'Chùa Linh Ứng Bãi Bụt', coords: [16.1003, 108.2775] },
    { kw: 'bà nà', name: 'KDL Sun World Bà Nà Hills', coords: [15.9977, 107.9881] },
    { kw: 'cầu vàng', name: 'Cầu Vàng – Bà Nà Hills', coords: [15.9953, 107.9961] },
    { kw: 'ngũ hành sơn', name: 'Danh thắng Ngũ Hành Sơn', coords: [16.0033, 108.2633] },
    { kw: 'hội an', name: 'Phố Cổ Hội An', coords: [15.8801, 108.3380] },
    { kw: 'chợ hàn', name: 'Chợ Hàn Trung Tâm', coords: [16.0686, 108.2244] },
    { kw: 'grand world', name: 'Grand World Phú Quốc', coords: [10.3328, 103.8586] },
    { kw: 'hòn thơm', name: 'Cáp treo Hòn Thơm', coords: [10.0085, 104.0165] },
    { kw: 'dương đông', name: 'Chợ đêm Dương Đông', coords: [10.2172, 103.9585] },
    { kw: 'fansipan', name: 'Cáp treo Fansipan', coords: [22.3033, 103.7750] },
    { kw: 'cát cát', name: 'Bản Cát Cát', coords: [22.3264, 103.8315] },
    { kw: 'hồ xuân hương', name: 'Hồ Xuân Hương', coords: [11.9416, 108.4422] },
    { kw: 'langbiang', name: 'KDL LangBiang', coords: [12.0475, 108.4388] },
    { kw: 'cái răng', name: 'Chợ nổi Cái Răng', coords: [10.0044, 105.7475] },
    { kw: 'sửng sốt', name: 'Hang Sửng Sốt – Vịnh Hạ Long', coords: [20.8447, 107.0947] },
    { kw: 'titop', name: 'Đảo Titop', coords: [20.8586, 107.0786] },
    { kw: 'vinwonders', name: 'VinWonders', coords: [12.2219, 109.2435] },
  ];

  const sourceText = dayObj
    ? `${dayObj.title || ''} ${dayObj.content || ''}`.toLowerCase()
    : `${tour?.name || ''} ${allDays.map((d) => `${d.title} ${d.content}`).join(' ')}`.toLowerCase();

  const matchedStops = [];
  for (const sp of specialSpots) {
    if (sourceText.includes(sp.kw) && !matchedStops.some((m) => m.name === sp.name)) {
      matchedStops.push({ name: sp.name, coords: sp.coords, kind: 'stop' });
    }
  }

  // Điểm đón tại Khách sạn trung tâm địa phương (cách tâm ~2.5km nếu trùng tọa độ)
  const firstStop = matchedStops[0]?.coords || cityCenter;
  const distToCenter = Math.hypot(cityCenter[0] - firstStop[0], cityCenter[1] - firstStop[1]);
  const hotelCoords = distToCenter > 0.015
    ? cityCenter
    : [Number((firstStop[0] - 0.022).toFixed(4)), Number((firstStop[1] - 0.018).toFixed(4))];

  const hotelLabel = `🏨 Khách sạn trung tâm (${base.destLabel.split('(')[0].trim()})`;

  const waypoints = [{ name: hotelLabel, coords: hotelCoords, kind: 'hotel' }];
  if (matchedStops.length > 0) {
    waypoints.push(...matchedStops.slice(0, 4));
  } else {
    waypoints.push({
      name: dayObj ? `📍 ${dayObj.title}` : `📍 ${base.destLabel}`,
      coords: cityCenter,
      kind: 'stop',
    });
  }

  return {
    hotelCoords,
    destCoords: waypoints[waypoints.length - 1].coords,
    destLabel: dayObj ? `Ngày ${dayObj.day}: ${dayObj.title}` : base.destLabel,
    waypoints,
  };
}
