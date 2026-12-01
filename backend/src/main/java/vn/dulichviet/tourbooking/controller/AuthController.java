package vn.dulichviet.tourbooking.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.context.SecurityContext;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;
import vn.dulichviet.tourbooking.config.CustomUserDetails;
import vn.dulichviet.tourbooking.dto.ForgotPasswordRequest;
import vn.dulichviet.tourbooking.dto.OAuthLoginRequest;
import vn.dulichviet.tourbooking.dto.RegisterRequest;
import vn.dulichviet.tourbooking.dto.ResetPasswordRequest;
import vn.dulichviet.tourbooking.dto.VerifyOtpRequest;
import vn.dulichviet.tourbooking.entity.User;
import vn.dulichviet.tourbooking.service.AuthService;
import vn.dulichviet.tourbooking.service.PasswordResetService;

import java.util.Map;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final AuthService authService;
    private final PasswordResetService passwordResetService;

    public AuthController(AuthService authService, PasswordResetService passwordResetService) {
        this.authService = authService;
        this.passwordResetService = passwordResetService;
    }

    @GetMapping("/csrf")
    public ResponseEntity<Void> getCsrfToken(CsrfToken csrfToken) {
        // Access the deferred token so CookieCsrfTokenRepository writes XSRF-TOKEN.
        csrfToken.getToken();
        return ResponseEntity.noContent().build();
    }

    @PostMapping("/send-otp")
    public ResponseEntity<Map<String, String>> sendOtp(@RequestBody Map<String, String> body) {
        String email = body != null ? body.get("email") : null;
        String username = body != null ? body.get("username") : null;
        return ResponseEntity.ok(authService.sendOtp(email, username));
    }

    @PostMapping("/register")
    public ResponseEntity<Map<String, String>> register(@Valid @RequestBody RegisterRequest request) {
        return ResponseEntity.ok(authService.register(request));
    }

    @PostMapping("/oauth/{provider}")
    public ResponseEntity<Map<String, Object>> oauthLogin(
            @PathVariable String provider,
            @Valid @RequestBody OAuthLoginRequest request,
            HttpServletRequest servletRequest,
            HttpServletResponse servletResponse) {
        User user = authService.authenticateOAuth(provider, request);
        CustomUserDetails details = new CustomUserDetails(user);
        UsernamePasswordAuthenticationToken auth = new UsernamePasswordAuthenticationToken(
            details, null, details.getAuthorities()
        );
        SecurityContext context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(auth);
        SecurityContextHolder.setContext(context);
        new HttpSessionSecurityContextRepository().saveContext(context, servletRequest, servletResponse);

        String accountType = "ENTERPRISE".equalsIgnoreCase(request.accountType()) ? "ENTERPRISE" : "PERSONAL";
        return ResponseEntity.ok(Map.ofEntries(
            Map.entry("userId", user.getId()),
            Map.entry("username", user.getUsername()),
            Map.entry("email", user.getEmail()),
            Map.entry("role", user.getRole()),
            Map.entry("fullName", user.getFullName() != null ? user.getFullName() : user.getUsername()),
            Map.entry("phone", user.getPhone() != null ? user.getPhone() : ""),
            Map.entry("address", user.getAddress() != null ? user.getAddress() : ""),
            Map.entry("membershipTier", user.getMembershipTier() != null ? user.getMembershipTier() : "STANDARD"),
            Map.entry("loyaltyPoints", user.getLoyaltyPoints() != null ? user.getLoyaltyPoints() : 0),
            Map.entry("totalSpent", user.getTotalSpent() != null ? user.getTotalSpent() : java.math.BigDecimal.ZERO),
            Map.entry("accountType", accountType),
            Map.entry("oauthProvider", "facebook".equalsIgnoreCase(provider) ? "Facebook" : "Google")
        ));
    }

    /**
     * 1. API yêu cầu gửi mã xác thực (hỗ trợ cả kênh Email và Phone SMS)
     */
    @PostMapping({"/password/forgot", "/forgot-password"})
    public ResponseEntity<Map<String, Object>> forgotPassword(
            @Valid @RequestBody ForgotPasswordRequest request,
            HttpServletRequest servletRequest) {
        String clientIp = extractClientIp(servletRequest);
        return ResponseEntity.ok(passwordResetService.requestReset(request, clientIp));
    }

    /**
     * 2. API xác thực OTP (đối với số điện thoại) và cấp Reset Token tạm thời
     */
    @PostMapping({"/password/verify-otp", "/verify-otp"})
    public ResponseEntity<Map<String, Object>> verifyOtp(
            @Valid @RequestBody VerifyOtpRequest request,
            HttpServletRequest servletRequest) {
        String clientIp = extractClientIp(servletRequest);
        return ResponseEntity.ok(passwordResetService.verifyOtp(request, clientIp));
    }

    /**
     * 3. API đặt lại mật khẩu mới (xác thực qua Reset Token từ link email hoặc qua OTP token)
     */
    @PostMapping({"/password/reset", "/reset-password"})
    public ResponseEntity<Map<String, Object>> resetPassword(
            @Valid @RequestBody ResetPasswordRequest request,
            HttpServletRequest servletRequest) {
        String clientIp = extractClientIp(servletRequest);
        return ResponseEntity.ok(passwordResetService.resetPassword(request, clientIp));
    }

    @GetMapping("/me")
    public ResponseEntity<Map<String, Object>> getCurrentUser(@AuthenticationPrincipal UserDetails userDetails) {
        if (userDetails == null) {
            return ResponseEntity.status(401).body(Map.of("message", "Chưa đăng nhập"));
        }
        if (userDetails instanceof CustomUserDetails customUser) {
            var user = customUser.getUser();
            return ResponseEntity.ok(Map.of(
                "userId", user.getId(),
                "username", user.getUsername(),
                "email", user.getEmail(),
                "role", user.getRole(),
                "fullName", user.getFullName() != null ? user.getFullName() : user.getUsername(),
                "phone", user.getPhone() != null ? user.getPhone() : "",
                "address", user.getAddress() != null ? user.getAddress() : "",
                "membershipTier", user.getMembershipTier() != null ? user.getMembershipTier() : "STANDARD",
                "loyaltyPoints", user.getLoyaltyPoints() != null ? user.getLoyaltyPoints() : 0,
                "totalSpent", user.getTotalSpent() != null ? user.getTotalSpent() : java.math.BigDecimal.ZERO
            ));
        }
        return ResponseEntity.status(401).build();
    }

    private String extractClientIp(HttpServletRequest request) {
        if (request == null) return "127.0.0.1";
        String xf = request.getHeader("X-Forwarded-For");
        if (xf != null && !xf.isBlank()) {
            return xf.split(",")[0].trim();
        }
        return request.getRemoteAddr() != null ? request.getRemoteAddr() : "127.0.0.1";
    }
}
