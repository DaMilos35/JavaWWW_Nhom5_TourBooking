package vn.dulichviet.tourbooking.entity;

import jakarta.persistence.*;
import lombok.Getter;
import lombok.Setter;
import java.time.LocalDateTime;

@Getter
@Setter
@Entity
@Table(name = "trip_dispatches")
public class TripDispatch {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    @Column(name = "dispatch_id")
    private Long id;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "order_id", nullable = false)
    private TourOrder order;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "vehicle_id")
    private FleetVehicle vehicle;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "guide_id")
    private StaffGuide guide;

    @ManyToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "driver_id")
    private StaffGuide driver;

    @Column(name = "hotel_name", length = 255)
    private String hotelName;

    @Column(name = "meeting_point", length = 255)
    private String meetingPoint;

    @Column(name = "insurance_code", length = 60)
    private String insuranceCode;

    @Column(name = "allocated_seats", nullable = false)
    private Integer allocatedSeats = 1;

    @Column(name = "dispatch_status", nullable = false, length = 30)
    private String dispatchStatus = "ASSIGNED";

    @Column(name = "dispatched_at", nullable = false)
    private LocalDateTime dispatchedAt = LocalDateTime.now();
}
