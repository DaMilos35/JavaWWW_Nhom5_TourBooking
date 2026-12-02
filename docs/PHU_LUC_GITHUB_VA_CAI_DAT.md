# PHỤ LỤC: LIÊN KẾT MÃ NGUỒN GITHUB & HƯỚNG DẪN CÀI ĐẶT, CHẠY CHƯƠNG TRÌNH

## 1. Liên kết Mã nguồn & Cấu trúc Kho lưu trữ (GitHub Repository)
- **Đường dẫn GitHub chính thức:** https://github.com/DaMilos35/JavaWWW_Nhom5_TourBooking
- **Lệnh sao chép mã nguồn (Clone):**
  ```bash
  git clone https://github.com/DaMilos35/JavaWWW_Nhom5_TourBooking.git
  cd JavaWWW_Nhom5_TourBooking
  ```
- **Nhánh phát triển chính:** `main`
- **Cấu trúc thư mục chính của dự án:**
  - `backend/`: Mã nguồn API Server viết bằng Java 17 LTS và Spring Boot 3.5.6 (quản lý bằng Gradle Wrapper `gradlew.bat` / `./gradlew`).
  - `src/`: Mã nguồn Frontend SPA viết bằng React 18.2.0 và Vite 5.2.0.
  - `database/`: Các tập lệnh SQL khởi tạo cấu trúc bảng (`schema.sql`), dữ liệu mẫu 40+ tour & tài khoản (`data.sql`), phân hệ doanh nghiệp (`b2b_migration.sql`), tối ưu chỉ mục (`high_concurrency_indexes.sql`), ràng buộc toàn vẹn đặt chỗ (`05_booking_integrity_migration.sql`) và điều phối đội xe (`06_fleet_dispatch_migration.sql`).
  - `scripts/`: Tập lệnh tự động nạp cơ sở dữ liệu (`run_db.bat`), kiểm tra trạng thái hệ thống (`check_and_open.bat`) và các bộ kịch bản kiểm thử tích hợp (`*.cjs`).
  - `docs/`: Báo cáo đồ án, sơ đồ kiến trúc, sơ đồ tuần tự UML (`.html` và `.png`) và tài liệu đặc tả.
  - `docker-compose.yml` & `Dockerfile`: Cấu hình triển khai container hóa (MariaDB 11.4, Redis 7.4, Spring Boot Backend).

---

## 2. Yêu cầu Môi trường & Công cụ Cài đặt (Prerequisites)
Để biên dịch và chạy chương trình trực tiếp trên máy cá nhân (Windows/macOS/Linux), cần cài đặt sẵn:
1. **Java Development Kit (JDK) 17 LTS** (bắt buộc đúng toolchain Java 17 theo `backend/build.gradle`).
2. **Node.js** (khuyến nghị phiên bản LTS từ 18+ trở lên; đã kiểm thử ổn định trên Node.js `v24.13.0`) kèm `npm`.
3. **MariaDB Server** (khuyến nghị MariaDB `12.2` hoặc `11.4+`) chạy tại cổng mặc định `3306`.
4. **Git** để tải mã nguồn từ GitHub.
5. *(Tùy chọn)* **Docker Desktop** nếu muốn khởi chạy toàn bộ hệ thống bằng Docker Compose.

---

## 3. Hướng dẫn Thiết lập Cơ sở dữ liệu (MariaDB)
1. Khởi động dịch vụ **MariaDB** trên cổng `3306` với tài khoản mặc định `root`, mật khẩu `12345678` (hoặc cấu hình biến môi trường `DB_USERNAME`, `DB_PASSWORD`, `DB_URL` nếu khác mặc định).
2. **Cách 1 — Chạy tự động bằng Script (Windows):**
   ```bat
   scripts\run_db.bat
   ```
   Script sẽ tự động thực thi lần lượt `database\schema.sql`, `database\data.sql` và `database\b2b_migration.sql` để tạo cơ sở dữ liệu `tourbookingdb` cùng 8 danh mục, 40 tour chuẩn hóa, 28 tài khoản mẫu và dữ liệu phân hệ B2B.
3. **Cách 2 — Chạy thủ công bằng dòng lệnh `mysql` / `mariadb`:**
   ```bash
   mysql -u root -p12345678 < database/schema.sql
   mysql -u root -p12345678 < database/data.sql
   mysql -u root -p12345678 < database/b2b_migration.sql
   mysql -u root -p12345678 tourbookingdb < database/high_concurrency_indexes.sql
   mysql -u root -p12345678 tourbookingdb < database/05_booking_integrity_migration.sql
   mysql -u root -p12345678 tourbookingdb < database/06_fleet_dispatch_migration.sql
   ```

