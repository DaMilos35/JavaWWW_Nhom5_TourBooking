# TỜ NHẮC LỜI THUYẾT TRÌNH 7 PHÚT (15 SLIDES) — NHÓM 5 · ĐỀ TÀI 49
*(Dùng xem trên điện thoại hoặc in ra giấy khi chiếu PowerPoint toàn màn hình F5 không thấy khung Notes)*

| Slide | Tiêu đề | Mốc giờ | Nội dung nói ngắn gọn |
| :--- | :--- | :--- | :--- |
| **S1** | Trang bìa | 00:00–00:20 | Chào Thầy/Cô, đại diện Nhóm 5 (DHKTPM19ATT) trình bày Đề tài 49: **Du Lịch Việt** — nền tảng đặt tour tích hợp AI RAG và khóa giao dịch an toàn. |
| **S2** | Thông tin sinh viên | 00:20–00:50 | 3 thành viên: **Nghĩa** (`23637711` – Backend, Bảo mật, Pessimistic Lock, AI RAG & Test), **Phi** (`23633271` – Entities, React Khách hàng & Thanh toán B2C), **Sơn** (`23637311` – B2B, Provider, Admin Safe Delete & Email OTP). Bảo vệ gồm 7p Slide + 7p Demo. |
| **S3** | 01 / Vấn đề | 00:50–01:15 | Web cũ hay lỗi: tìm từ khóa cứng ra 0 kết quả; chatbot bịa giá/lịch trình; bán lố vé khi đặt cùng lúc. Nhóm giải bằng **RAG + Khóa bi quan + Grounding dữ liệu thật**. |
| **S4** | 02 / Giải pháp 3 tầng *(Đẩy nhanh)* | 01:15–01:35 | Kiến trúc 3 tầng React 18 – Spring Boot 3.5.6 – MariaDB 3NF, 5 tác nhân, 12 use case. Chi tiết code Tầng 3 Backend xin lướt nhanh và chứng minh trực tiếp ở phần Demo. |
| **S5** | Cấu trúc dự án & Điểm mới | 01:35–02:10 | Tách biệt `src/` (React) và `backend/` (Spring Boot). Điểm mới Frontend: `axiosConfig` tự gắn CSRF `XSRF-TOKEN`, OAuth2 Google/Facebook thật, bản đồ OSRM 34 tỉnh. Điểm mới Backend: `RateLimitingFilter (429)`, `TourSpecification` lọc động, `PESSIMISTIC_WRITE`, Vector RAG và `RecommendationService`. |
| **S6** | 03 / AI Thông minh | 02:10–02:45 | RAG 3 bước: vector 768 chiều → lọc trước bằng Geo-Guard & ngân sách → ép Gemini trả lời chỉ trên Context Envelope thật từ MariaDB. |
| **S7** | 04 / Kiểm chứng AI | 02:45–03:10 | Guided RAG + Geo-Guard đạt **96.8% Precision@3** (gấp 2,3 lần SQL LIKE 41.2%), độ trễ TB 1.4 ms, rò rỉ địa lý **0%**. |
| **S8** | 05 / Đặt tour B2C *(Đẩy nhanh)* | 03:10–03:30 | Luồng đặt tour B2C bọc trong 1 `@Transactional`: xác thực session, khóa bản ghi, trừ chỗ, thanh toán VietQR / VNPay Sandbox; lỗi thì rollback toàn bộ. |
| **S9** | 06 / Chống bán quá chỗ *(Đẩy nhanh)* | 03:30–03:55 | Dùng `PESSIMISTIC_WRITE` (`SELECT ... FOR UPDATE`) tuần tự hóa 2 request cùng lúc — người sau thấy 0 chỗ bị chặn `HTTP 400`. Sẽ chạy script test 6 luồng đồng thời ở phần Demo. |
| **S10** | 07 / B2B Doanh nghiệp | 03:55–04:25 | B2B có luồng riêng: chiết khấu bậc thang 0% (<10), 5% (10–19), 10% (20+ khách), kiểm tra hạn mức, phê duyệt và lưu hóa đơn VAT. |
| **S11** | 08 / Trải nghiệm AI | 04:25–04:55 | Ngoài chat, AI tùy biến lịch trình theo nhóm khách, tóm tắt đánh giá thật, và gợi ý Top 4 tour cá nhân hóa theo hành vi Xem – Thêm giỏ – Đặt vé. |
| **S12** | 09 / Safe Delete | 04:55–05:25 | Quản trị áp dụng Safe Delete: chặn xóa Tour đã có đơn hoặc Danh mục còn tour trực thuộc (`HTTP 400`), bảo toàn lịch sử. |
| **S13** | 10 / Bảo mật *(Đẩy nhanh)* | 05:25–05:45 | 3 lớp: Session + `maximumSessions(1)` + BCrypt; CSRF + CORS + RateLimit (AI 30 req/p, Login 15 req/p); `GlobalExceptionHandler` JSON chuẩn — sẽ mở code trên IDE ở phần Demo. |
| **S14** | 11 / Chất lượng | 05:45–06:15 | Kiểm thử tự động bao phủ UI, B2C/B2B, RBAC, Safe Delete, chống oversell và Geo-Guard RAG (chạy thực tế đạt **241/241 PASS**). |
| **S15** | 12 / Demo & Định hướng | 06:15–07:00 | Định hướng: mở rộng MoMo QR & thẻ quốc tế, WebSocket real-time và Hybrid Recommender. Xin phép chuyển sang phần **Demo 7 phút**. |
