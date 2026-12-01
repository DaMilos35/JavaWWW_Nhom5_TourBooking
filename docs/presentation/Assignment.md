# Phân Công Vai Trò & Trách Nhiệm Trong Buổi Thuyết Trình – Dự Án TourBooking

## Tổng Quan
- **Mục tiêu:** Trình bày bộ slide 12 trang về hệ thống TourBooking.
- **Nhóm:** 3 thành viên
  - **Người Trình Bày Chính** – thuyết trình toàn bộ slide.
  - **Hỗ Trợ 1 (Q&A Kỹ Thuật)** – trả lời các câu hỏi liên quan đến backend.
  - **Hỗ Trợ 2 (Q&A Giao Diện & Tính Năng AI)** – trả lời các câu hỏi về UI/UX và trợ lý AI.
- **Thời gian hoàn thành:** Đến **[chèn ngày]**.

---

## 1. Người Trình Bày Chính (Lead Presenter)
### Nhiệm vụ
- Giới thiệu **tất cả 12 slide** theo thứ tự.
- Duy trì thời gian ngắn gọn cho mỗi slide (khoảng 30‑45 giây, tổng khoảng 12 phút).
- Sử dụng **ghi chú người nói** (được cung cấp bên dưới) làm điểm nhấn – **không** đọc nguyên văn nội dung trên slide.
- Quản lý thời gian, chuyển slide mượt mà, nhấn mạnh các hình ảnh quan trọng.
- Điều phối việc chuyển giao câu hỏi cho các thành viên hỗ trợ.

### Ghi chú người nói cho từng slide
| Slide | Các điểm chính (dạng gạch đầu dòng) |
|-------|---------------------------------------|
| 1 – Tiêu đề | • Tên dự án & giới thiệu nhóm. • Lịch trình ngắn gọn. |
| 2 – Vấn đề cần giải quyết | • Nhu cầu thị trường về đặt tour nhanh chóng. • Các điểm yếu của giải pháp hiện có. |
| 3 – Mục tiêu | • Các mục tiêu cốt lõi: tính khả dụng, mở rộng, đề xuất AI. |
| 4 – Kiến trúc tổng quan | • Ba lớp: Frontend React → Backend Spring Boot → MariaDB. • Lợi ích: module hóa, dễ mở rộng. |
| 5 – Tính năng Frontend | • Giao diện đáp ứng, bộ lọc động, trợ lý AI chat. • Ảnh chụp màn hình trang chính. |
| 6 – Dịch vụ Backend | • API REST, xác thực JWT, bộ lọc Rate‑Limiting, khóa bi quan cho đặt phòng. |
| 7 – Thiết kế CSDL | • Sơ đồ ER nổi bật các bảng Tour, Booking, User, Voucher. |
| 8 – Engine đề xuất AI | • Cách Gemini API gợi ý tour dựa trên sở thích người dùng. |
| 9 – An toàn & Giao dịch | • Quy trình Xóa an toàn, rollback giao dịch khi lỗi. |
| 10 – Tối ưu hiệu năng | • Chiến lược cache, xử lý bất đồng bộ, kết quả load‑testing. |
| 11 – Video Demo (hoặc Live Demo) | • Giới thiệu nhanh quy trình đặt tour. |
| 12 – Kết luận & Hướng phát triển | • Tóm tắt thành tựu, lộ trình tương lai, mời hỏi đáp. |

### Danh sách kiểm tra luyện tập
- Thực hành với đồng hồ; mục tiêu ≤ 15 phút tổng cộng.
- Đảm bảo tất cả hình ảnh hiển thị đúng.
- Chuẩn bị một khoảng dừng ngắn trước slide 12 để mời câu hỏi.
- Thực hiện ít nhất **hai** buổi chạy thử đầy đủ có hỗ trợ tham gia.

---

## 2. Hỗ Trợ 1 – Q&A Kỹ Thuật (Backend)
### Nhiệm vụ
- Sẵn sàng giải thích chi tiết **kiến trúc backend, bảo mật, và tính toàn vẹn dữ liệu**.
- Giữ **bảng cheat‑sheet** chứa các đoạn code mẫu, tham chiếu sơ đồ, và đường dẫn file.
- Trả lời mọi câu hỏi của khán giả liên quan tới API, xác thực, rate‑limiting, xử lý giao dịch và migration DB.

### Cheat‑Sheet (điểm nhanh)
- **Rate‑Limiting Filter** – `src/main/java/com/tourbooking/filter/RateLimitFilter.java`
- **Pessimistic Lock** – `src/main/java/com/tourbooking/service/OrderService.java` (phương thức `processOrder` dùng `@Lock(LockModeType.PESSIMISTIC_WRITE)`).
- **JWT Auth Flow** – `AuthController` + `JwtTokenProvider`.
- **Sơ đồ quan trọng**: `docs/diagrams/generated/seq_rate_limit.png`, `seq_pessimistic_lock.png`.
- **Migration DB** – `src/main/resources/db/migration/V1_0__init.sql`.

