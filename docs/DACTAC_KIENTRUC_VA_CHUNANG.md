# 📘 TÀI LIỆU ĐẶC TẢ YÊU CẦU KIẾN TRÚC & CHỨC NĂNG TOÀN DIỆN
## HỆ THỐNG GIỚI THIỆU & ĐĂNG KÝ TOUR DU LỊCH TRỰC TUYẾN (DU LỊCH VIỆT - TOURBOOKING)

* **Học phần**: Lập Trình WWW (Java)
* **Đề tài**: Đề tài số 49 — Website giới thiệu tour du lịch và cho phép đăng ký tour trực tuyến
* **Đơn vị đào tạo**: Khoa Công nghệ Thông tin — Trường Đại học Công nghiệp TP. Hồ Chí Minh (IUH)
* **Giảng viên hướng dẫn**: **ThS. Nguyễn Vũ Lâm**
* **Nhóm sinh viên thực hiện (Nhóm 5 - DHKTPM19ATT)**:
  1. **Vũ Trần Đức Nghĩa** - MSSV: `23637711` (Nhóm trưởng)
  2. **Nguyễn Đình Phi** - MSSV: `23633271`
  3. **Lê Viết Cao Sơn** - MSSV: `23637311`
  4. **Trần Hoàng Nam** - MSSV: `23639071`

---

