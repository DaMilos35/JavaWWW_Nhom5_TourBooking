# Báo Cáo Bàn Giao Demo & Kiểm Thử Hệ Thống — Du Lịch Việt (Nhóm 5 - Đề tài 49)

- **Link Demo Trực Tuyến (Vercel):** https://java-www-nhom5-tour-booking.vercel.app/
- **Repository GitHub:** https://github.com/DaMilos35/JavaWWW_Nhom5_TourBooking (nhánh `main`)
- **Chế độ vận hành trên Vercel:** Dual-Mode Standalone (tự động dùng dữ liệu đồng bộ `REAL_TOURS` + `realAdminApi` + Demo OAuth khi chưa gắn server Spring Boot backend; chạy local với Spring Boot + MariaDB sẽ ưu tiên API `/api/*` thật).

---

## 1. Tài Khoản Mẫu Để Thành Viên Nhóm Đăng Nhập & Test Từng Vai Trò

| Vai trò | Tên đăng nhập | Mật khẩu | Phạm vi kiểm thử |
| :--- | :--- | :--- | :--- |
| **Admin (Quản trị hệ thống)** | `admin` | `123456` | Toàn bộ `/admin`: Dashboard, Đơn hàng & Điều phối, Đội xe & HDV, Kế toán & Đối soát, Quản lý Tour, B2B |
| **Doanh nghiệp lớn (B2B)** | `fpt_corp` | `123456` | Badge `Doanh nghiệp B2B` trên Navbar, tự động mở luồng đặt đoàn `≥10` khách, chiết khấu `-5%`/`-10%`, xuất VAT & MST |
| **Khách hàng cá nhân** | `customer` | `123456` | Badge `Cá nhân` trên Navbar, luồng đặt lẻ `1–9` khách, chọn nhanh `1/2/4/6` vé, tính cọc `30%` / `50%` |
| **Nhà cung cấp (Partner)** | `vietravel` | `123456` | Portal Đối tác `/admin/tours` (chỉ hiển thị mục Quản Lý Tour theo phân quyền) |
| **Google / Facebook OAuth** | Nút **Google / Facebook** | — | Tại `/login` và `/register`, hỗ trợ chọn loại tài khoản **Cá nhân** hoặc **Doanh nghiệp B2B** |

---

## 2. Danh Mục Các Chức Năng & Cải Tiến Đã Thực Hiện

### A. Chuẩn Hóa Mã Định Danh & Dữ Liệu Từ Gốc Đến Giao Diện
1. **Mã Hợp Đồng chuẩn `HD-DDMMYYYY-XXX`** (VD: `HD-01122026-001`):
   - Backend: `OrderService.java` (sinh mã ngay sau khi lưu DB), `ExportService.java` (xuất CSV UTF-8 BOM).
   - Frontend: `src/utils/contractDispatch.js` (`formatContractId`), đồng bộ trên `AdminDashboard.jsx`, `AdminOrders.jsx`, `AdminAccounting.jsx`.
2. **Mã Tour chuẩn `TOUR-001`..`TOUR-080`**:
   - Hiển thị đồng nhất trên `TourCard.jsx`, `TourQuickViewModal.jsx` và cột `Mã` trong `AdminTours.jsx`.
3. **Mã Giấy Phép Đối Tác chuẩn `GP-LHQT số 79-.../2026/TCDL-GP LHQT`**:
   - Thống nhất giữa `TourCard`, `TourQuickViewModal` và trang chi tiết `/tours/:id`.
4. **Sửa lệch dữ liệu danh mục & phân loại Nội địa / Quốc tế**:
   - Cập nhật `database/real_tours_dataset.json`: `TOUR-074` (Côn Đảo → *Biển Đảo & Nghỉ Dưỡng*), `TOUR-075` (Bắc Kinh) & `TOUR-076` (Seoul) → *Tour Quốc Tế Chọn Lọc*, `TOUR-079` (Amanoi Vĩnh Hy Ninh Thuận → *Biển Đảo & Nghỉ Dưỡng*).
   - Sửa `isInternationalTour()` trong `src/utils/travelBusinessRules.js` để không bắt nhầm tour nội địa (như `TOUR-027` Vịnh Lan Hạ) thành Quốc tế.

### B. Giao Diện Người Dùng, Bản Đồ & Nghiệp Vụ Cá Nhân vs Doanh Nghiệp
1. **Logo Thương Hiệu Mới**: Vector SVG `public/logo-dulichviet.svg` theo bảng màu `#0194F3` / `#0f172a` / `#ff5e1f`, tích hợp vào `index.html` (Favicon), `Navbar.jsx` và `AdminLayout.jsx`.
2. **Bản đồ Việt Nam hình chữ S (`HeroInteractiveShowcase.jsx` trên `/`)**:
   - Hiển thị hình dáng Việt Nam chữ S kèm quần đảo **Hoàng Sa**, **Trường Sa** và 5 điểm ghim tương tác (*Hà Nội & Miền Bắc*, *Đà Nẵng & Hội An*, *Đà Lạt & Tây Nguyên*, *TP. Hồ Chí Minh*, *Đảo Ngọc Phú Quốc*).
