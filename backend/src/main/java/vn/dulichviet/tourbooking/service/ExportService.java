package vn.dulichviet.tourbooking.service;

import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.dulichviet.tourbooking.entity.OrderDetail;
import vn.dulichviet.tourbooking.entity.Tour;
import vn.dulichviet.tourbooking.entity.TourOrder;
import vn.dulichviet.tourbooking.repository.TourOrderRepository;
import vn.dulichviet.tourbooking.repository.TourRepository;

import java.nio.charset.StandardCharsets;
import java.time.format.DateTimeFormatter;
import java.util.List;

/**
 * Enterprise Data Export Service
 * Chuyên trách xuất dữ liệu Đơn hàng và Danh mục Tour sang định dạng CSV/Excel
 * Chuẩn hóa ký tự tiếng Việt với Byte Order Mark (UTF-8 BOM \uFEFF) giúp mở trực tiếp trên Excel không bị lỗi font.
 */
@Service
public class ExportService {
    private static final Logger log = LoggerFactory.getLogger(ExportService.class);
    private static final String UTF8_BOM = "\uFEFF";
    private static final DateTimeFormatter DATE_FMT = DateTimeFormatter.ofPattern("dd/MM/yyyy HH:mm");
    private static final DateTimeFormatter DATE_ONLY_FMT = DateTimeFormatter.ofPattern("dd/MM/yyyy");

    private final TourOrderRepository orderRepository;
    private final TourRepository tourRepository;

    public ExportService(TourOrderRepository orderRepository, TourRepository tourRepository) {
        this.orderRepository = orderRepository;
        this.tourRepository = tourRepository;
    }

