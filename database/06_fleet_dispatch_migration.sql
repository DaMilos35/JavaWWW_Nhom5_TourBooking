-- =================================================================================
-- MIGRATION 06: ĐỘI XE, HƯỚNG DẪN VIÊN (LIÊN KẾT PARTNER / BÊN THỨ 3) & ĐIỀU PHỐI ĐOÀN LỚN
-- =================================================================================

USE tourbookingdb;

CREATE TABLE IF NOT EXISTS fleet_vehicles (
    vehicle_id          BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    vehicle_code        VARCHAR(30)     NOT NULL UNIQUE, -- VD: XE-001
    plate_number        VARCHAR(30)     NOT NULL UNIQUE, -- VD: 51B-482.19
    vehicle_type        VARCHAR(100)    NOT NULL,        -- VD: Limousine 29 chỗ, Hyundai Universe 45 chỗ
    seat_capacity       INT             NOT NULL DEFAULT 29,
    owner_type          VARCHAR(30)     NOT NULL DEFAULT 'PARTNER', -- PARTNER (Đối tác lữ hành) | THIRD_PARTY (Vận tải bên thứ 3)
    owner_name          VARCHAR(150)    NOT NULL,        -- VD: Vietravel Fleet, Vận Tải Thành Bưởi
    dispatch_hotline    VARCHAR(20)     NOT NULL,        -- SĐT điều xe / chủ xe
    route_name          VARCHAR(200)    NULL,
    map_query           VARCHAR(200)    NULL,
    status              VARCHAR(30)     NOT NULL DEFAULT 'READY', -- READY, ON_TRIP, MAINTENANCE
    created_at          DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS staff_guides (
    staff_id            BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    staff_code          VARCHAR(30)     NOT NULL UNIQUE, -- VD: NV-HDV-001, NV-TX-001
    full_name           VARCHAR(150)    NOT NULL,
    role_type           VARCHAR(40)     NOT NULL,        -- HDV_NOI_DIA, HDV_QUOC_TE, TAI_XE, DIEU_HANH
    phone               VARCHAR(20)     NOT NULL,        -- SĐT liên lạc trực tiếp
    email               VARCHAR(150)    NULL,
    license_number      VARCHAR(60)     NOT NULL,        -- Số thẻ HDV / GPLX hạng E
    owner_type          VARCHAR(30)     NOT NULL DEFAULT 'PARTNER', -- PARTNER | THIRD_PARTY
    owner_name          VARCHAR(150)    NOT NULL,
    experience_years    INT             NOT NULL DEFAULT 3,
    status              VARCHAR(30)     NOT NULL DEFAULT 'READY', -- READY, ON_TRIP, LEAVE
    created_at          DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Bảng phân bổ 1-N: 1 Hợp đồng đoàn lớn (>= 50 khách) có thể phân bổ nhiều xe & nhiều HDV
CREATE TABLE IF NOT EXISTS trip_dispatches (
    dispatch_id         BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    order_id            INT             NOT NULL,
    vehicle_id          BIGINT          NULL,
    guide_id            BIGINT          NULL,
    driver_id           BIGINT          NULL,
    hotel_name          VARCHAR(255)    NULL,
    meeting_point       VARCHAR(255)    NULL,
    insurance_code      VARCHAR(60)     NULL,            -- VD: BV-TB-1-STD / CHUBB-QT-1B
    allocated_seats     INT             NOT NULL DEFAULT 1,
    dispatch_status     VARCHAR(30)     NOT NULL DEFAULT 'ASSIGNED', -- ASSIGNED, IN_TRANSIT, COMPLETED
    dispatched_at       DATETIME        NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT FK_Dispatch_Order   FOREIGN KEY (order_id)   REFERENCES orders(order_id) ON DELETE CASCADE,
    CONSTRAINT FK_Dispatch_Vehicle FOREIGN KEY (vehicle_id) REFERENCES fleet_vehicles(vehicle_id) ON DELETE SET NULL,
    CONSTRAINT FK_Dispatch_Guide   FOREIGN KEY (guide_id)   REFERENCES staff_guides(staff_id) ON DELETE SET NULL,
    CONSTRAINT FK_Dispatch_Driver  FOREIGN KEY (driver_id)  REFERENCES staff_guides(staff_id) ON DELETE SET NULL,
    INDEX idx_dispatch_order (order_id)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dữ liệu mẫu Đội xe & Nhân sự (PARTNER + THIRD_PARTY)
INSERT IGNORE INTO fleet_vehicles (vehicle_code, plate_number, vehicle_type, seat_capacity, owner_type, owner_name, dispatch_hotline, route_name, map_query, status) VALUES
('XE-001', '51B-482.19', 'Limousine 29 chỗ', 29, 'THIRD_PARTY', 'Vận Tải Thành Bưởi (Bên thứ 3)', '1900 6079', 'TP.HCM ↔ Đà Lạt', 'Da Lat, Lam Dong, Vietnam', 'READY'),
('XE-002', '29B-715.08', 'Hyundai Universe 45 chỗ', 45, 'PARTNER', 'Vietravel Fleet', '1900 1839', 'Hà Nội ↔ Vịnh Hạ Long', 'Ha Long Bay, Quang Ninh, Vietnam', 'ON_TRIP'),
('XE-003', '51B-319.44', 'Ford Transit 16 chỗ', 16, 'THIRD_PARTY', 'Vận Tải Phương Trang (Bên thứ 3)', '1900 6067', 'TP.HCM ↔ Cần Thơ', 'Can Tho, Vietnam', 'MAINTENANCE');

INSERT IGNORE INTO staff_guides (staff_code, full_name, role_type, phone, email, license_number, owner_type, owner_name, experience_years, status) VALUES
('NV-HDV-001', 'Nguyễn Minh Tuấn', 'HDV_NOI_DIA', '0909 123 456', 'tuan.hdv@vietravel.com', 'THE-HDV-791042', 'PARTNER', 'Vietravel', 6, 'READY'),
('NV-HDV-002', 'Trần Hoàng Long', 'HDV_QUOC_TE', '0918 456 789', 'long.hdv@saigontourist.net', 'THE-HDV-792815', 'PARTNER', 'Saigontourist', 8, 'ON_TRIP'),
('NV-HDV-003', 'Lê Thảo My', 'HDV_QUOC_TE', '0938 777 221', 'my.hdv@dulichviet.com.vn', 'THE-HDV-793110', 'PARTNER', 'Du Lịch Việt', 5, 'READY'),
('NV-TX-001', 'Phạm Văn Hùng', 'TAI_XE', '0903 654 321', 'hung.tx@phuongtrang.vn', 'GPLX-E-510928', 'THIRD_PARTY', 'Vận Tải Phương Trang (Bên thứ 3)', 11, 'ON_TRIP'),
('NV-TX-002', 'Võ Thành Tâm', 'TAI_XE', '0977 881 992', 'tam.tx@thanhbuoi.vn', 'GPLX-E-291044', 'THIRD_PARTY', 'Vận Tải Thành Bưởi (Bên thứ 3)', 9, 'READY'),
('NV-DH-001', 'Nguyễn Ngọc Ánh', 'DIEU_HANH', '0902 333 444', 'anh.dh@dulichviet.com.vn', 'DH-DLV-001', 'PARTNER', 'Du Lịch Việt', 4, 'READY');