## 📑 MỤC LỤC TÀI LIỆU
1. [TỔNG QUAN HỆ THỐNG & ĐẶC TẢ PHẠM VI (SCOPE)](#1-tổng-quan-hệ-thống--đặc-tả-phạm-vi-scope)
2. [ĐẶC TẢ TÁC NHÂN (ACTORS) & MA TRẬN PHÂN QUYỀN (RBAC)](#2-đặc-tả-tác-nhân-actors--ma-trận-phân-quyền-rbac)
3. [SƠ ĐỒ CA SỬ DỤNG TỔNG QUÁT (USE CASE DIAGRAM)](#3-sơ-đồ-ca-sử-dụng-tổng-quát-use-case-diagram)
4. [ĐẶC TẢ CHI TIẾT TẤT CẢ 12 CA SỬ DỤNG HỆ THỐNG (FULL USE CASES SPECIFICATIONS)](#4-đặc-tả-chi-tiết-tất-cả-12-ca-sử-dụng-hệ-thống)
5. [SƠ ĐỒ KIẾN TRÚC HỆ THỐNG PHÂN TẦNG ĐA LỚP (TIERED SYSTEM ARCHITECTURE)](#5-sơ-đồ-kiến-trúc-hệ-thống-phân-tầng-đa-lớp)
6. [SƠ ĐỒ THỰC THỂ QUAN HỆ TOÀN DIỆN (ERD 14 BẢNG CHUẨN 3NF)](#6-sơ-đồ-thực-thể-quan-hệ-toàn-diện-erd-14-bảng-chuẩn-3nf)
7. [HỆ THỐNG SƠ ĐỒ TUẦN TỰ NGHIỆP VỤ CỐT LÕI (10 SEQUENCE DIAGRAMS)](#7-hệ-thống-sơ-đồ-tuần-tự-nghiệp-vụ-cốt-lõi-10-sequence-diagrams)
8. [HỆ THỐNG SƠ ĐỒ HOẠT ĐỘNG NGHIỆP VỤ (4 ACTIVITY DIAGRAMS)](#8-hệ-thống-sơ-đồ-hoạt-động-nghiệp-vụ-4-activity-diagrams)
9. [SƠ ĐỒ LỚP CHI TIẾT CÁC THỰC THỂ & DỊCH VỤ (CLASS DIAGRAM)](#9-sơ-đồ-lớp-chi-tiết-các-thực-thể--dịch-vụ-class-diagram)
10. [ĐẶC TẢ CÁC QUY TẮC NGHIỆP VỤ & THUẬT TOÁN HỆ THỐNG (BUSINESS RULES)](#10-đặc-tả-các-quy-tắc-nghiệp-vụ--thuật-toán-hệ-thống-business-rules)
11. [BẢNG ÁNH XẠ KIỂM THỬ TDD TỰ ĐỘNG (15/15 TEST CASES MATRIX)](#11-bảng-ánh-xạ-kiểm-thử-tdd-tự-động-1515-test-cases-matrix)
12. [TIÊU CHUẨN GIAO DIỆN UI/UX PRO MAX & HỆ SINH THÁI AI THEO NGỮ CẢNH (OTA 2026 STANDARDS)](#12-tiêu-chuẩn-giao-diện-uiux-pro-max--hệ-sinh-thái-ai-theo-ngữ-cảnh)

---

## 1. TỔNG QUAN HỆ THỐNG & ĐẶC TẢ PHẠM VI (SCOPE)

Hệ thống **Du Lịch Việt (TourBooking Platform)** là nền tảng thương mại điện tử chuyên ngành lữ hành trực tuyến (OTA - Online Travel Agency), được phát triển nhằm tự động hóa quy trình quảng bá điểm đến, tư vấn tour thông minh bằng AI, đặt tour trực tuyến cá nhân & đoàn thể B2B, quản lý kho số lượng chỗ theo thời gian thực (Real-time Inventory), đối soát thanh toán tự động qua mã QR động (VietQR / VNPAY) và quản trị dữ liệu an toàn doanh nghiệp.

### 1.1. Phạm vi Thiết bị & Môi trường Trải nghiệm
- **Thiết bị mục tiêu chính**: Máy tính cá nhân (PC / Laptop màn hình rộng từ 1366x768 đến 1920x1080 Full HD).
- **Trải nghiệm tối ưu**: Bố cục Dashboard đa cột, danh mục tab chuyển đổi nhanh, hiển thị Timeline hành trình chi tiết nhiều ngày, bảng so sánh giá dịch vụ bao gồm/loại trừ, và cửa sổ Trợ lý AI cố định.

---

## 2. ĐẶC TẢ TÁC NHÂN (ACTORS) & MA TRẬN PHÂN QUYỀN (RBAC)

### 2.1. Danh mục Tác nhân
1. **Khách Vãng Lai (Guest)**: Người dùng chưa đăng nhập, duyệt thông tin tour, tìm kiếm lọc tour, chat với AI, thêm tour vào giỏ hàng Session.
2. **Khách Hàng Cá Nhân (Customer)**: Người dùng đã đăng nhập với vai trò `CUSTOMER`, thực hiện đặt tour, quản lý đơn hàng cá nhân, tích lũy điểm hội viên Loyalty, nhận gợi ý tour thông minh.
3. **Khách Hàng Doanh Nghiệp (B2B Corporate)**: Khách hàng tổ chức, nhân viên doanh nghiệp đối tác, đặt tour đoàn công tác được hưởng chiết khấu bậc thang (5% - 10%), đối chiếu hạn mức công tác (`travel_policies`), duyệt lệnh tự động qua Token và trừ vào hạn mức công nợ (`credit_limits`).
4. **Nhà Cung Cấp Dịch Vụ (Tour Provider)**: Người dùng có vai trò `PROVIDER`, quản lý các tour do chính đơn vị mình đăng ký, cập nhật lịch trình và kiểm soát số chỗ theo chính sách Provider Isolation.
5. **Quản Trị Viên Hệ Thống (Administrator - Admin)**: Người dùng có vai trò `ADMIN`, có quyền tối cao quản lý toàn bộ danh mục, tour du lịch, đơn hàng, người dùng, báo cáo doanh thu và thực thi kiểm soát ràng buộc toàn vẹn dữ liệu (Safe Delete).

### 2.2. Ma Trận Phân Quyền (RBAC Matrix)

| Chức năng / Tài nguyên | Khách Vãng Lai (Guest) | Khách Hàng (Customer) | Khách Doanh Nghiệp (B2B) | Nhà Cung Cấp (Provider) | Quản Trị Viên (Admin) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| **Xem Danh mục & Chi tiết Tour** | ✅ Xem | ✅ Xem | ✅ Xem | ✅ Xem | ✅ Toàn quyền |
| **Tìm kiếm & Lọc tour đa tiêu chí** | ✅ Sử dụng | ✅ Sử dụng | ✅ Sử dụng | ✅ Sử dụng | ✅ Sử dụng |
| **Chat Tư vấn Trợ lý AI Gemini** | ✅ (30 req/phút) | ✅ (30 req/phút) | ✅ (30 req/phút) | ✅ (30 req/phút) | ✅ Không giới hạn |
| **Quản lý Giỏ Hàng** | ✅ (Session) | ✅ (DB + Sync) | ✅ (DB + Sync) | ❌ | ❌ |
| **Gợi ý Tour Cá nhân hóa** | ✅ (Session ID) | ✅ (User Scoring) | ✅ (User Scoring) | ❌ | ❌ |
| **Đặt Tour Lẻ & Thanh toán VietQR** | ❌ (Yêu cầu login) | ✅ Thực hiện | ✅ Thực hiện | ❌ | ❌ |
| **Đặt Tour Đoàn B2B (Chiết khấu bậc thang)** | ❌ | ❌ (Dưới 10 khách) | ✅ (>= 10 khách) | ❌ | ❌ |
| **Phê duyệt Ngân sách Công tác B2B** | ❌ | ❌ | ✅ (Cấp Quản lý) | ❌ | ✅ Toàn quyền |
| **Xem & Hủy Đơn Hàng Của Mình** | ❌ | ✅ Đơn của mình | ✅ Đơn của mình | ❌ | ✅ Toàn bộ đơn |
| **Thêm / Sửa Tour Mới** | ❌ | ❌ | ❌ | ✅ Tour của mình | ✅ Mọi tour |
| **Xóa Tour (Kiểm tra Safe Delete)** | ❌ | ❌ | ❌ | ✅ Tour chưa có đơn | ✅ Tour chưa có đơn |
| **Quản lý Danh mục (Safe Delete)** | ❌ | ❌ | ❌ | ❌ | ✅ Toàn quyền |
| **Quản lý Người dùng & Đổi vai trò** | ❌ | ❌ | ❌ | ❌ | ✅ Toàn quyền |
| **Xem Báo cáo Thống kê Doanh thu** | ❌ | ❌ | ❌ | ❌ | ✅ Toàn quyền |

---

## 3. SƠ ĐỒ CA SỬ DỤNG TỔNG QUÁT (USE CASE DIAGRAM)

```mermaid
flowchart TD
    subgraph SubCustomer["1. PHÂN HỆ KHÁCH HÀNG & ĐẶT TOUR TRỰC TUYẾN"]
        direction LR
        subgraph ActorsCustomer["Tác Nhân Người Dùng"]
            Guest["Khách Vãng Lai<br/>(Guest)"]
            Cust["Khách Hàng Cá Nhân<br/>(Customer)"]
            B2B["Khách Doanh Nghiệp<br/>(B2B Corporate)"]
        end

        subgraph UCsCustomer["Chức Năng Đặt Chỗ & Khám Phá AI"]
            UC01["UC-01: Tìm Kiếm Đa Tiêu Chí & RAG AI"]
            UC02["UC-02: Trợ Lý AI & Tùy Biến Lịch Trình"]
            UC03["UC-03: Gợi Ý Tour Cá Nhân Hóa"]
            UC04["UC-04: Giỏ Hàng & Yêu Thích Phiên"]
            UC05["UC-05: Đặt Tour Cá Nhân & VietQR"]
            UC06["UC-06: Đặt Tour Đoàn B2B (Chiết Khấu 5-10%)"]
            UC07["UC-07: Lịch Sử Đơn Hàng & Hủy Đổi Vé"]
        end

        Guest --> UC01
        Guest --> UC02
        Guest --> UC03
        Guest --> UC04

        Cust --> UC01
        Cust --> UC02
        Cust --> UC03
        Cust --> UC04
        Cust --> UC05
        Cust --> UC07

        B2B --> UC01
        B2B --> UC02
        B2B --> UC06
        B2B --> UC07
    end

    subgraph SubAdmin["2. PHÂN HỆ ĐỐI TÁC LỮ HÀNH & QUẢN TRỊ TOÀN DIỆN"]
        direction LR
        subgraph ActorsAdmin["Tác Nhân Vận Hành"]
            Provider["Nhà Cung Cấp<br/>(Tour Provider)"]
            Admin["Quản Trị Viên<br/>(System Administrator)"]
        end

        subgraph UCsAdmin["Chức Năng Quản Lý & Bảo Vệ An Toàn Dữ Liệu"]
            UC08["UC-08: Quản Lý Tour Riêng (Provider Isolation)"]
            UC09["UC-09: Quản Trị Tour & Danh Mục (Safe Delete)"]
            UC10["UC-10: Phê Duyệt Đơn & Đối Soát Hoàn Tiền VietQR"]
            UC11["UC-11: Quản Trị Người Dùng & Phân Quyền RBAC"]
            UC12["UC-12: Quản Trị Hạn Mức Tín Dụng & Chính Sách B2B"]
            UC13["UC-13: Quản Lý Đội Xe, HDV & Liên Kết Bên Thứ 3"]
            UC14["UC-14: Điều Phối Đa Xe Đoàn Lớn & Giám Sát Google Maps"]
            UC15["UC-15: Kế Toán & Đối Soát Dòng Tiền 3 Chủ Thể"]
        end

        Provider --> UC08
        Provider --> UC13
        Provider --> UC14
        Provider --> UC15

        Admin --> UC09
        Admin --> UC10
        Admin --> UC11
        Admin --> UC12
        Admin --> UC13
        Admin --> UC14
        Admin --> UC15
    end
```

---

## 4. ĐẶC TẢ CHI TIẾT TẤT CẢ 15 CA SỬ DỤNG HỆ THỐNG

### 4.1. UC-01: Tìm Kiếm Đa Tiêu Chí & Lọc Tour Kết Hợp RAG AI Semantic Search
* **Mã ca sử dụng**: `UC-01`
* **Tác nhân**: Khách vãng lai (`Guest`), Khách hàng (`Customer`), Khách doanh nghiệp (`B2B`).
* **Mô tả**: Cho phép người dùng tìm kiếm tour theo từ khóa văn bản, điểm khởi hành, điểm đến, khoảng giá, số ngày đi, hạng khách sạn, hoặc nhập câu hỏi ngôn ngữ tự nhiên để AI chuyển thành vector so khớp ngữ nghĩa.
* **Tiền điều kiện**: Hệ thống máy chủ đang hoạt động, cơ sở dữ liệu đã nạp danh sách tour.
* **Hậu điều kiện**: Danh sách tour phù hợp được trả về kèm bộ đếm số lượng và thông tin phân trang.
* **Luồng sự kiện chính**:
  1. Người dùng nhập tiêu chí tìm kiếm trên thanh điều hướng hoặc bộ lọc bên trái (ví dụ: Điểm đến "Phú Quốc", Giá từ 3.000.000 đến 6.000.000đ, Thời lượng "3N2Đ").
  2. Frontend gửi request `GET /api/tours?destination=PhuQuoc&minPrice=3000000&maxPrice=6000000&duration=3`.
  3. `TourService.searchTours()` tiếp nhận tham số, áp dụng `TourSpecification` để tạo câu lệnh truy vấn động.
  4. Hệ thống kiểm tra cache: nếu có kết quả tương tự thì trả về từ cache; nếu không thì truy vấn MariaDB thông qua index `idx_tours_cat_price`.
  5. Trả về mảng JSON danh sách tour cùng thông tin khuyến mãi và số chỗ khả dụng.
  6. Giao diện hiển thị danh sách theo dạng Bento Grid với hiệu ứng Shimmer mượt mà.
* **Luồng ngoại lệ**:
  - *Không tìm thấy kết quả*: Hệ thống hiển thị giao diện "Không tìm thấy tour phù hợp", đồng thời kích hoạt Trợ lý AI gợi ý 3 tour tương tự ở vùng miền lân cận.

---

### 4.2. UC-02: Trợ Lý AI Gemini Tư Vấn Du Lịch & Tùy Biến Lịch Trình
* **Mã ca sử dụng**: `UC-02`
* **Tác nhân**: Tất cả người dùng.
* **Mô tả**: Du khách trò chuyện trực tiếp với Trợ lý AI (Google Gemini 1.5 Flash), nhận đề xuất hành trình cá nhân hóa theo từng hồ sơ (Gia đình có trẻ nhỏ, Cặp đôi check-in, Khám phá ẩm thực, Năng động mạo hiểm).
* **Tiền điều kiện**: Người dùng mở widget AI Chat tại góc màn hình hoặc tab "Tùy biến lịch trình" trong trang chi tiết tour.
* **Luồng sự kiện chính**:
  1. Người dùng gửi tin nhắn hoặc chọn đối tượng du khách mong muốn.
  2. `RateLimitingFilter` kiểm tra tần suất gọi (tối đa 30 request/phút/IP).
  3. `AiController` nhận prompt, kết hợp với bộ ngữ cảnh RAG (dữ liệu các tour có sẵn trong hệ thống) để tạo Prompt hoàn chỉnh.
  4. Gọi Google Gemini API bằng SDK chính thức qua giao thức HTTPS.
  5. Nhận kết quả từ Gemini, parse cú pháp Markdown và phản hồi về Client qua luồng Streaming hoặc JSON hoàn chỉnh.
  6. Giao diện hiển thị lịch trình kèm các nút bấm xem nhanh tour liên quan.
* **Luồng ngoại lệ**:
  - *Quá giới hạn tần suất (Rate Limit Exceeded)*: Trả về mã HTTP `429 Too Many Requests` kèm thông báo "Bạn thao tác quá nhanh, vui lòng chờ trong giây lát".
  - *Gemini API mất kết nối*: Hệ thống tự động chuyển sang chế độ fallback cục bộ dựa trên từ điển lịch trình dựng sẵn (Zero-Downtime Fallback).

---

### 4.3. UC-03: Thuật Toán Gợi Ý Cá Nhân Hóa Dựa Trên Lịch Sử Tương Tác
* **Mã ca sử dụng**: `UC-03`
* **Tác nhân**: Khách hàng (`Customer`), Khách vãng lai (`Guest` qua Session ID).
* **Mô tả**: Tự động học sở thích của người dùng thông qua hành vi duyệt web và đề xuất danh sách tour hấp dẫn nhất.
* **Quy trình chấm điểm (Scoring Engine)**:
  1. Khi người dùng xem chi tiết tour: Ghi nhận sự kiện `VIEW` $
ightarrow$ Cộng **1 điểm**.
  2. Khi thêm tour vào giỏ hàng: Ghi nhận sự kiện `ADD_TO_CART` $
ightarrow$ Cộng **3 điểm**.
  3. Khi đặt vé thành công: Ghi nhận sự kiện `BOOK` $
ightarrow$ Cộng **5 điểm**.
  4. `RecommendationService` gom nhóm các tương tác trong 30 ngày gần nhất, xác định Top 2 danh mục tour có tổng điểm cao nhất.
  5. Truy vấn các tour nổi bật trong danh mục đó, loại bỏ các tour khách đã thanh toán, sắp xếp giảm dần theo điểm đánh giá và hiển thị tại widget *"Gợi ý dành riêng cho bạn"*.

---

### 4.4. UC-04: Quản Lý Giỏ Hàng & Danh Sách Yêu Thích Phiên Làm Việc
* **Mã ca sử dụng**: `UC-04`
* **Tác nhân**: Khách vãng lai (`Guest`), Khách hàng (`Customer`).
* **Mô tả**: Quản lý các tour dự định đặt, lưu trữ tạm thời trong Session/LocalStorage đối với khách vãng lai và tự động đồng bộ vào CSDL khi khách hàng đăng nhập.
* **Luồng sự kiện chính**:
  1. Người dùng nhấp "Thêm vào giỏ hàng" hoặc "Lưu yêu thích".
  2. Nếu chưa đăng nhập: Trạng thái được lưu trong `localStorage` qua React Context.
  3. Khi người dùng đăng nhập thành công: `AuthContext` kích hoạt hàm đồng bộ (Cart Merge Sync), đọc danh sách giỏ hàng tạm và gửi request `POST /api/cart/sync` để lưu vĩnh viễn vào tài khoản người dùng trên Server.
  4. Người dùng có thể điều chỉnh số lượng khách, xóa mục khỏi giỏ hoặc chuyển tiếp đến bước Thanh toán.

---

### 4.5. UC-05: Đặt Tour Cá Nhân B2C & Thanh Toán Động VietQR NAPAS 247
* **Mã ca sử dụng**: `UC-05`
* **Tác nhân**: Khách hàng cá nhân (`Customer`).
* **Tiền điều kiện**: Đã đăng nhập, chọn tour có `available_seats > 0`.
* **Hậu điều kiện**: Đơn hàng được tạo với trạng thái `PENDING`, mã đơn hàng dạng `DH-2026...`, hiển thị mã VietQR động chuẩn NAPAS 247.
* **Luồng sự kiện chính**:
  1. Khách hàng chọn ngày khởi hành, số lượng vé người lớn/trẻ em, nhập thông tin liên hệ.
  2. Hệ thống kiểm tra hạng thẻ hội viên: Nếu là `GOLD` giảm 2%, `DIAMOND` giảm 5%, `VIP_PLATINUM` giảm 8%. Khách có thể nhập số điểm loyalty muốn dùng để giảm trừ trực tiếp.
  3. Khách hàng nhấn "Xác nhận đặt vé".
  4. Backend thực hiện giao dịch trong `@Transactional`:
     - Kiểm tra và khóa số chỗ khả dụng (`PESSIMISTIC_WRITE`).
     - Trừ `available_seats = available_seats - seats`.
     - Tạo bản ghi trong `orders` và `orderdetails`.
     - Sinh mã VietQR động chứa: STK ngân hàng, Tên chủ tài khoản, Số tiền chính xác, và Nội dung chuyển khoản duy nhất `DH2026...`.
  5. Giao diện mở màn hình thanh toán đếm ngược 15 phút kèm mã QR.
  6. Khách hàng quét mã thanh toán $
ightarrow$ Webhook/Đối soát nhận thông báo $
ightarrow$ Trạng thái chuyển thành `PAID`.
* **Luồng ngoại lệ**:
  - *Tour vừa hết chỗ*: Ném `IllegalStateException("Số chỗ còn lại không đủ đáp ứng yêu cầu")`, tự động rollback, thông báo khách hàng chọn ngày khác.

---

### 4.6. UC-06: Đặt Tour Đoàn Doanh Nghiệp B2B & Chiết Khấu Bậc Thang
* **Mã ca sử dụng**: `UC-06`
* **Tác nhân**: Khách hàng Doanh nghiệp / Tổ chức (`B2B Customer`).
* **Tiền điều kiện**: Người dùng doanh nghiệp đã đăng nhập, đặt đoàn số lượng khách $\ge 10$.
* **Hậu điều kiện**: Đơn hàng ghi nhận tỷ lệ chiết khấu, thông tin xuất hóa đơn đỏ VAT. Nếu vượt hạn mức chính sách công tác thì kích hoạt luồng phê duyệt cấp quản lý.
* **Luồng sự kiện chính**:
  1. Đại diện doanh nghiệp chọn tour và số lượng khách (ví dụ: 15 khách).
  2. Hệ thống áp dụng quy tắc chiết khấu bậc thang:
     - $10 \le 	ext{khách} \le 19$: Chiết khấu **5%**.
     - $	ext{khách} \ge 20$: Chiết khấu **10%**.
  3. Khách hàng nhập thông tin doanh nghiệp: Tên công ty, Mã số thuế, Địa chỉ xuất hóa đơn VAT.
  4. Hệ thống đối chiếu với `travel_policies`: Nếu tổng tiền vượt `require_approval_above` $
ightarrow$ Trạng thái đơn là `PENDING_APPROVAL`, tự động gửi yêu cầu vào bảng `approval_requests`.
  5. Nếu không vượt hạn mức: Cho phép thanh toán hoặc trừ trực tiếp vào hạn mức công nợ (`credit_limits`).

---

### 4.7. UC-07: Tra Cứu Lịch Sử Đơn Hàng & Hủy Đổi Vé Tự Động Tính Phí Hoàn Cọc
* **Mã ca sử dụng**: `UC-07`
* **Tác nhân**: Khách hàng (`Customer`), Khách doanh nghiệp (`B2B`).
* **Mô tả**: Xem danh sách các tour đã đặt, trạng thái thanh toán, vé điện tử và gửi yêu cầu hủy vé với tỷ lệ hoàn tiền tự động tính theo số ngày trước khởi hành.
* **Quy tắc hoàn hủy bậc thang**:
  - Hủy trước ngày khởi hành $\ge 15$ ngày: Phí hủy **10%**, hoàn tiền **90%**.
  - Hủy trước ngày khởi hành từ 7 đến 14 ngày: Phí hủy **30%**, hoàn tiền **70%**.
  - Hủy trước ngày khởi hành từ 3 đến 6 ngày: Phí hủy **50%**, hoàn tiền **50%**.
  - Hủy dưới 3 ngày: Phí hủy **100%**, hoàn tiền **0%**.
* **Luồng sự kiện chính**:
  1. Khách hàng vào mục "Lịch sử đơn hàng", chọn đơn hàng cần hủy và bấm "Yêu cầu hủy tour".
  2. Khách hàng nhập lý do hủy và thông tin tài khoản nhận tiền hoàn (Ngân hàng, Số tài khoản, Tên chủ thẻ).
  3. Hệ thống tính toán số tiền hoàn dựa trên công thức trên và hiển thị xác nhận.
  4. Khách hàng xác nhận $
ightarrow$ Cập nhật trạng thái đơn thành `CANCELLED`, hoàn trả số chỗ trống vào `available_seats` của tour.

---

### 4.8. UC-08: Phân Lập & Quản Lý Tour Riêng Của Nhà Cung Cấp (Provider Isolation)
* **Mã ca sử dụng**: `UC-08`
* **Tác nhân**: Nhà cung cấp dịch vụ (`PROVIDER`).
* **Mô tả**: Mỗi đối tác lữ hành chỉ được xem, chỉnh sửa hoặc cập nhật lịch trình của những tour do chính tài khoản đơn vị mình tạo ra (`provider_id = current_user_id`), tuyệt đối không được can thiệp vào tour của đối tác khác.
* **Luồng sự kiện chính**:
  1. Provider đăng nhập vào hệ thống, truy cập trang Quản lý Tour.
  2. Backend tự động chèn điều kiện lọc: `WHERE provider_id = :currentUserId`.
  3. Khi Provider gửi lệnh cập nhật tour (`PUT /api/provider/tours/{id}`):
     - `TourService` kiểm tra quyền sở hữu: `tour.getProvider().getId().equals(currentUser.getId())`.
     - Nếu không khớp: Ném `AccessDeniedException` (HTTP `403 Forbidden`).
     - Nếu khớp: Cho phép cập nhật giá, mô tả, lịch trình và số chỗ.

---

### 4.9. UC-09: Quản Trị Tour & Danh Mục với Cơ Chế Xóa An Toàn (Safe Delete)
* **Mã ca sử dụng**: `UC-09`
* **Tác nhân**: Quản trị viên (`ADMIN`).
* **Mô tả**: Ngăn chặn tuyệt đối việc xóa các Danh mục đang chứa Tour hoặc các Tour đã phát sinh đơn đặt vé của khách hàng, bảo vệ tính toàn vẹn tham chiếu CSDL.
* **Quy tắc kiểm soát**:
  - Không cho phép xóa Danh mục nếu `countByCategoryId(categoryId) > 0`.
  - Không cho phép xóa Tour nếu `orderDetailRepository.existsByTourId(tourId) == true`.
* **Luồng ngoại lệ khi vi phạm**:
  - Trả về mã lỗi HTTP `400 Bad Request` kèm thông điệp rõ ràng: *"Không thể xóa tour đã phát sinh đơn đặt chỗ của khách hàng"*.

---

### 4.10. UC-10: Đối Soát Thanh Toán, Duyệt Hoàn Tiền & Quản Trị Đơn Hàng
* **Mã ca sử dụng**: `UC-10`
* **Tác nhân**: Quản trị viên (`ADMIN`).
* **Mô tả**: Xem danh sách toàn bộ đơn hàng trên hệ thống, lọc theo trạng thái (`PENDING`, `CONFIRMED`, `PAID`, `CANCELLED`), xem thông tin chuyển khoản VietQR, duyệt yêu cầu hoàn tiền và cập nhật trạng thái đơn.

---

### 4.11. UC-11: Quản Trị Người Dùng, Cấp Phát Tài Khoản & Phân Quyền RBAC
* **Mã ca sử dụng**: `UC-11`
* **Tác nhân**: Quản trị viên (`ADMIN`).
* **Mô tả**: Quản lý danh sách người dùng, kích hoạt / khóa tài khoản (`is_active = 0/1`), điều chỉnh vai trò (`ROLE_CUSTOMER`, `ROLE_PROVIDER`, `ROLE_ADMIN`), đặt lại mật khẩu và thiết lập hạn mức tín dụng công nợ cho doanh nghiệp.

---

### 4.12. UC-12: Quản Trị Chính Sách Công Tác & Luồng Phê Duyệt Ngân Sách B2B
* **Mã ca sử dụng**: `UC-12`
* **Tác nhân**: Quản trị viên (`ADMIN`), Cấp Quản lý Doanh nghiệp (`Corporate Director/Manager`).
* **Mô tả**: Cấu hình chính sách công tác (`travel_policies`) cho từng doanh nghiệp: Hạn mức tối đa mỗi chuyến đi, số ngày đặt trước tối thiểu, ngưỡng yêu cầu phê duyệt. Nhận thông báo và phê duyệt yêu cầu đặt tour vượt hạn mức của nhân viên bằng 1-click qua Token bảo mật.

---

### 4.13. UC-13: Quản Lý Đội Xe, HDV & Liên Kết Vận Tải Bên Thứ 3
* **Mã ca sử dụng**: `UC-13`
* **Tác nhân**: Đối tác Lữ hành (`PROVIDER`), Quản trị viên (`ADMIN`).
* **Mô tả**: Lưu trữ tập trung thông tin liên lạc (SĐT, Email, số thẻ HDV / GPLX hạng E) trong `staff_guides` và thông tin phương tiện (biển số, số ghế, hotline điều xe) trong `fleet_vehicles`, phân biệt rõ chủ sở hữu là **Đối tác Lữ hành (`PARTNER`)** hay **Vận tải Bên Thứ 3 (`THIRD_PARTY`)** như Phương Trang / Thành Bưởi.

---

### 4.14. UC-14: Điều Phối Đa Xe – HDV – Bảo Hiểm Cho Đoàn Lớn & Giám Sát Google Maps
* **Mã ca sử dụng**: `UC-14`
* **Tác nhân**: Đối tác Lữ hành (`PROVIDER`), Quản trị viên (`ADMIN`), Doanh nghiệp (`B2B`).
* **Mô tả**: Khi hợp đồng đoàn lớn (`HD-DDMMYYYY-XXX`) được xác nhận, hệ thống phân bổ xe & HDV qua bảng `trip_dispatches` (quan hệ 1-N với `tour_orders`): đoàn `1–15` khách xếp xe 16 chỗ, `16–29` khách xếp Limousine 29 chỗ, `30–45` khách xếp Universe 45 chỗ, đoàn `≥50` khách tự động tách thành nhiều xe (VD: 2 xe Universe 45 chỗ + 1 HDV trưởng đoàn + HDV phụ theo từng xe) kèm mã bảo hiểm Bảo Việt / Chubb và theo dõi lộ trình trực tiếp qua Google Maps.

---

### 4.15. UC-15: Kế Toán & Đối Soát Dòng Tiền 3 Chủ Thể
* **Mã ca sử dụng**: `UC-15`
* **Tác nhân**: Quản trị viên (`ADMIN`), Đối tác Lữ hành (`PROVIDER`).
* **Mô tả**: Phân tách minh bạch 3 sổ hạch toán: (1) **Sổ Sàn Du Lịch Việt (`ADMIN`)** thu phí hoa hồng 5% (`TK 5113`), thuế GTGT 10% (`TK 3331`) và giữ cọc bảo chứng (`TK 3388`); (2) **Công nợ Đối tác Lữ hành (`PROVIDER`)** đối soát doanh thu thực nhận; (3) **Chi phí Vận tải Bên thứ 3 (12%) & Phí Bảo hiểm (1.5%)**. Tài khoản `PROVIDER` chỉ được xem sổ đối soát doanh thu của chính đối tác mình.

---

## 5. SƠ ĐỒ KIẾN TRÚC HỆ THỐNG PHÂN TẦNG ĐA LỚP

```mermaid
flowchart TD
    subgraph Tier1["TẦNG TRÌNH DUYỆT KHÁCH HÀNG (PRESENTATION TIER - REACT 18 SPA)"]
        direction LR
        UI_Comp["React 18 UI Components<br/>(Bento Shimmer, OTA Layout)"]
        UI_Router["React Router v6<br/>(Role-Based Route Guards)"]
        UI_State["Context State Hub<br/>(Auth, Cart, Wishlist Context)"]
        UI_Axios["Axios Client Pipeline<br/>(Auto JWT Bearer Interceptor)"]
        UI_Comp --- UI_Router --- UI_State --- UI_Axios
    end

    subgraph Tier2["TẦNG TRUYỀN THÔNG & BẢO VỆ PHÒNG THỦ (GATEWAY & SECURITY TIER)"]
        direction LR
        GW_RateLimit["RateLimitingFilter<br/>(Sliding Window IP Defense)"]
        GW_JwtFilter["JwtAuthenticationFilter<br/>(Token Validation & Context)"]
        GW_Security["Spring Security 6<br/>(CORS, CSRF, Method Security)"]
        GW_RateLimit --- GW_JwtFilter --- GW_Security
    end

    subgraph Tier3["TẦNG XỬ LÝ NGHIỆP VỤ CỐT LÕI (APPLICATION & BUSINESS LOGIC TIER)"]
        direction LR
        BL_REST["REST Controllers Cluster<br/>(Tour, Order, Admin, B2B, AI)"]
        BL_Exception["GlobalExceptionHandler<br/>(Standardized Error DTO)"]
        BL_Services["Core Business Services<br/>(Booking, Policy, Recommendation)"]
        BL_Cache["Spring Cache In-Memory<br/>(@Cacheable, @CacheEvict TTL)"]
        BL_REST --- BL_Exception --- BL_Services --- BL_Cache
    end

    subgraph Tier4["TẦNG DỮ LIỆU & DỊCH VỤ TÍCH HỢP NGOÀI (PERSISTENCE & EXTERNAL TIER)"]
        direction LR
        DB_JPA["Spring Data JPA Repositories<br/>(Pessimistic Lock, Query Tuning)"]
        DB_RDBMS[("MariaDB 10.6+ / MySQL 8.0+<br/>(InnoDB, ACID, 14 Tables)")]
        EXT_PAY["Cổng Thanh Toán VietQR / VNPAY<br/>(Dynamic QR Code Generation)"]
        EXT_AI["Google Gemini 1.5 Flash AI API<br/>(RAG Semantic Vector Inference)"]
        DB_JPA --- DB_RDBMS --- EXT_PAY --- EXT_AI
    end

    Tier1 ==>|HTTPS REST API Calls / JSON Payloads| Tier2
    Tier2 ==>|Authorized & Rate-Checked Requests| Tier3
    Tier3 ==>|Transactional Operations & External Inference| Tier4
```

---


### 5.2. Sơ đồ Triển khai Hệ thống (System Deployment Diagram)

```mermaid
flowchart TD
    subgraph ClientDevice["1. MÔI TRƯỜNG NGƯỜI DÙNG (CLIENT DESKTOP / LAPTOP)"]
        Browser["Trình duyệt Web Hiện đại (Chrome, Edge, Firefox, Safari)<br/>Màn hình PC/Laptop: 1366x768 đến 1920x1080"]
    end

    subgraph WebServerHost["2. MÁY CHỦ ỨNG DỤNG (DOCKER / CLOUD VM HOST)"]
        direction TB
        subgraph WebTier["Tầng Giao Diện & Proxy"]
            Nginx["Nginx Reverse Proxy / Vite Server (Port 80/443/3000)<br/>Giao thức: HTTPS / TLS 1.3"]
            SPA["React 18 Single Page Application<br/>(HTML5, CSS3, Tailwind, JS Bundle)"]
        end

        subgraph AppTier["Tầng Ứng Dụng Backend"]
            Tomcat["Apache Tomcat 10.1 Embedded Server (Port 8080)"]
            SpringBoot["Spring Boot 3.5.6 Application<br/>(Java 17 LTS, Spring Security 6, JPA)"]
        end

        subgraph DataTier["Tầng Cơ Sở Dữ Liệu"]
            MariaDB[("MariaDB 10.6+ / MySQL 8.0+<br/>(InnoDB Engine, Port 3306, utf8mb4)")]
        end
    end

    subgraph ExternalCloud["3. DỊCH VỤ ĐÁM MÂY TÍCH HỢP NGOÀI (EXTERNAL SERVICES)"]
        GeminiAPI["Google Gemini 1.5 Flash API<br/>(AI Semantic & Itinerary Generation)"]
        VietQRAPI["Cổng Chuyển Mạch Tài Chính VietQR<br/>(NAPAS 247 Dynamic QR API)"]
    end

    Browser ==>|HTTPS Requests / JSON| Nginx
    Nginx --- SPA
    Nginx ==>|Reverse Proxy: /api/*| Tomcat
    Tomcat --- SpringBoot
    SpringBoot ==>|JDBC / HikariCP Pool| MariaDB
    SpringBoot -.->|HTTPS SDK Calls| GeminiAPI
    SpringBoot -.->|HTTPS REST Webhook| VietQRAPI
```

---

## 6. SƠ ĐỒ THỰC THỂ QUAN HỆ TOÀN DIỆN (ERD 14 BẢNG CHUẨN 3NF)

```mermaid
erDiagram
    CATEGORIES ||--o{ TOURS : "classifies"
    USERS ||--o{ TOURS : "creates_and_manages"
    USERS ||--o{ ORDERS : "places"
    ORDERS ||--o{ ORDERDETAILS : "contains"
    TOURS ||--o{ ORDERDETAILS : "referenced_in"
    USERS ||--o{ USER_ACTIVITY_HISTORY : "generates"
    TOURS ||--o{ USER_ACTIVITY_HISTORY : "tracked_in"
    USERS ||--o{ PASSWORD_RESET_TOKENS : "requests"
    
    COMPANIES ||--o{ CORPORATE_USERS : "employs"
    USERS ||--o| CORPORATE_USERS : "links_to"
    COMPANIES ||--o{ TRAVEL_POLICIES : "defines"
    COMPANIES ||--o| CREDIT_LIMITS : "has"
    COMPANIES ||--o{ CORPORATE_BOOKINGS : "books"
    TOURS ||--o{ CORPORATE_BOOKINGS : "booked_in"
    CORPORATE_USERS ||--o{ CORPORATE_BOOKINGS : "initiates"
    CORPORATE_BOOKINGS ||--o{ APPROVAL_REQUESTS : "triggers"
    COMPANIES ||--o{ APPROVAL_REQUESTS : "reviews"

    CATEGORIES {
        int category_id PK
        string category_name
        string description
        string image_url
        string status
    }

    USERS {
        int user_id PK
        string username UK
        string password "BCrypt Hash"
        string email UK
        string full_name
        string role "ADMIN, CUSTOMER, PROVIDER"
        string phone
        string address
        tinyint is_active
        string membership_tier "STANDARD, GOLD, DIAMOND, VIP_PLATINUM"
        int loyalty_points
        decimal total_spent
        datetime created_at
    }

    TOURS {
        int tour_id PK
        int category_id FK
        int provider_id FK
        string tour_name
        longtext description
        decimal price
        decimal original_price
        int duration
        string departure_location
        string vehicle
        int hotel_star
        string badge
        longtext highlights "JSON"
        longtext itinerary "JSON"
        string image_url
        int available_seats
        date start_date
        date end_date
        string status
        decimal rating
        datetime created_at
    }

    ORDERS {
        int order_id PK
        int user_id FK
        string order_code UK
        datetime order_date
        decimal total_amount
        string status "PENDING, CONFIRMED, PAID, CANCELLED"
        string contact_name
        string contact_phone
        string contact_email
        string notes
        tinyint is_b2b
        int discount_percent
        string payment_method "VIETQR, VNPAY, MOMO, CASH"
        string payment_status "PAID, UNPAID, REFUNDED"
        string payment_transaction_id
        decimal cancellation_fee
        decimal refund_amount
    }

    ORDERDETAILS {
        int order_detail_id PK
        int order_id FK
        int tour_id FK
        int quantity
        decimal unit_price
    }

    USER_ACTIVITY_HISTORY {
        bigint id PK
        int user_id FK
        string session_id
        int tour_id FK
        string activity_type "VIEW, ADD_TO_CART, BOOK"
        int score
        datetime created_at
    }

    COMPANIES {
        bigint company_id PK
        string company_name
        string tax_code UK
        string email_domain
        string registered_address
        string industry
        string company_size
        string kyb_status
        string payment_method "CREDIT_LINE"
        string billing_email
        tinyint is_active
    }

    CORPORATE_USERS {
        bigint corp_user_id PK
        int user_id FK
        bigint company_id FK
        string corp_role "DIRECTOR, MANAGER, EMPLOYEE"
        string employee_grade
        string department
        tinyint is_active
    }

    TRAVEL_POLICIES {
        bigint policy_id PK
        bigint company_id FK
        string policy_name
        decimal max_amount_per_trip
        int advance_booking_days_min
        decimal require_approval_above
    }

    CREDIT_LIMITS {
        bigint credit_id PK
        bigint company_id FK
        decimal credit_limit
        decimal used_credit
        string account_status "ACTIVE, LOCKED"
    }

    CORPORATE_BOOKINGS {
        bigint booking_id PK
        string booking_code UK
        bigint company_id FK
        bigint booker_corp_user_id FK
        int tour_id FK
        int passenger_count
        decimal total_amount
        string booking_status "CONFIRMED, PENDING_APPROVAL"
        string payment_status
    }

    APPROVAL_REQUESTS {
        bigint approval_id PK
        string approval_code UK
        bigint company_id FK
        bigint booking_id FK
        decimal booking_amount
        decimal exceeded_amount
        string approval_token UK
        string status "PENDING, APPROVED, REJECTED"
    }

    PASSWORD_RESET_TOKENS {
        bigint id PK
        int user_id FK
        string token_hash
        datetime expires_at
        tinyint is_used
    }
```

---

## 7. HỆ THỐNG SƠ ĐỒ TUẦN TỰ NGHIỆP VỤ CỐT LÕI (10 SEQUENCE DIAGRAMS)

### 7.1. Sơ đồ Tuần tự 1: Đăng Nhập & Xác Thực JWT Bearer Token

```mermaid
sequenceDiagram
    autonumber
    actor User as : NguoiDung
    participant Client as : ReactSPA
    participant Filter as : RateLimitingFilter
    participant AuthCtrl as : AuthController
    participant SecMgr as : AuthenticationManager
    participant DB as : MariaDB

    User->>Client: 1: nhapThongTinDangNhap(username, password)
    activate Client
    Client->>Filter: 2: POST /api/auth/login
    activate Filter
    Filter->>Filter: 2.1: checkIpRateLimit()

    alt [IP vuot nguong >= 15 req/phut]
        Filter-->>Client: 2.2: HTTP 429 Too Many Requests
        Client-->>User: 2.3: hienThiThongBaoChanTamThoi()
    else [else: Hop le]
        Filter->>AuthCtrl: 3: forwardRequest()
        activate AuthCtrl
        AuthCtrl->>SecMgr: 3.1: authenticate(token)
        activate SecMgr
        SecMgr->>DB: 3.1.1: findByUsername(username)
        activate DB
        DB-->>SecMgr: return UserEntity
        deactivate DB
        alt [BCrypt khop & Active]
            SecMgr-->>AuthCtrl: return Authentication
            AuthCtrl-->>Client: 3.2: HTTP 200 OK {userProfile, sessionCookie}
            Client-->>User: 3.3: dieuHuongTheoVaiTro()
        else [else: Sai mat khau / Bi khoa]
            SecMgr-->>AuthCtrl: throw BadCredentialsException
            AuthCtrl-->>Client: 3.4: HTTP 401 Unauthorized
            Client-->>User: 3.5: hienThiThongBaoLoi()
        end
        deactivate SecMgr
        deactivate AuthCtrl
    end
    deactivate Filter
    deactivate Client
```

---

### 7.2. Sơ đồ Tuần tự 2: Tra Cứu & Tìm Kiếm Tour Đa Tiêu Chí kết hợp Hybrid Search

```mermaid
sequenceDiagram
    autonumber
    actor Customer as Du Khách
    participant Client as React SPA (CatalogPage)
    participant Ctrl as TourController
    participant Svc as TourService
    participant Cache as Spring Cache
    participant Repo as TourRepository
    participant DB as MariaDB (tours)

    Customer->>Client: Chọn địa điểm "Đà Lạt", Giá < 3.000.000đ, Thời gian "3N2Đ"
    Client->>Ctrl: GET /api/tours/search?loc=DaLat&maxPrice=3000000&duration=3
    Ctrl->>Svc: searchTours(filterParams)
    Svc->>Cache: Kiểm tra key cache "tours::DaLat_3M_3D"
    alt Có trong Cache (Cache Hit)
        Cache-->>Svc: Trả về danh sách kết quả ngay lập tức
    else Không có trong Cache (Cache Miss)
        Svc->>Repo: findAll(TourSpecification, PageRequest)
        Repo->>DB: SELECT * FROM tours WHERE departure_location LIKE ... AND price <= ...
        DB-->>Repo: Danh sách bản ghi tour
        Repo-->>Svc: Page<Tour>
        Svc->>Cache: Ghi kết quả vào Cache
    end
    Svc-->>Ctrl: Page<TourResponseDTO>
    Ctrl-->>Client: HTTP 200 OK (JSON Array)
    Client-->>Customer: Hiển thị danh sách thẻ Tour dạng Bento Grid
```

---

### 7.3. Sơ đồ Tuần tự 3: Đặt Tour B2C, Khóa Chỗ Chống Âm (`PESSIMISTIC_WRITE`) & Sinh Mã VietQR Động

```mermaid
sequenceDiagram
    autonumber
    actor Customer as Khách Hàng (Customer)
    participant Client as React SPA (Checkout)
    participant Ctrl as OrderController
    participant Svc as OrderService
    participant TourRepo as TourRepository
    participant OrderRepo as OrderRepository
    participant VietQRSvc as VietQRService
    participant DB as MariaDB CSDL

    Customer->>Client: Chọn ngày, đặt 3 vé, chọn thanh toán VietQR
    Client->>Ctrl: POST /api/orders (OrderRequestDTO: tourId=1, seats=3)
    Ctrl->>Svc: createOrder(userId, request)
    activate Svc
    
    Note over Svc, TourRepo: Bắt đầu @Transactional với Khóa Bi Quan
    Svc->>TourRepo: findByIdForUpdate(tourId)
    TourRepo->>DB: SELECT * FROM tours WHERE tour_id = 1 FOR UPDATE
    DB-->>TourRepo: Khóa dòng Tour (available_seats = 5)
    
    Svc->>Svc: Kiểm tra (5 >= 3) -> Đủ chỗ
    Svc->>Svc: Trừ tồn kho: available_seats = 5 - 3 = 2
    Svc->>TourRepo: save(tour)
    TourRepo->>DB: UPDATE tours SET available_seats = 2 WHERE tour_id = 1
    
    Svc->>Svc: Tính tiền: 3 * 4.890.000 = 14.670.000đ (Trừ chiết khấu thẻ Loyalty)
    Svc->>OrderRepo: save(order & details)
    OrderRepo->>DB: INSERT INTO orders & orderdetails (Status: PENDING)
    
    Svc->>VietQRSvc: generateDynamicQR(orderCode, totalAmount)
    VietQRSvc-->>Svc: QR Data URL (Chuẩn NAPAS 247)
    deactivate Svc
    
    Svc-->>Ctrl: OrderResponse (Mã: DH20261001, VietQR Image URL)
    Ctrl-->>Client: HTTP 201 Created
    Client-->>Customer: Hiển thị màn hình quét mã VietQR và đếm ngược 15 phút
```

---

### 7.4. Sơ đồ Tuần tự 4: Xử Lý Callback / Webhook Thanh Toán Thành Công & Cập Nhật Tự Động

```mermaid
sequenceDiagram
    autonumber
    actor Bank as Ngân Hàng / Khách Hàng
    participant Client as Trình Duyệt Khách Hàng
    participant WebhookCtrl as PaymentWebhookController
    participant OrderSvc as OrderService
    participant UserSvc as UserService
    participant DB as MariaDB CSDL

    Bank->>WebhookCtrl: POST /api/payment/vietqr-callback {orderCode: "DH20261001", amount: 14670000, txnId: "TXN9988"}
    WebhookCtrl->>OrderSvc: handlePaymentSuccess(orderCode, txnId)
    activate OrderSvc
    OrderSvc->>DB: SELECT * FROM orders WHERE order_code = 'DH20261001'
    DB-->>OrderSvc: Order Record (status: PENDING)
    OrderSvc->>DB: UPDATE orders SET status = 'PAID', payment_status = 'PAID', txn_id = 'TXN9988'
    OrderSvc->>UserSvc: addLoyaltyPoints(userId, 14670000)
    UserSvc->>DB: UPDATE users SET loyalty_points = loyalty_points + 146, total_spent = total_spent + 14670000
    deactivate OrderSvc
    WebhookCtrl-->>Bank: HTTP 200 OK {status: "SUCCESS"}
    
    Client->>OrderSvc: Polling / SSE: GET /api/orders/status/DH20261001
    OrderSvc-->>Client: Status = 'PAID'
    Client-->>Client: Phát hiệu ứng pháo hoa chúc mừng
    Client-->>Bank: Hiển thị "Thanh toán thành công! Vé điện tử đã gửi về email."
```

---

### 7.5. Sơ đồ Tuần tự 5: Đặt Tour Đoàn B2B & Chiết Khấu Bậc Thang Tự Động

```mermaid
sequenceDiagram
    autonumber
    actor B2BUser as Đại Diện Doanh Nghiệp (B2B)
    participant Client as React SPA (B2B Portal)
    participant Ctrl as B2BBookingController
    participant Svc as CorporateBookingService
    participant PolicySvc as TravelPolicyService
    participant DB as MariaDB CSDL

    B2BUser->>Client: Chọn tour đoàn 25 khách, nhập MST công ty FPT
    Client->>Ctrl: POST /api/b2b/bookings {tourId: 2, pax: 25, companyId: 1}
    Ctrl->>Svc: processCorporateBooking(request)
    activate Svc
    Svc->>Svc: calculateTierDiscount(25) -> Áp dụng chiết khấu 10%
    Svc->>PolicySvc: validatePolicy(companyId, totalAmount)
    PolicySvc->>DB: SELECT * FROM travel_policies WHERE company_id = 1
    DB-->>PolicySvc: Policy (max_amount: 50.000.000, require_approval_above: 20.000.000)
    
    alt Tổng tiền > 20.000.000đ (Cần phê duyệt)
        Svc->>DB: INSERT INTO corporate_bookings (status: 'PENDING_APPROVAL')
        Svc->>DB: INSERT INTO approval_requests (approval_token: 'TOKEN_XYZ', status: 'PENDING')
        Svc-->>Ctrl: Response (Cần Giám đốc phê duyệt)
        Ctrl-->>Client: Thông báo: Đơn hàng đã gửi tới Giám đốc phê duyệt
    else Tổng tiền hợp lệ (Tự động duyệt)
        Svc->>DB: INSERT INTO corporate_bookings (status: 'CONFIRMED')
        Svc->>DB: UPDATE credit_limits SET used_credit = used_credit + total
        Svc-->>Ctrl: Response (Đã xác nhận & trừ hạn mức công nợ)
        Ctrl-->>Client: Đặt tour đoàn thành công
    end
    deactivate Svc
```

---

### 7.6. Sơ đồ Tuần tự 6: Luồng Phê Duyệt Ngân Sách Công Tác B2B qua Approval Token

```mermaid
sequenceDiagram
    autonumber
    actor Director as Giám Đốc Doanh Nghiệp
    participant Client as B2B Manager Portal
    participant Ctrl as ApprovalController
    participant Svc as ApprovalService
    participant CreditSvc as CreditLimitService
    participant DB as MariaDB CSDL

    Director->>Client: Nhấp liên kết duyệt đơn trong Email hoặc Dashboard (token: 'TOKEN_XYZ')
    Client->>Ctrl: POST /api/b2b/approvals/resolve {token: 'TOKEN_XYZ', decision: 'APPROVE'}
    Ctrl->>Svc: resolveApproval(token, decision)
    activate Svc
    Svc->>DB: SELECT * FROM approval_requests WHERE approval_token = ?
    DB-->>Svc: Request Record (Status: PENDING, BookingId: 10)
    Svc->>CreditSvc: checkCreditAvailability(companyId, bookingAmount)
    CreditSvc->>DB: SELECT (credit_limit - used_credit) FROM credit_limits
    DB-->>CreditSvc: Khả dụng > bookingAmount
    
    Svc->>DB: UPDATE approval_requests SET status = 'APPROVED', resolved_at = NOW()
    Svc->>DB: UPDATE corporate_bookings SET booking_status = 'CONFIRMED'
    Svc->>CreditSvc: deductCredit(companyId, bookingAmount)
    CreditSvc->>DB: UPDATE credit_limits SET used_credit = used_credit + bookingAmount
    deactivate Svc
    Svc-->>Ctrl: Phê duyệt thành công
    Ctrl-->>Client: HTTP 200 OK
    Client-->>Director: Hiển thị thông báo: "Đơn hàng đã được phê duyệt và xuất vé thành công!"
```

---

### 7.7. Sơ đồ Tuần tự 7: Hủy Đơn Hàng & Tính Phí Phạt Hoàn Cọc Tự Động Theo Số Ngày

```mermaid
sequenceDiagram
    autonumber
    actor Customer as Khách Hàng
    participant Client as React SPA (MyOrders)
    participant Ctrl as OrderController
    participant Svc as OrderCancellationService
    participant TourRepo as TourRepository
    participant DB as MariaDB CSDL

    Customer->>Client: Bấm "Hủy vé" đơn hàng #DH101, nhập STK hoàn tiền
    Client->>Ctrl: POST /api/orders/101/cancel {reason: "Thay đổi lịch", bank: "VCB", acc: "0011..."}
    Ctrl->>Svc: cancelOrder(orderId, request)
    activate Svc
    Svc->>DB: SELECT o.*, t.start_date, od.quantity FROM orders o JOIN ...
    DB-->>Svc: Đơn hàng hợp lệ (Ngày đi: 2026-12-25, Hôm nay: 2026-12-10 -> Cách 15 ngày)
    
    Svc->>Svc: calculateCancellationFee(days=15) -> Phí 10%, Hoàn tiền 90%
    Svc->>Svc: refundAmount = totalAmount * 0.9
    Svc->>DB: UPDATE orders SET status = 'CANCELLED', cancellation_fee_percent = 10, refund_amount = refundAmount
    
    Svc->>TourRepo: returnSeats(tourId, quantity)
    TourRepo->>DB: UPDATE tours SET available_seats = available_seats + quantity WHERE tour_id = ?
    deactivate Svc
    Svc-->>Ctrl: CancellationResultDTO (Hoàn tiền 90%, ghế đã hoàn trả)
    Ctrl-->>Client: HTTP 200 OK
    Client-->>Customer: Hiển thị biên lai hủy tour: "Hủy vé thành công, tiền hoàn sẽ gửi về STK trong 24h"
```

---

### 7.8. Sơ đồ Tuần tự 8: Gợi Ý Tour Cá Nhân Hóa Dựa Trên Lịch Sử Hoạt Động (Activity Scoring)

```mermaid
sequenceDiagram
    autonumber
    actor User as Khách Hàng / Khách Vãng Lai
    participant Client as React SPA (TourDetailPage)
    participant ActCtrl as ActivityController
    participant RecoSvc as RecommendationService
    participant DB as MariaDB (user_activity_history)
    participant TourRepo as TourRepository

    User->>Client: Xem chi tiết Tour Đà Lạt 3N2Đ (ID: 5)
    Client->>ActCtrl: POST /api/activity/log {tourId: 5, action: "VIEW"}
    ActCtrl->>DB: INSERT INTO user_activity_history (tour_id=5, activity_type='VIEW', score=1)
    
    Note over Client, RecoSvc: Khách quay lại Trang Chủ
    Client->>RecoSvc: GET /api/tours/recommendations
    activate RecoSvc
    RecoSvc->>DB: Lấy lịch sử tương tác gần nhất của User/Session
    DB-->>RecoSvc: Danh sách hoạt động (VIEW=1, CART=3, BOOK=5)
    RecoSvc->>RecoSvc: Tổng hợp điểm số theo từng Category (Ví dụ: Category 1 "Nghỉ Dưỡng" đạt 14 điểm)
    RecoSvc->>TourRepo: Truy vấn Top tour thuộc Category 1 có rating >= 4.7
    TourRepo-->>RecoSvc: Danh sách các tour gợi ý tương thích
    deactivate RecoSvc
    RecoSvc-->>Client: Top 4 Tour gợi ý xuất sắc nhất
    Client-->>User: Hiển thị widget "Gợi Ý Dành Riêng Cho Bạn"
```

---

### 7.9. Sơ đồ Tuần tự 9: Trợ Lý Ảo Du Lịch AI Gemini & Bộ Lọc Giới Hạn Tần Suất (Rate Limiter)

```mermaid
sequenceDiagram
    autonumber
    actor ClientApp as Người Dùng / Kẻ Tấn Công
    participant Filter as RateLimitingFilter
    participant AiCtrl as AiAssistantController
    participant RagSvc as RagContextService
    participant GeminiClient as GoogleGeminiClient
    participant DB as MariaDB (tours)

    ClientApp->>Filter: POST /api/ai/chat {message: "Tìm tour biển cho gia đình 4 người"}
    activate Filter
    Filter->>Filter: Kiểm tra IP trong Sliding Window 1 phút
    alt Vượt quá 30 req/phút
        Filter-->>ClientApp: HTTP 429 Too Many Requests ("Thao tác quá nhanh, vui lòng chờ!")
    else Hợp lệ (< 30 req/phút)
        Filter->>AiCtrl: Chuyển tiếp Request
        activate AiCtrl
        AiCtrl->>RagSvc: retrieveTourContext("tour biển gia đình")
        RagSvc->>DB: Tìm kiếm ngữ nghĩa danh sách tour biển đảo có sẵn
        DB-->>RagSvc: Danh sách 3 tour Phú Quốc, Nha Trang
        RagSvc-->>AiCtrl: Context Strings (Tên, giá, điểm nổi bật)
        
        AiCtrl->>GeminiClient: generateContent(SystemPrompt + Context + UserQuestion)
        GeminiClient-->>AiCtrl: Lời khuyên chi tiết & Lịch trình đề xuất
        AiCtrl-->>ClientApp: HTTP 200 OK {reply: "Chào bạn, với gia đình 4 người..."}
        deactivate AiCtrl
    end
    deactivate Filter
```

---

### 7.10. Sơ đồ Tuần tự 10: Cơ Chế Kiểm Soát Ràng Buộc Xóa An Toàn (Safe Delete Integrity)

```mermaid
sequenceDiagram
    autonumber
    actor Admin as Quản Trị Viên (Admin)
    participant Client as React SPA (AdminPortal)
    participant Ctrl as AdminTourController
    participant Svc as TourService
    participant OrderDetailRepo as OrderDetailRepository
    participant ActivityRepo as UserActivityHistoryRepository
    participant TourRepo as TourRepository
    participant Cache as Spring Cache

    Admin->>Client: Nhấn nút "Xóa Tour" (Tour ID = 10)
    Client->>Ctrl: DELETE /api/admin/tours/10
    Ctrl->>Svc: deleteTour(10)
    activate Svc
    Svc->>OrderDetailRepo: existsByTourId(10)
    OrderDetailRepo-->>Svc: true (Tour đã có đơn đặt chỗ trong quá khứ)
    
    alt Trường hợp 1: Tour đã phát sinh đơn hàng
        Svc-->>Ctrl: Throw IllegalStateException("Không thể xóa tour đã phát sinh đơn đặt chỗ của khách hàng")
        Ctrl-->>Client: HTTP 400 Bad Request {message: "Chặn xóa an toàn! Tour đã có đơn hàng."}
        Client-->>Admin: Hiển thị cảnh báo đỏ bảo vệ an toàn toàn vẹn dữ liệu
    else Trường hợp 2: Tour mới tạo chưa có đơn hàng
        Svc->>ActivityRepo: deleteByTourId(10) (Dọn sạch log tham chiếu)
        Svc->>TourRepo: deleteById(10)
        Svc->>Cache: @CacheEvict(value = "tour", key = 10)
        Svc-->>Ctrl: Xóa thành công
        Ctrl-->>Client: HTTP 200 OK
        Client-->>Admin: Cập nhật danh sách: Tour đã được xóa an toàn khỏi hệ thống!
    end
    deactivate Svc
```

---

## 8. HỆ THỐNG SƠ ĐỒ HOẠT ĐỘNG NGHIỆP VỤ (4 ACTIVITY DIAGRAMS)

### 8.1. Sơ đồ Hoạt động: Quy trình Đặt Tour B2C & Thanh toán VietQR

```mermaid
flowchart TD
    Start([Bắt đầu]) --> Step1[Khách hàng chọn Tour & Số lượng vé]
    Step1 --> Step2[Hệ thống kiểm tra tồn kho chỗ available_seats]
    Step2 --> CondSeats{Đủ số chỗ?}
    
    CondSeats -- Không --> EndErr[Hiển thị thông báo Tour không đủ chỗ] --> Finish([Kết thúc])
    CondSeats -- Có --> Step3[Áp dụng giảm giá Loyalty & Điểm thưởng]
    Step3 --> Step4[Khóa dòng Tour FOR UPDATE & Trừ chỗ]
    Step4 --> Step5[Tạo đơn hàng trạng thái PENDING]
    Step5 --> Step6[Tạo mã động VietQR chuẩn NAPAS 247]
    Step6 --> Step7[Khách quét mã chuyển khoản ngân hàng]
    Step7 --> CondPay{Ngân hàng báo tiền về?}
    
    CondPay -- Hết hạn 15p --> StepRollback[Hủy đơn PENDING & Hoàn lại chỗ trống] --> Finish
    CondPay -- Thành công --> Step8[Cập nhật trạng thái PAID]
    Step8 --> Step9[Cộng điểm tích lũy Loyalty Points cho User]
    Step9 --> Step10[Gửi vé điện tử qua Email] --> Finish
```

---

### 8.2. Sơ đồ Hoạt động: Quy trình Đặt Tour B2B & Phê duyệt Hạn mức Công tác

```mermaid
flowchart TD
    StartB2B([Bắt đầu]) --> B2B1[Nhân viên B2B chọn Tour đoàn >= 10 khách]
    B2B1 --> B2B2[Hệ thống tự động chiết khấu 5% - 10%]
    B2B2 --> B2B3[Đối chiếu Travel Policy của Công ty]
    B2B3 --> B2BCheck{Tổng tiền vượt hạn mức tự duyệt?}
    
    B2BCheck -- Không --> B2BDirect[Tạo đơn CONFIRMED & Trừ vào hạn mức công nợ Credit Line] --> B2BEnd([Kết thúc])
    B2BCheck -- Có --> B2BReq[Tạo đơn PENDING_APPROVAL & Sinh Approval Token]
    B2BReq --> B2BNotify[Gửi thông báo duyệt tới Giám đốc]
    B2BNotify --> B2BDecide{Giám đốc phê duyệt?}
    
    B2BDecide -- Từ chối --> B2BReject[Hủy đơn & Gửi lý do từ chối cho nhân viên] --> B2BEnd
    B2BDecide -- Đồng ý --> B2BApprove[Cập nhật đơn CONFIRMED & Trừ hạn mức Credit Line] --> B2BEnd
```

---

### 8.3. Sơ đồ Hoạt động: Quy trình Hủy Tour & Hoàn Tiền Tự Động

```mermaid
flowchart TD
    StartCancel([Bắt đầu]) --> C1[Khách hàng chọn Đơn hàng cần hủy]
    C1 --> C2[Tính số ngày còn lại đến ngày khởi hành]
    C2 --> C3{Số ngày còn lại?}
    
    C3 -- ">= 15 ngày" --> P1[Phí hủy 10% - Hoàn 90%]
    C3 -- "7 đến 14 ngày" --> P2[Phí hủy 30% - Hoàn 70%]
    C3 -- "3 đến 6 ngày" --> P3[Phí hủy 50% - Hoàn 50%]
    C3 -- "< 3 ngày" --> P4[Phí hủy 100% - Không hoàn tiền]
    
    P1 --> C4[Khách hàng xác nhận mức hoàn tiền & Nhập STK]
    P2 --> C4
    P3 --> C4
    P4 --> C4
    
    C4 --> C5[Cập nhật đơn CANCELLED]
    C5 --> C6[Hoàn trả số chỗ vào available_seats của Tour]
    C6 --> C7[Ghi nhận lệnh hoàn tiền tự động] --> EndCancel([Hoàn tất])
```

---

### 8.4. Sơ đồ Hoạt động: Quy trình Kiểm soát Xóa An toàn (Safe Delete)

```mermaid
flowchart TD
    StartSD([Bắt đầu]) --> SD1[Admin gửi lệnh xóa Danh mục hoặc Tour]
    SD1 --> SDCondType{Đối tượng xóa?}
    
    SDCondType -- Danh mục --> SDCat[Đếm số tour: countByCategoryId]
    SDCat --> SDCatCheck{Số tour == 0?}
    SDCatCheck -- Sai --> SDErrCat[Chặn xóa! Báo lỗi danh mục vẫn còn tour] --> EndSD([Kết thúc])
    SDCatCheck -- Đúng --> SDOkCat[Xóa danh mục & Xóa cache] --> EndSD
    
    SDCondType -- Tour --> SDTour[Kiểm tra đơn hàng: existsByTourId]
    SDTour --> SDTourCheck{Đã có đơn hàng?}
    SDTourCheck -- Có --> SDErrTour[Chặn xóa! Báo lỗi tour đã phát sinh đơn đặt vé] --> EndSD
    SDTourCheck -- Không --> SDOkTour[Dọn dẹp log user_activity_history, xóa Tour & Xóa cache] --> EndSD
```

---


### 8.5. Sơ đồ Trạng thái Vòng đời Đơn hàng (Order State Machine Diagram)

```mermaid
stateDiagram-v2
    [*] --> PENDING : Khách hàng bấm Đặt vé
    [*] --> PENDING_APPROVAL : Khách B2B đặt tour vượt hạn mức
    
    PENDING --> PAID : Quét VietQR thành công trong 15 phút
    PENDING --> CANCELLED : Hết hạn 15 phút không thanh toán
    
    PENDING_APPROVAL --> CONFIRMED : Giám đốc phê duyệt qua Approval Token
    PENDING_APPROVAL --> REJECTED : Giám đốc từ chối phê duyệt
    REJECTED --> CANCELLED : Đơn tự động hủy
    
    PAID --> CONFIRMED : Hệ thống tự động xuất vé điện tử
    CONFIRMED --> COMPLETED : Tour kết thúc thành công
    
    CONFIRMED --> CANCEL_REQUESTED : Khách hàng gửi yêu cầu hủy vé
    CANCEL_REQUESTED --> REFUNDED : Hệ thống tính phạt và hoàn tiền
    REFUNDED --> CANCELLED : Hoàn tất chu trình hủy
    
    COMPLETED --> [*]
    CANCELLED --> [*]
```

---

## 9. SƠ ĐỒ LỚP CHI TIẾT CÁC THỰC THỂ & DỊCH VỤ (CLASS DIAGRAM)

```mermaid
classDiagram
    class User {
        -Integer userId
        -String username
        -String password
        -String email
        -String fullName
        -String role
        -String phone
        -String address
        -Boolean isActive
        -String membershipTier
        -Integer loyaltyPoints
        -BigDecimal totalSpent
        +getRole()
        +getLoyaltyPoints()
    }

    class Tour {
        -Integer tourId
        -Category category
        -User provider
        -String tourName
        -BigDecimal price
        -BigDecimal originalPrice
        -Integer duration
        -String departureLocation
        -Integer availableSeats
        -LocalDate startDate
        -LocalDate endDate
        -String status
        -BigDecimal rating
        +isAvailable(int requestedSeats)
        +deductSeats(int qty)
        +returnSeats(int qty)
    }

    class Category {
        -Integer categoryId
        -String categoryName
        -String description
        -String status
    }

    class Order {
        -Integer orderId
        -User user
        -String orderCode
        -LocalDateTime orderDate
        -BigDecimal totalAmount
        -String status
        -String contactName
        -String contactPhone
        -String paymentMethod
        -String paymentStatus
        -List~OrderDetail~ orderDetails
        +calculateTotal()
    }

    class OrderDetail {
        -Integer orderDetailId
        -Order order
        -Tour tour
        -Integer quantity
        -BigDecimal unitPrice
    }

    class Company {
        -Long companyId
        -String companyName
        -String taxCode
        -String paymentMethod
        -CreditLimit creditLimit
    }

    class CreditLimit {
        -Long creditId
        -Company company
        -BigDecimal creditLimit
        -BigDecimal usedCredit
        +hasSufficientCredit(BigDecimal amount)
    }

    class CorporateBooking {
        -Long bookingId
        -String bookingCode
        -Company company
        -Tour tour
        -Integer passengerCount
        -BigDecimal totalAmount
        -String bookingStatus
    }

    class OrderService {
        +createOrder(userId, request) OrderResponse
        +cancelOrder(orderId, request) CancellationResult
        +calculateDiscountPercentage(totalSeats) int
    }

    class TourService {
        +getTourById(id) TourResponseDTO
        +searchTours(filter) Page~TourResponseDTO~
        +deleteTour(id) void
    }

    class RecommendationService {
        +getPersonalizedTours(userId, sessionId) List~TourResponseDTO~
    }

    Category "1" <-- "*" Tour : belongs to
    User "1" <-- "*" Tour : provided by
    User "1" <-- "*" Order : places
    Order "1" *-- "*" OrderDetail : contains
    Tour "1" <-- "*" OrderDetail : targets
    Company "1" *-- "1" CreditLimit : possesses
    Company "1" <-- "*" CorporateBooking : owns
    Tour "1" <-- "*" CorporateBooking : booked in

    OrderService ..> Order : manages
    TourService ..> Tour : manages
    RecommendationService ..> Tour : recommends
```

---

## 10. ĐẶC TẢ CÁC QUY TẮC NGHIỆP VỤ & THUẬT TOÁN HỆ THỐNG (BUSINESS RULES)

### 10.1. Quy tắc BR-01: Chiết Khấu Bậc Thang Đoàn Doanh Nghiệp (B2B Discount)
$$\text{Discount Rate} = \begin{cases} 
0\% & \text{khi } \text{seats} < 10 \\
5\% & \text{khi } 10 \le \text{seats} \le 19 \\
10\% & \text{khi } \text{seats} \ge 20 
\end{cases}$$
* **Công thức tổng tiền hóa đơn**:
$$\text{Total} = \left( \sum_{i} \text{price}_i \times \text{quantity}_i \right) \times (1 - \text{Discount Rate}) - \text{Member Discount}$$

### 10.2. Quy tắc BR-02: Kiểm Soát Ràng Buộc Xóa An Toàn (Safe Delete Integrity)
* Danh mục chỉ được xóa khi: `countByCategoryId(id) == 0`.
* Tour du lịch chỉ được xóa khi: `existsByTourIdInOrderDetails(id) == false`.

### 10.3. Quy tắc BR-03: Khóa Bi Quan Chống Âm Chỗ (Concurrency Prevention)
* Sử dụng truy vấn khóa dòng tầng Database:
```sql
SELECT * FROM tours WHERE tour_id = :id FOR UPDATE;
```
* Ngăn chặn 100% tình trạng hai giao dịch đồng thời đọc cùng một số lượng chỗ trống và cùng đặt khiến số ghế bị âm (Overselling).

### 10.4. Quy tắc BR-04: Tỷ Lệ Hoàn Phí Hủy Đơn Hàng Theo Mốc Thời Gian
$$\text{Phí Hủy (\%)} = \begin{cases}
10\% & \text{nếu } \Delta t \ge 15 \text{ ngày} \\
30\% & \text{nếu } 7 \le \Delta t < 15 \text{ ngày} \\
50\% & \text{nếu } 3 \le \Delta t < 7 \text{ ngày} \\
100\% & \text{nếu } \Delta t < 3 \text{ ngày}
\end{cases}$$

### 10.5. Quy tắc BR-05: Tích Điểm Hội Viên & Chiết Khấu Thẻ Thành Viên
* Tỷ lệ tích điểm: Mỗi 100.000 VNĐ chi tiêu tích lũy được **1 Loyalty Point**.
* Điểm thưởng có thể quy đổi với tỷ lệ: **1 Point = 1.000 VNĐ** giảm trực tiếp vào đơn hàng kế tiếp.
* Chiết khấu hạng thẻ tự động: Standard (0%), Gold (2%), Diamond (5%), VIP Platinum (8%).

---

## 11. BẢNG ÁNH XẠ KIỂM THỬ TDD TỰ ĐỘNG (15/15 TEST CASES MATRIX)

| STT | Mã Kiểm Thử | Tầng / Lớp Kiểm Thử | Mục Tiêu & Kịch Bản Kiểm Thử | Kết Quả Thực Tế | Trạng Thái |
| :-: | :--- | :--- | :--- | :--- | :---: |
| 1 | `ORD-TC01` | `OrderServiceTest` | Đặt tour cá nhân dưới 10 khách $\rightarrow$ Chiết khấu đúng 0% | Giá gốc giữ nguyên | ✅ PASS |
| 2 | `ORD-TC02` | `OrderServiceTest` | Đặt tour đoàn B2B từ 10 - 19 khách $\rightarrow$ Chiết khấu đúng 5% | Giảm trừ 5% tổng hóa đơn | ✅ PASS |
| 3 | `ORD-TC03` | `OrderServiceTest` | Đặt tour đoàn B2B từ 20 khách trở lên $\rightarrow$ Chiết khấu đúng 10% | Giảm trừ 10% tổng hóa đơn | ✅ PASS |
| 4 | `ORD-TC04` | `OrderServiceTest` | Đặt tour vượt quá số chỗ trống khả dụng $\rightarrow$ Ném ngoại lệ chặn đặt | `IllegalStateException` | ✅ PASS |
| 5 | `ORD-TC05` | `OrderServiceTest` | Hủy đơn hàng đang chờ $\rightarrow$ Tự động hoàn trả số chỗ trống | Ghế trống tăng lại đúng số lượng | ✅ PASS |
| 6 | `TOUR-TC01` | `TourServiceTest` | Xóa tour đã có đơn hàng $\rightarrow$ Chặn xóa an toàn (Safe Delete) | `IllegalStateException` | ✅ PASS |
| 7 | `TOUR-TC02` | `TourServiceTest` | Xóa tour chưa có đơn hàng $\rightarrow$ Dọn dẹp activity log & xóa thành công | Bản ghi được xóa sạch | ✅ PASS |
| 8 | `TOUR-TC03` | `TourServiceTest` | Nhà cung cấp chỉ được sửa tour do chính mình đăng (Isolation) | Chặn quyền khi sửa tour người khác | ✅ PASS |
| 9 | `TOUR-TC04` | `TourServiceTest` | Admin có quyền sửa/xóa mọi tour trong hệ thống | Thực hiện thành công | ✅ PASS |
| 10 | `CAT-TC01` | `CategoryServiceTest`| Ánh xạ số tour theo danh mục bằng 1 truy vấn (Chống N+1) | Truy vấn gom nhóm chính xác | ✅ PASS |
| 11 | `CAT-TC02` | `CategoryServiceTest`| Xóa danh mục đang chứa tour $\rightarrow$ Chặn xóa an toàn | `IllegalStateException` | ✅ PASS |
| 12 | `CAT-TC03` | `CategoryServiceTest`| Xóa danh mục rỗng không có tour $\rightarrow$ Cho phép xóa | Xóa thành công & Evict cache | ✅ PASS |
| 13 | `REC-TC01` | `RecommendationServiceTest`| Ghi nhận sự kiện VIEW $\rightarrow$ Cộng 1 điểm trọng số | Điểm số = 1 | ✅ PASS |
| 14 | `REC-TC02` | `RecommendationServiceTest`| Ghi nhận sự kiện ADD_TO_CART & BOOK $\rightarrow$ Cộng 3 và 5 điểm | Trọng số tích lũy chính xác | ✅ PASS |
| 15 | `REC-TC03` | `RecommendationServiceTest`| Gợi ý tour có cùng danh mục người dùng tương tác nhiều nhất | Tour ưu tiên hiển thị đầu | ✅ PASS |

---

## 12. TIÊU CHUẨN GIAO DIỆN UI/UX PRO MAX & HỆ SINH THÁI AI THEO NGỮ CẢNH

### 12.1. Chuẩn Hóa Giao Diện OTA Cao Cấp (Traveloka & Booking.com Standard)
1. **Vertical Price Stacking (Xếp tầng dọc giá tiền & Đơn vị)**: Triệt tiêu hoàn toàn lỗi va chạm văn bản ("đè chữ"), chuỗi `/ khách` hiển thị toàn vẹn bên dưới số tiền lớn.
2. **Flex Reflow 2-Row Amenity Layout**: Hàng 1 dành cho Phương tiện và Khách sạn sao (`KS 4 sao`, `KS 5 sao` với `flex-shrink: 0`); Hàng 2 dành cho Địa điểm khởi hành, không bị cắt vụn chữ.
3. **Bento Skeleton Shimmer Loading**: 6 thẻ khung xương lấp lánh với hiệu ứng ánh sáng gradient động liên tục, tăng tốc độ cảm nhận hiệu năng dưới 300ms.
4. **Chuẩn Hóa 100% SVG Iconography**: Thay thế toàn bộ icon thô bằng thư viện `react-icons/fa`, đảm bảo độ tương phản chuẩn WCAG AAA.
5. **Thư Viện Bento Mosaic Gallery Với Video 4K & Lightbox**: 1 khung tiêu điểm lớn chuyển đổi linh hoạt chế độ Ảnh HD / Video 4K trải nghiệm thực tế cùng 4 ảnh phụ dạng lưới 2x2.
6. **Lịch Trình Tương Tác Theo Ngày (Day Stepper)**: Bổ sung thanh chọn ngày tương tác xem chi tiết từng ngày (Sáng, Trưa, Chiều) kèm ảnh minh họa thực tế điểm đến.

### 12.2. Hệ Sinh Thái AI Theo Ngữ Cảnh (Contextual AI Decision Touchpoints)
1. **AI Smart Itinerary Tailor**: Tùy biến lịch trình theo đối tượng du khách (Gia đình có trẻ nhỏ, Cặp đôi check-in, Khám phá ẩm thực, Năng động mạo hiểm).
2. **AI Review Sentiment Summarizer**: Tổng hợp thông minh ưu điểm nổi bật, lưu ý thời tiết chuẩn bị và chỉ số phù hợp từ phản hồi thực tế của du khách.
3. **RAG Vector Search**: Tìm kiếm bằng văn phong ngôn ngữ tự nhiên, chuyển đổi thành vector embedding so khớp ngữ nghĩa đa chiều.

---
*Tài liệu được biên soạn và cập nhật toàn diện bởi Nhóm 5 - Đề tài 49 Lập trình WWW Java, Trường Đại học Công nghiệp TP.HCM (IUH).*


---

## 13. BỔ SUNG ĐỒNG BỘ TÍNH NĂNG MỞ RỘNG (GOOGLE MAPS, VĂN PHÒNG GIAO DỊCH & AI SOẠN LỊCH TRÌNH)

### 13.1. Đặc tả Luồng Nghiệp Vụ Mở Rộng (Tách dòng từng bước chuẩn UML)

#### A. Thanh toán tại Văn phòng & Bản đồ Google Maps (`CheckoutPage`, `TourDetailPage`, `HelpCenterPage`)
1. **Actor:** Khách hàng mở trang Chi tiết tour (`TourDetailPage`) hoặc Trang Hỗ trợ (`HelpCenterPage`).
2. **System:** Component `GoogleMapEmbed` nhúng bản đồ Google Maps theo địa điểm khởi hành (`departureLocation`) hoặc địa chỉ Trụ sở TP.HCM / Chi nhánh Hà Nội kèm nút chỉ đường trực tiếp.
3. **Actor:** Tại trang Thanh toán (`CheckoutPage`), khách hàng chọn phương thức **"Thanh toán trực tiếp tại văn phòng (`OFFICE`)"**.
4. **System:** Giao diện mở hộp thông tin quầy giao dịch (Trụ sở TP.HCM `239 Ba Tháng Hai, Q.10` & Chi nhánh Hà Nội `Số 10 Phạm Văn Bạch, Cầu Giấy`), hiển thị MST `0318236950`, giờ làm việc và bản đồ Google Maps chỉ đường.
5. **Actor:** Khách hàng nhấn **"Xác nhận đặt tour"**.
6. **System:** Backend thực thi `OrderService` (`@Transactional`, khóa bi quan `PESSIMISTIC_WRITE`), trừ chỗ nguyên tử, lưu đơn trạng thái `PENDING` (giữ chỗ 24h) và gửi email xác nhận kèm mã E-Ticket.

#### B. AI Soạn Lịch Trình Tour Tự Động cho Admin / Provider (`AdminTourForm` -> `POST /api/ai/itinerary`)
1. **Actor:** Quản trị viên hoặc Nhà cung cấp truy cập `/admin/tours/new` hoặc `/admin/tours/{id}/edit`, nhập Tên tour, Điểm khởi hành, Số ngày (`duration`).
2. **Actor:** Nhấn nút **"✨ AI Gợi ý lịch trình"** tại mục 5 (`Lịch Trình Chi Tiết Từng Ngày`).
3. **System:** Frontend gọi `aiApi.itinerary(...)` gửi `POST /api/ai/itinerary` tới `AiTourController.generateItinerary()`.
4. **System:** `AiTourService.generateItinerary()` phân tích điểm đến, điểm khởi hành và số ngày (`1..14`), sinh cấu trúc lịch trình từng ngày (`Ngày 1: ...`, `Ngày 2: ...`) kèm JSON `dayItems`.
5. **System:** Trả về `itineraryText` và `itinerary`; Frontend tự động điền vào ô `textarea` và hiển thị thông báo `toast.success("AI đã tạo xong lịch trình chi tiết!")`.

### 13.2. Sơ đồ Tuần tự (Sequence Diagram): AI Soạn Lịch Trình (UML 2.x chuẩn Combined Fragment)

```mermaid
sequenceDiagram
    autonumber
    actor Admin as : AdminOrProvider
    participant Form as : AdminTourForm
    participant API as : AiTourController
    participant Svc as : AiTourService

    Admin->>Form: 1: nhapThongTinTour(title, departure, days)
    activate Form
    Admin->>Form: 2: bamNutAIGoiYLichTrinh()

    alt [title rong]
        Form-->>Admin: 2.1: toast.warning("Vui lòng nhập Tên tour")
    else [else: title hop le]
        Form->>API: 3: POST /api/ai/itinerary {title, departureLocation, days}
        activate API
        API->>Svc: 3.1: generateItinerary(request)
        activate Svc
        loop [for each day in 1..days]
            Svc->>Svc: 3.1.1: buildDayItinerary(day, departure, destination)
        end
        Svc-->>API: return {itineraryText, itinerary[], reply}
        deactivate Svc
        API-->>Form: 3.2: HTTP 200 OK
        deactivate API
        Form-->>Admin: 3.3: dienTextareaVaHienToastThanhCong()
    end
    deactivate Form
```

### 13.3. Sơ đồ Hoạt động (Activity Diagram): Thanh Toán Tại Văn Phòng & Định Vị Google Maps

```mermaid
flowchart TD
    A([Bắt đầu tại CheckoutPage]) --> B[Chọn phương thức Thanh toán tại văn phòng]
    B --> C[Hiển thị địa chỉ TP.HCM / Hà Nội, MST, Giờ làm việc]
    C --> D[Tải GoogleMapEmbed chỉ đường chi nhánh]
    D --> E{Khách xác nhận đặt tour?}
    E -- Hủy --> CancelOffice[Đóng hộp thông tin & quay lại chỉnh sửa] --> EndOffice([Kết thúc])
    E -- Xác nhận --> G[Gọi POST /api/orders với paymentMethod=OFFICE]
    G --> H[OrderService khóa PESSIMISTIC_WRITE & trừ số chỗ]
    H --> I[Lưu đơn PENDING giữ chỗ 24h & gửi E-Ticket Email] --> EndOffice
```

#### C. Tùy chọn Nâng Cấp Bảo Hiểm Du Lịch & Theo Dõi Chuyến Đi (`CheckoutPage` -> `MyOrdersPage`)
1. **Actor (Customer/B2B):** Tại Bước 2 của `CheckoutPage`, khách hàng chọn gói Bảo hiểm Du lịch: **Gói Cơ Bản (Miễn phí 0đ)** hoặc **Gói Toàn Diện Plus (+150.000đ/khách)**.
2. **System:** Giao diện tính phụ phí bảo hiểm (`insuranceFee`) cộng vào tổng tiền `finalTotalAmount`, đính kèm thông tin gói bảo hiểm vào ghi chú đơn hàng gửi `POST /api/orders`.
3. **System:** Khi tạo đơn thành công, màn hình Vé điện tử E-Ticket (`step === 3`) hiển thị **Mã Chứng Nhận Bảo Hiểm** (`BV-TB-{orderId}-STD/PLUS` cho nội địa hoặc `CHUBB-TB-{orderId}-STD/PLUS` cho quốc tế).
4. **Actor (Customer/B2B):** Truy cập trang **Đơn Hàng Của Tôi (`MyOrdersPage`)** và mở chi tiết đơn hàng.
5. **System:** Hiển thị **Thanh tiến trình theo dõi chuyến đi (4 bước)**: `1. Đã đặt chỗ` → `2. Đã thanh toán / Đặt cọc` → `3. Xác nhận đoàn & HDV` → `4. Hoàn thành`, kèm Điểm đón, Giờ tập trung, Hướng dẫn viên phụ trách và Mã chứng nhận Bảo hiểm.

### 13.4. Sơ đồ Tuần tự & Hoạt động: Bảo Hiểm Du Lịch & Theo Dõi Chuyến Đi

```mermaid
sequenceDiagram
    autonumber
    actor KH as : CustomerOrB2B
    participant CO as : CheckoutPage
    participant ORD as : OrderController
    participant SVC as : OrderService
    participant MY as : MyOrdersPage

    KH->>CO: 1: chonGoiBaoHiem(insuranceTier)
    activate CO
    alt [insuranceTier == PLUS]
        CO->>CO: 1.1: congPhuPhi(totalGuests * 150000)
    else [else: BASIC]
        CO->>CO: 1.2: giuPhiBaoHiem(0)
    end
    KH->>CO: 2: xacNhanDatTour(orderPayload)
    CO->>ORD: 2.1: POST /api/orders
    activate ORD
    ORD->>SVC: 2.1.1: createOrder(orderPayload)
    activate SVC
    SVC-->>ORD: return OrderDTO
    deactivate SVC
    ORD-->>CO: 2.2: HTTP 201 Created {id, orderCode, status}
    deactivate ORD
    CO-->>KH: 2.3: hienThiETicketVaMaHDBaoHiem()
    deactivate CO

    opt [KH xem lai trang thai chuyen di]
        KH->>MY: 3: moChiTietDonHang(orderId)
        activate MY
        MY-->>KH: 3.1: hienThiTienTrinh4Buoc_HDV_DiemDon_MaBaoHiem()
        deactivate MY
    end
```

```mermaid
flowchart TD
    StartIns([Bắt đầu]) --> S1[Khách hàng chọn Gói Bảo hiểm tại CheckoutPage]
    S1 --> D1{Chọn gói nâng cấp?}
    D1 -- "[Gói Plus]" --> P1[Cộng +150.000đ/khách vào finalTotalAmount]
    D1 -- "[Gói Cơ Bản]" --> P2[Giữ phụ phí bảo hiểm = 0đ]
    P1 --> S2[Gửi POST /api/orders lưu đơn & ghi chú bảo hiểm]
    P2 --> S2
    S2 --> S3[Cấp Mã chứng nhận Bảo hiểm trên E-Ticket]
    S3 --> D2{Khách mở MyOrdersPage?}
    D2 -- "[Có]" --> S4[Hiển thị Thanh tiến trình 4 bước, Điểm đón, HDV & Mã HĐBH] --> EndIns([Kết thúc])
    D2 -- "[Không]" --> EndIns
```


#### D. Chuẩn hóa Mã Hợp Đồng Từ Gốc Rễ (`HD-DDMMYYYY-XXX`), Bản đồ Hero, Quick-View Tính Cọc & Điều Phối Admin
1. **System (Backend `OrderService.java` & `ExportService.java`):** Ngay khi lưu `TourOrder` vào MariaDB (`orders.order_code`), hệ thống tự động sinh mã hợp đồng chuẩn **`HD-ddMMyyyy-XXX`** (ví dụ `HD-01122026-003`) từ ngày đặt và ID bản ghi, đồng bộ qua API `OrderDto`, xuất CSV và Frontend `contractDispatch.js`.
2. **Actor (Khách hàng / B2B):** Tại `HomePage`, chọn vùng điểm đến trên **Bản đồ Tuyến Điểm Đến Tương Tác (`HeroInteractiveShowcase`)**, bấm **Xem nhanh & Tính cọc (`TourQuickViewModal`)** để chọn số lượng khách, xem 3 bậc giá (`1–9`, `10–19 -5%`, `>=20 -10%`) và mức đặt cọc 30%/50% ngay lập tức.
3. **Actor (Admin):** Tại `AdminOrders.jsx`, theo dõi 2 thẻ **Giám sát Đội xe & Đoàn đang chạy**, bấm **Điều phối** để gắn Biển số xe, Khách sạn, HDV (`TripContractCard.jsx`), hoặc bấm **Đối soát** để xem phân tách 3 khối *Khách đã thanh toán → Phí sàn (5%) + VAT → Thực trả Đối tác/Khách sạn*.