    /**
     * Xuất danh sách đơn đặt tour sang định dạng CSV tương thích Microsoft Excel
     */
    @Transactional(readOnly = true)
    public byte[] exportOrdersToCsv() {
        List<TourOrder> orders = orderRepository.findAllWithDetails();
        StringBuilder sb = new StringBuilder();
        sb.append(UTF8_BOM); // UTF-8 BOM để Excel hiển thị tiếng Việt có dấu chuẩn xác

        // Header
        sb.append("STT,Mã Đơn,Mã Hợp Đồng,Khách Hàng / Doanh Nghiệp,Email,Số Điện Thoại,Tên Tour,Ngày Khởi Hành,Số Vé,Tổng Tiền (VNĐ),Đã Thanh Toán (VNĐ),Còn Lại (VNĐ),Hình Thức TT,Trạng Thái Đơn,Trạng Thái TT,Ngày Đặt\r\n");

        int stt = 0;
        int sumQty = 0;
        long sumTotal = 0L;
        long sumPaid = 0L;
        long sumRemaining = 0L;

        for (TourOrder o : orders) {
            String fallbackDate = o.getOrderDate() != null
                    ? o.getOrderDate().format(java.time.format.DateTimeFormatter.ofPattern("ddMMyyyy"))
                    : java.time.LocalDate.now().format(java.time.format.DateTimeFormatter.ofPattern("ddMMyyyy"));
            String orderCode = escapeCsv(o.getOrderCode() != null && o.getOrderCode().startsWith("HD-")
                    ? o.getOrderCode()
                    : String.format("HD-%s-%03d", fallbackDate, o.getId()));
            String customerName = escapeCsv(o.getContactName() != null ? o.getContactName() : (o.getUser() != null ? o.getUser().getFullName() : "N/A"));
            String email = escapeCsv(o.getContactEmail() != null ? o.getContactEmail() : "");
            String phone = escapeCsv(o.getContactPhone() != null ? o.getContactPhone() : "");
            String orderDate = escapeCsv(o.getOrderDate() != null ? o.getOrderDate().format(DATE_FMT) : "—");
            String status = escapeCsv(mapOrderStatus(o.getStatus()));
            String paymentStatus = escapeCsv(mapPaymentStatus(o.getPaymentStatus()));
            String paymentType = escapeCsv("DEPOSIT".equalsIgnoreCase(o.getPaymentType()) ? "Đặt cọc 30%" : "Thanh toán toàn bộ");

            long total = o.getTotalAmount() != null ? o.getTotalAmount().longValue() : 0L;
            long paid = 0L;
            long remaining = total;

            if ("PAID".equalsIgnoreCase(o.getPaymentStatus())) {
                paid = total;
                remaining = 0L;
            } else if ("PARTIALLY_PAID".equalsIgnoreCase(o.getPaymentStatus()) || "DEPOSIT".equalsIgnoreCase(o.getPaymentType())) {
                paid = o.getDepositAmount() != null ? o.getDepositAmount().longValue() : 0L;
                remaining = o.getRemainingAmount() != null ? o.getRemainingAmount().longValue() : Math.max(0L, total - paid);
            }

            boolean countInSummary = !"CANCELLED".equalsIgnoreCase(o.getStatus());

            if (o.getDetails() != null && !o.getDetails().isEmpty()) {
                for (int i = 0; i < o.getDetails().size(); i++) {
                    OrderDetail d = o.getDetails().get(i);
                    stt++;
                    String tourName = escapeCsv(d.getTour() != null ? d.getTour().getName() : "Tour Du Lịch");
                    java.time.LocalDate dep = d.getDepartureDate() != null
                            ? d.getDepartureDate()
                            : (d.getTour() != null ? d.getTour().getStartDate() : null);
                    String departureDate = escapeCsv(dep != null ? dep.format(DATE_ONLY_FMT) : "Linh hoạt");
                    int qty = d.getQuantity() != null ? d.getQuantity() : 1;

                    long rowTotal = (i == 0) ? total : 0L;
                    long rowPaid = (i == 0) ? paid : 0L;
                    long rowRemain = (i == 0) ? remaining : 0L;

                    if (countInSummary) {
                        sumQty += qty;
                        sumTotal += rowTotal;
                        sumPaid += rowPaid;
                        sumRemaining += rowRemain;
                    }

                    sb.append(String.format("%d,%d,%s,%s,%s,%s,%s,%s,%d,%s,%s,%s,%s,%s,%s,%s\r\n",
                            stt, o.getId(), orderCode, customerName, email, phone,
                            tourName, departureDate, qty,
                            escapeCsv(formatVnd(rowTotal)), escapeCsv(formatVnd(rowPaid)), escapeCsv(formatVnd(rowRemain)),
                            paymentType, status, paymentStatus, orderDate));
                }
            } else {
                stt++;
                if (countInSummary) {
                    sumTotal += total;
                    sumPaid += paid;
                    sumRemaining += remaining;
                }
                sb.append(String.format("%d,%d,%s,%s,%s,%s,%s,%s,%d,%s,%s,%s,%s,%s,%s,%s\r\n",
                        stt, o.getId(), orderCode, customerName, email, phone,
                        "N/A", "N/A", 0,
                        escapeCsv(formatVnd(total)), escapeCsv(formatVnd(paid)), escapeCsv(formatVnd(remaining)),
                        paymentType, status, paymentStatus, orderDate));
            }
        }

        sb.append(String.format(",TỔNG CỘNG,%s,,,,,,%d,%s,%s,%s,,,,\r\n",
                escapeCsv(orders.size() + " đơn hàng"), sumQty,
                escapeCsv(formatVnd(sumTotal)), escapeCsv(formatVnd(sumPaid)), escapeCsv(formatVnd(sumRemaining))));

        log.info("Exported {} orders to Excel CSV", orders.size());
        return sb.toString().getBytes(StandardCharsets.UTF_8);
    }

