package vn.dulichviet.tourbooking.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.LocalDateTime;

@Getter
@Setter
@Entity
@Table(name = "fleet_vehicles")
public class FleetVehicle {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "vehicle_id")
    private Long id;

    @Column(name = "vehicle_code", nullable = false, unique = true, length = 30)
    private String vehicleCode;

    @Column(name = "plate_number", nullable = false, unique = true, length = 30)
    private String plateNumber;

    @Column(name = "vehicle_type", nullable = false, length = 100)
    private String vehicleType;

    @Column(name = "seat_capacity", nullable = false)
    private Integer seatCapacity = 29;

    @Column(name = "owner_type", nullable = false, length = 30)
    private String ownerType = "PARTNER";

    @Column(name = "owner_name", nullable = false, length = 150)
    private String ownerName;

    @Column(name = "dispatch_hotline", nullable = false, length = 20)
    private String dispatchHotline;

    @Column(name = "route_name", length = 200)
    private String routeName;

    @Column(name = "map_query", length = 200)
    private String mapQuery;

    @Column(name = "status", nullable = false, length = 30)
    private String status = "READY";

    @Column(name = "created_at", nullable = false)
    private LocalDateTime createdAt = LocalDateTime.now();
}