3. **Trang Chi Tiết Tour (`/tours/:id` — `TourDetailPage.jsx` & `TourDetailPage.css`)**:
   - **Tab không còn thanh kéo ngang**: Đổi sang `flex-wrap: wrap` hiển thị đủ 5 tab (*Lịch trình*, *Quy chuẩn* / *Thủ tục & Visa*, *Bao gồm & Loại trừ*, *Chính sách cọc*, *Đánh giá*).
   - **Bản đồ Google Maps nhúng trực tiếp**: Hiển thị bản đồ điểm đến + link mở Google Maps trong tab *Lịch trình*.
   - **Tách luồng đặt chỗ Cá nhân vs Doanh nghiệp B2B**:
     - *Cá nhân (`1–9` khách)*: nút chọn nhanh `1 / 2 / 4 / 6` khách + tăng/giảm tối đa 9 vé.
     - *Doanh nghiệp B2B (`≥10` khách)*: chọn gói quy mô đoàn (`10–19` giảm 5%, `20–49` giảm 10%, `50+` xe riêng), nhập số lượng đoàn và hiển thị thông tin MST/VAT. Tự động kích hoạt khi đăng nhập bằng tài khoản Doanh nghiệp (`fpt_corp` hoặc Google/Facebook B2B).
4. **Xem Nhanh & Tính Cọc (`TourQuickViewModal.jsx`)**:
   - Có nút **Xem nhanh** (icon mắt) ngay trên mỗi `TourCard` ở `/tours`, mở bằng `createPortal(..., document.body)` nên luôn căn giữa màn hình và tính đúng cọc `30%` (Nội địa) / `50%` (Quốc tế) + chiết khấu đoàn `-5%` / `-10%`.
5. **Đăng Nhập & Đăng Ký (`LoginPage.jsx`, `RegisterPage.jsx`, `AuthContext.jsx`)**:
   - Hỗ trợ chọn loại tài khoản **Cá nhân** vs **Doanh nghiệp B2B** (có Tên công ty & Mã số thuế khi đăng ký) và nút **Google / Facebook** nhanh.

### C. Cổng Quản Trị Admin (`/admin`) — Đồng Bộ Số Liệu & Không Vỡ Khung
1. **Dashboard (`/admin` — `AdminDashboard.jsx`)**:
   - Số liệu đồng bộ: `Doanh thu xác nhận` (`134.410.000 ₫`), `6` đơn hàng, `5` tài khoản mẫu, `80` tour, bảng đơn gần đây dùng mã `HD-DDMMYYYY-XXX`.
2. **Đơn Hàng & Điều Phối (`/admin/orders` — `AdminOrders.jsx`)**:
   - Thiết kế lại thành **Thẻ Hợp Đồng Trực Quan 1 Khối (Executive Contract Cards)** tự co giãn (không tràn ngang trên màn hình hẹp): gồm Header mã `HD-...` + `TOUR-...`, lưới 3 cột (*Tour & Quy mô*, *Khách hàng / Doanh nghiệp*, *Điều phối Xe · KS · HDV*), và thanh **Tiến trình 6 mốc vận hành**.
   - Modal **Điều phối** và **Đối soát B2B** dùng `createPortal` nổi chuẩn giữa màn hình.
3. **Đội Xe & Hướng Dẫn Viên (`/admin/fleet` — `AdminFleetAndGuides.jsx`)**:
   - 2 tab: *Nhân sự & HDV (6)* và *Đội Xe Du Lịch (3)*, có bộ lọc vai trò/tìm kiếm và nút đổi trạng thái làm việc / bảo trì.
4. **Kế Toán & Đối Soát (`/admin/accounting` — `AdminAccounting.jsx`)**:
   - 5 thẻ KPI hạch toán chuẩn (`TK 5113` phí sàn 5%, `GMV`, `TK 3388` cọc giữ, `Đã giải ngân Đối tác/KS`, `TK 3331` VAT 10%), bảng đối soát khớp 100% với `/admin/orders`, xuất CSV UTF-8 BOM và In báo cáo.

---

## 3. Kịch Bản Demo & Checklist Cho Thành Viên Nhóm Test Lại

1. **Test Khách Hàng Cá Nhân**:
   - Vào `/login` → chọn `Khách hàng` (`customer` / `123456`) hoặc bấm **Google (Cá nhân)** → kiểm tra Navbar hiện badge `Cá nhân`.
   - Vào `/` → bấm các điểm trên **Bản đồ Việt Nam chữ S** → bấm **Xem nhanh & Tính cọc**.
   - Vào `/tours` → bấm nút mắt trên một tour Quốc tế (như `TOUR-037`) → kiểm tra mức cọc **50%** và chiết khấu đoàn.
   - Vào `/tours/6` → kiểm tra 5 tab không bị thanh kéo ngang, có **Google Maps** điểm đến, và luồng **Cá nhân (1–9 vé)**.
2. **Test Khách Đoàn Doanh Nghiệp B2B**:
   - Đăng xuất → vào `/login` → chọn `B2B (FPT)` (`fpt_corp` / `123456`) hoặc bấm **Google (Doanh nghiệp B2B)** → Navbar hiện badge `Doanh nghiệp B2B`.
   - Vào `/tours/6` → kiểm tra khung đặt tự chuyển sang **Doanh nghiệp B2B**, chọn gói `20–49 khách (-10%)` và xác nhận thông tin MST/VAT.
3. **Test Quản Trị Admin**:
   - Đăng nhập `admin` / `123456` → kiểm tra lần lượt `/admin`, `/admin/orders` (mở cả ở màn hình rộng và thu nhỏ trình duyệt xem thẻ hợp đồng có vỡ không, bấm **Điều phối** & **Đối soát B2B**), `/admin/fleet`, `/admin/accounting`, `/admin/tours`, `/admin/b2b`.