    /**
     * Xuất danh sách Tour sang định dạng CSV tương thích Microsoft Excel
     */
    @Transactional(readOnly = true)
    public byte[] exportToursToCsv() {
        List<Tour> tours = tourRepository.findAllWithCategoryAndProvider();
        StringBuilder sb = new StringBuilder();
        sb.append(UTF8_BOM);

        // Header
        sb.append("STT,Mã Tour,Tên Tour,Danh Mục,Đơn Vị Tổ Chức,Giá Bán (VNĐ),Giá Gốc (VNĐ),Số Chỗ Còn,Thời Lượng (Ngày),Điểm Khởi Hành,Ngày Khởi Hành,Khách Sạn,Trạng Thái\r\n");

        int stt = 0;
        int sumSeats = 0;
        for (Tour t : tours) {
            stt++;
            String tourCode = escapeCsv(String.format("TOUR-%03d", t.getId()));
            String tourName = escapeCsv(t.getName());
            String category = escapeCsv(t.getCategory() != null ? t.getCategory().getName() : "Du lịch");
            String provider = escapeCsv(t.getProvider() != null ? t.getProvider().getFullName() : "Du Lịch Việt");
            long price = t.getPrice() != null ? t.getPrice().longValue() : 0L;
            long originalPrice = t.getOriginalPrice() != null ? t.getOriginalPrice().longValue() : price;
            int seats = t.getAvailableSeats() != null ? t.getAvailableSeats() : 0;
            sumSeats += seats;
            int duration = t.getDuration() != null ? t.getDuration() : 1;
            String departure = escapeCsv(t.getDepartureLocation() != null ? t.getDepartureLocation() : "Toàn quốc");
            String startDate = escapeCsv(t.getStartDate() != null ? t.getStartDate().format(DATE_ONLY_FMT) : "Linh hoạt");
            String hotelStar = escapeCsv(t.getHotelStar() != null ? t.getHotelStar() + " Sao" : "Tiêu chuẩn");
            String status = escapeCsv("INACTIVE".equalsIgnoreCase(t.getStatus()) ? "Tạm ẩn" : "Đang mở bán");

            sb.append(String.format("%d,%s,%s,%s,%s,%s,%s,%d,%d,%s,%s,%s,%s\r\n",
                    stt, tourCode, tourName, category, provider,
                    escapeCsv(formatVnd(price)), escapeCsv(formatVnd(originalPrice)),
                    seats, duration, departure, startDate, hotelStar, status));
        }

        sb.append(String.format(",TỔNG CỘNG,%s,,,,,%d,,,,,\r\n",
                escapeCsv(tours.size() + " tour"), sumSeats));

        log.info("Exported {} tours to Excel CSV", tours.size());
        return sb.toString().getBytes(StandardCharsets.UTF_8);
    }

    private String formatVnd(long amount) {
        return String.format(java.util.Locale.forLanguageTag("vi-VN"), "%,d", amount);
    }

    private String escapeCsv(String input) {
        if (input == null) return "";
        String s = input.trim().replace("\r", " ").replace("\n", " ");
        // Excel interprets cells beginning with formula characters even when CSV is quoted.
        if (s.matches("^[\\s\\u0000-\\u001F]*[=+@-].*")) {
            s = "'" + s;
        }
        if (s.contains(",") || s.contains("\"") || s.contains(";")) {
            return "\"" + s.replace("\"", "\"\"") + "\"";
        }
        return s;
    }

    private String mapOrderStatus(String status) {
        if (status == null) return "Chờ xử lý";
        return switch (status.toUpperCase()) {
            case "PENDING" -> "Chờ xử lý";
            case "CONFIRMED" -> "Đã xác nhận";
            case "COMPLETED" -> "Hoàn thành";
            case "CANCELLED" -> "Đã hủy";
            default -> status;
        };
    }

    private String mapPaymentStatus(String paymentStatus) {
        if (paymentStatus == null) return "Chưa thanh toán";
        return switch (paymentStatus.toUpperCase()) {
            case "UNPAID" -> "Chưa thanh toán";
            case "PARTIALLY_PAID" -> "Đã đặt cọc";
            case "PAID" -> "Đã thanh toán đủ";
            case "REFUNDED" -> "Đã hoàn tiền";
            default -> paymentStatus;
        };
    }
}