### Câu hỏi dự kiến
1. *Rate‑Limiting filter hoạt động như thế nào để ngăn lạm dụng?* – Giải thích thuật toán token bucket, các giá trị cấu hình trong `application.yml`.
2. *Tại sao chọn pessimistic lock thay vì optimistic?* – Trình bày về độ tranh chấp cao khi đặt chỗ.
3. *Các biện pháp bảo mật cho JWT?* – Lưu trữ secret, thời gian hết hạn, refresh token.
4. *Migration DB được quản lý ra sao?* – Flyway, script versioned, chiến lược rollback.
5. *Ảnh hưởng tới hiệu năng của filter?* – Kết quả benchmark trong `src/test/performance/RateLimitTest.java`.

---

## 3. Hỗ Trợ 2 – Q&A Giao Diện & Tính Năng AI
### Nhiệm vụ
- Tập trung vào **UI, trải nghiệm người dùng, và trợ lý AI**.
- Sẵn sàng trình bày **ảnh chụp màn hình** và demo ngắn để minh hoạ.
- Trả lời các câu hỏi về quyết định thiết kế UI, luồng tương tác, và thuật toán AI.

### Cheat‑Sheet
- **Component UI chính** – `src/pages/Home.jsx`, `src/pages/Booking.jsx`.
- **Tích hợp AI Assistant** – `src/components/AIChat.jsx` (gọi Gemini API qua `/api/assistant`).
- **Quy trình Xóa an toàn** – xem ảnh `docs/images/safe_delete_flow.png`.
- **Voucher & Điểm thưởng** – `src/components/VoucherModal.jsx`.
- **Sơ đồ quan trọng**: `docs/diagrams/generated/ui_flow.png`, `ai_assistant_sequence.png`.

### Câu hỏi dự kiến
1. *Engine đề xuất AI hoạt động thế nào?* – Giới thiệu về hồ sơ người dùng, prompt Gemini, và fallback.
2. *Cơ chế “Safe Delete” là gì?* – Modal xác nhận, flag soft‑delete, job dọn dẹp nền.
3. *Voucher được áp dụng và kiểm tra như thế nào?* – Kiểm tra quy tắc kinh doanh trong `VoucherService`.
4. *Tại sao chọn Vite + React cho frontend?* – HMR nhanh, build tối ưu SEO, tích hợp dễ dàng.
5. *Các biện pháp truy cập (accessibility) đã áp dụng?* – Nhãn ARIA, điều hướng bằng bàn phím, độ tương phản màu chuẩn.

---

## 4. Tài Nguyên Chung & Phân Phối
- **Repository:** `C:\Users\LENOVO\Downloads\JavaWWW_Nhom5_TourBooking-main`
- **Bộ slide:** `docs/Nhom5_Detai49_SlideThuyetTrinh.pptx`
- **Tài liệu phân công:** (tệp hiện tại) được lưu trong `docs/presentation/`
- **Ghi chú người nói:** Đã nhúng trong PPT (Xem → Notes) và tóm tắt ở trên.
- **Cheat‑Sheet PDF:** Xuất ra `docs/presentation/Support1_CheatSheet.pdf` và `Support2_CheatSheet.pdf` (có thể chuyển đổi từ Markdown).

## 5. Lịch Luyện Tập (ví dụ)
| Ngày | Giờ | Nội dung |
|------|-----|----------|
| 2026‑12‑01 | 10:00‑11:30 | Chạy toàn bộ buổi, đo thời gian (cả presenter và 2 hỗ trợ) |
| 2026‑12‑02 | 14:00‑15:00 | Đào sâu Q&A kỹ thuật (Hỗ Trợ 1) |
| 2026‑12‑03 | 09:30‑10:30 | Thực hành Q&A UI/AI (Hỗ Trợ 2) |
| 2026‑12‑04 | 13:00‑13:30 | Điều chỉnh cuối, tối ưu thời gian slide |

---

## 6. Bảng Liên Hệ
| Tên | Vai trò | Email | Kênh liên lạc ưu tiên |
|------|----------|-------|------------------------|
| **[Người Trình Bày Chính]** | Presenter | presenter@example.com | Cuộc gọi Teams |
| **[Hỗ Trợ 1]** | Chuyên gia Backend | backend@example.com | Slack |
| **[Hỗ Trợ 2]** | Chuyên gia UI/AI | ui_ai@example.com | Email |

---

*Các thành viên hãy xem lại tài liệu này, xác nhận trách nhiệm của mình, và bổ sung các câu hỏi còn thiếu vào file `FAQ.md` chung.*
