package vn.dulichviet.tourbooking.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.LocalDateTime;

@Getter
@Setter
@Entity
@Table(name = "staff_guides")
public class StaffGuide {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "staff_id")
    private Long id;

    @Column(name = "staff_code", nullable = false, unique = true, length = 30)
    private String staffCode;

    @Column(name = "full_name", nullable = false, length = 150)
    private String fullName;

    @Column(name = "role_type", nullable = false, length = 40)
    private String roleType;

    @Column(name = "phone", nullable = false, length = 20)
    private String phone;

    @Column(name = "email", length = 150)
    private String email;

    @Column(name = "license_number", nullable = false, length = 60)
    private String licenseNumber;

    @Column(name = "owner_type", nullable = false, length = 30)
    private String ownerType = "PARTNER";

    @Column(name = "owner_name", nullable = false, length = 150)
    private String ownerName;

    @Column(name = "experience_years", nullable = false)
    private Integer experienceYears = 3;

    @Column(name = "status", nullable = false, length = 30)
    private String status = "READY";

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
}