---

## 4. Hướng dẫn Cấu hình & Khởi chạy Chương trình

### 4.1. Khởi chạy Backend (Spring Boot 3.5.6 — Cổng 8080)
1. *(Tùy chọn)* Thiết lập các biến môi trường nếu sử dụng tính năng AI Google Gemini, thanh toán VNPay Sandbox hoặc gửi email OTP:
   - `GEMINI_API_KEY`: API Key của Google Gemini (dùng cho Chatbot RAG & Trợ lý AI).
   - `VNPAY_TMN_CODE`, `VNPAY_HASH_SECRET`: Cấu hình cổng thanh toán VNPay Sandbox.
   - `MAIL_USERNAME`, `MAIL_PASSWORD` (hoặc `EMAIL_RELAY_URL`, `EMAIL_RELAY_KEY`): Cấu hình gửi email xác thực/thông báo.
   - `JPA_DDL_AUTO`: Mặc định `none` (có thể đặt `update` khi phát triển).
2. Mở Terminal tại thư mục `backend/` và chạy lệnh:
   - **Trên Windows (PowerShell / CMD):**
     ```bat
     cd backend
     .\gradlew.bat bootRun
     ```
   - **Trên macOS / Linux:**
     ```bash
     cd backend
     ./gradlew bootRun
     ```
3. Khi khởi động thành công, API Server lắng nghe tại `http://localhost:8080` (Endpoint kiểm tra nhanh: `http://localhost:8080/api/tours`).

### 4.2. Khởi chạy Frontend (React 18 + Vite 5 — Cổng 3000)
1. Mở một Terminal mới tại thư mục gốc dự án (`JavaWWW_Nhom5_TourBooking/`).
2. Cài đặt các thư viện phụ thuộc (chỉ cần chạy lần đầu):
   ```bash
   npm install
   ```
3. Khởi động máy chủ phát triển Vite:
   ```bash
   npm run dev
   ```
4. Mở trình duyệt và truy cập: **`http://localhost:3000`** (Vite tự động proxy các yêu cầu `/api` sang `http://localhost:8080`).
5. Để đóng gói bản sản phẩm (Production Build):
   ```bash
   npm run build
   ```

### 4.3. Cách thay thế — Khởi chạy nhanh bằng Docker Compose
Nếu máy đã cài đặt **Docker Desktop**, có thể dựng toàn bộ MariaDB + Redis + Backend + Frontend chỉ với một lệnh tại thư mục gốc:
```bash
docker compose up -d --build
```

---

## 5. Tài khoản Kiểm thử Mẫu (Demo Accounts)
Tất cả tài khoản mẫu sau đều dùng chung mật khẩu **`123456`**:

| Vai trò hệ thống | Tên đăng nhập (`username`) | Mô tả quyền hạn |
|---|---|---|
| Quản trị viên (`ROLE_ADMIN`) | `admin` | Quản trị toàn hệ thống, duyệt B2B, kế toán, quản lý tour & người dùng |
| Nhà cung cấp (`ROLE_PROVIDER`) | `vietravel` / `saigontourist` | Quản lý tour, báo giá MICE B2B, điều phối đoàn & đội xe |
| Doanh nghiệp B2B | `fpt_corp` | Gửi yêu cầu tour đoàn (MICE), duyệt báo giá, quản lý hợp đồng B2B |
| Khách hàng (`ROLE_CUSTOMER`) | `customer` | Tìm kiếm tour, hỏi đáp AI, đặt tour, thanh toán và đánh giá |

---

## 6. Kiểm tra Toàn vẹn & Chạy Bộ Kiểm thử Tự động (Verification & Tests)
1. **Kiểm tra nhanh trạng thái Backend, Frontend, B2B API và Đăng nhập (Windows):**
   ```bat
   scripts\check_and_open.bat
   ```
2. **Chạy bộ kiểm thử đơn vị & tích hợp Backend (JUnit 5 — 42/42 test cases):**
   ```bat
   cd backend
   .\gradlew.bat test
   ```
3. **Chạy bộ kiểm thử tự động toàn diện Frontend & Nghiệp vụ:**
   ```bash
   npm test
   ```
   *(Thực thi tuần tự 5 bộ kiểm thử: `project_integrity_and_health_check.cjs`, `test_geographic_isolation.cjs`, `test_admin_suite_and_extensions.cjs`, `comprehensive_test_suite.cjs` và `test_all_roles_and_flows.cjs`).*

