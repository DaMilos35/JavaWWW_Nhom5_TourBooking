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
  const text = `${tour?.name || tour?.tourName || ''} ${tour?.departureLocation || ''}`.toLowerCase();
  const depText = String(tour?.departureLocation || '').toLowerCase();

  let depCoords = [10.7769, 106.7009]; // mặc định TP.HCM
  if (depText.includes('hà nội')) depCoords = [21.0285, 105.8542];
  else if (depText.includes('đà nẵng')) depCoords = [16.0544, 108.2022];
  else if (depText.includes('quy nhơn')) depCoords = [13.7829, 109.2197];
  else if (depText.includes('quảng bình')) depCoords = [17.4676, 106.6223];

  // Tìm điểm đến quốc tế hoặc 34 tỉnh thành
  const intlCoords = [
    { kw: 'bangkok', name: 'Bangkok, Thái Lan', lat: 13.7563, lng: 100.5018 },
    { kw: 'singapore', name: 'Singapore', lat: 1.3521, lng: 103.8198 },
    { kw: 'tokyo', name: 'Tokyo, Nhật Bản', lat: 35.6762, lng: 139.6503 },
    { kw: 'nhật bản', name: 'Tokyo, Nhật Bản', lat: 35.6762, lng: 139.6503 },
    { kw: 'seoul', name: 'Seoul, Hàn Quốc', lat: 37.5665, lng: 126.9780 },
    { kw: 'hàn quốc', name: 'Seoul, Hàn Quốc', lat: 37.5665, lng: 126.9780 },
    { kw: 'bắc kinh', name: 'Bắc Kinh, Trung Quốc', lat: 39.9042, lng: 116.4074 },
    { kw: 'dubai', name: 'Dubai, UAE', lat: 25.2048, lng: 55.2708 },
    { kw: 'paris', name: 'Paris, Pháp', lat: 48.8566, lng: 2.3522 },
    { kw: 'sydney', name: 'Sydney, Úc', lat: -33.8688, lng: 151.2093 },
    { kw: 'los angeles', name: 'Los Angeles, Hoa Kỳ', lat: 34.0522, lng: -118.2437 },
  ];
  const intlMatch = intlCoords.find((c) => text.includes(c.kw));
  if (intlMatch) {
    return { depCoords, destCoords: [intlMatch.lat, intlMatch.lng], destLabel: intlMatch.name };
  }

  const domMatch = VIETNAM_34_PROVINCES.find(
    (p) => text.includes(p.keyword.toLowerCase()) || text.includes(p.name.replace('TP. ', '').toLowerCase())
  );
  if (domMatch) {
    return { depCoords, destCoords: [domMatch.lat, domMatch.lng], destLabel: domMatch.name };
  }
  return { depCoords, destCoords: depCoords, destLabel: tour?.departureLocation || 'Việt Nam' };
}
