# TỜ NHẮC LỜI THUYẾT TRÌNH 7 PHÚT (16 SLIDES) — NHÓM 5 · ĐỀ TÀI 49
*(Dùng xem trên điện thoại hoặc in ra giấy khi chiếu PowerPoint toàn màn hình F5 không thấy khung Notes)*

| Slide | Tiêu đề | Mốc giờ | Nội dung nói ngắn gọn |
| :--- | :--- | :--- | :--- |
| **S1** | Trang bìa | 00:00–00:15 | Chào Thầy/Cô, Nhóm 5 (`DHKTPM19ATT`) trình bày Đề tài 49: **Du Lịch Việt** — nền tảng đặt tour tích hợp AI RAG và khóa giao dịch an toàn. *(Giới thiệu nhanh tên 3 thành viên nếu cần).* |
| **S2** | 01 / Vấn đề | 00:15–00:40 | Web cũ hay lỗi: tìm từ khóa cứng ra 0 kết quả; chatbot bịa giá/lịch trình; bán lố vé khi đặt cùng lúc. Nhóm giải bằng **RAG + Khóa bi quan + Grounding dữ liệu thật**. |
| **S3** | 02 / Giải pháp 3 tầng *(Đẩy nhanh)* | 00:40–01:00 | Kiến trúc 3 tầng React 18 – Spring Boot 3.5.6 – MariaDB 3NF, 5 tác nhân, 12 use case. Chi tiết code Tầng 3 Backend xin lướt nhanh và chứng minh trực tiếp ở phần Demo. |
| **S4** | **Chức năng tổng quát (5 Vai trò)** | 01:00–01:35 | Hệ thống phục vụ khép kín 5 vai trò: **Khách vãng lai** (tìm kiếm, bản đồ OSRM, AI), **Khách B2C** (OTP/OAuth2, đặt cọc 30–50%, VietQR/VNPay, review), **Doanh nghiệp B2B** (chiết khấu 5–10%, duyệt hạn mức, VAT), **Provider** (phân lập tour riêng) và **Admin** (Safe Delete, ẩn/hiện danh mục, KPI, xuất CSV). |
| **S5** | **Thiết kế & Sự liên kết logic** | 01:35–02:15 | Điểm mạnh là sự liên kết xuyên suốt từ **CSDL 3NF (19 bảng) → Pipeline bảo mật API → Giao diện**: (1) AI/Filter chỉ lấy tour & danh mục `ACTIVE`, khi đặt khóa `FOR UPDATE` kiểm tra lại; (2) Đặt trừ chỗ → Hủy hoàn chỗ → Đi xong mới mở quyền Review 1–5★; (3) Admin ẩn danh mục tự khóa đặt bên Web, còn Tour có đơn bị `Safe Delete` chặn xóa. |
| **S6** | **Cấu trúc dự án & Điểm mới** | 02:15–02:45 | Tách biệt `src/` (React) và `backend/` (Spring Boot). Điểm mới Frontend: `axiosConfig` tự gắn CSRF `XSRF-TOKEN`, OAuth2 Google/Facebook thật, bản đồ OSRM 34 tỉnh. Điểm mới Backend: `RateLimitingFilter (429)`, `TourSpecification` lọc động, `PESSIMISTIC_WRITE`, Vector RAG và `RecommendationService`. |
| **S7** | 03 / AI Thông minh | 02:45–03:15 | RAG 3 bước: vector 768 chiều → lọc trước bằng Geo-Guard & ngân sách → ép Gemini trả lời chỉ trên Context Envelope thật từ MariaDB. |
| **S8** | 04 / Kiểm chứng AI | 03:15–03:35 | Guided RAG + Geo-Guard đạt **96.8% Precision@3** (gấp 2,3 lần SQL LIKE 41.2%), độ trễ TB 1.4 ms, rò rỉ địa lý **0%**. |
| **S9** | 05 / Đặt tour B2C *(Đẩy nhanh)* | 03:35–03:55 | Luồng đặt tour B2C bọc trong 1 `@Transactional`: xác thực session, khóa bản ghi, trừ chỗ, thanh toán VietQR / VNPay Sandbox; lỗi thì rollback toàn bộ. |
| **S10** | 06 / Chống bán quá chỗ *(Đẩy nhanh)* | 03:55–04:15 | Dùng `PESSIMISTIC_WRITE` (`SELECT ... FOR UPDATE`) tuần tự hóa 2 request cùng lúc — người sau thấy 0 chỗ bị chặn `HTTP 400`. Sẽ chạy script test 6 luồng đồng thời ở phần Demo. |
| **S11** | 07 / B2B Doanh nghiệp | 04:15–04:40 | B2B có luồng riêng: chiết khấu bậc thang 0% (<10), 5% (10–19), 10% (20+ khách), kiểm tra hạn mức, phê duyệt và lưu hóa đơn VAT. |
| **S12** | 08 / Trải nghiệm AI | 04:40–05:05 | Ngoài chat, AI tùy biến lịch trình theo nhóm khách, tóm tắt đánh giá thật, và gợi ý Top 4 tour cá nhân hóa theo hành vi Xem – Thêm giỏ – Đặt vé. |
| **S13** | 09 / Safe Delete | 05:05–05:30 | Quản trị áp dụng Safe Delete: chặn xóa Tour đã có đơn hoặc Danh mục còn tour trực thuộc (`HTTP 400`), bảo toàn lịch sử. |
| **S14** | 10 / Bảo mật *(Đẩy nhanh)* | 05:30–05:50 | 3 lớp: Session + `maximumSessions(1)` + BCrypt; CSRF + CORS + RateLimit (AI 30 req/p, Login 15 req/p); `GlobalExceptionHandler` JSON chuẩn — sẽ mở code trên IDE ở phần Demo. |
| **S15** | 11 / Chất lượng | 05:50–06:20 | Kiểm thử tự động bao phủ UI, B2C/B2B, RBAC, Safe Delete, chống oversell và Geo-Guard RAG (chạy thực tế đạt **241/241 PASS**). |
| **S16** | 12 / Demo & Định hướng | 06:20–07:00 | Định hướng: mở rộng MoMo QR & thẻ quốc tế, WebSocket real-time và Hybrid Recommender. Xin phép chuyển sang phần **Demo 7 phút**. |
