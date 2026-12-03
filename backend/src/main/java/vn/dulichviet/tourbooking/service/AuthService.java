package vn.dulichviet.tourbooking.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import vn.dulichviet.tourbooking.dto.OAuthLoginRequest;
import vn.dulichviet.tourbooking.dto.RegisterRequest;
import vn.dulichviet.tourbooking.entity.User;
import vn.dulichviet.tourbooking.exception.ApiException;
import vn.dulichviet.tourbooking.repository.UserRepository;

import java.net.URI;
import java.net.URLEncoder;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.time.Duration;
import java.time.LocalDateTime;
import java.util.Map;
import java.security.SecureRandom;
import java.util.UUID;
import java.util.concurrent.ConcurrentHashMap;

/**
 * Service xác thực & đăng ký tài khoản với bảo mật OTP qua Gmail
 */
@Service
public class AuthService {
    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final EmailService emailService;

    // Lưu trữ mã OTP trong bộ nhớ đệm an toàn với thời gian sống 5 phút
    private static final ConcurrentHashMap<String, OtpEntry> OTP_STORAGE = new ConcurrentHashMap<>();
    private static final SecureRandom SECURE_RANDOM = new SecureRandom();

    private record OtpEntry(String code, LocalDateTime expiresAt) {}

    public AuthService(UserRepository userRepository,
                       PasswordEncoder passwordEncoder,
                       EmailService emailService) {
        this.userRepository = userRepository;
        this.passwordEncoder = passwordEncoder;
        this.emailService = emailService;
    }

    /**
     * Gửi mã xác thực OTP 6 số qua Gmail để kích hoạt đăng ký
     */
    public Map<String, String> sendOtp(String email) {
        return sendOtp(email, null);
    }

    public Map<String, String> sendOtp(String email, String username) {
        if (username != null && !username.trim().isBlank()) {
            String cleanUsername = username.trim();
            if (cleanUsername.length() < 3) {
                throw new ApiException(400, "Tên đăng nhập phải có ít nhất 3 ký tự.");
            }
            if (userRepository.existsByUsername(cleanUsername)) {
                throw new ApiException(400, "Tên đăng nhập '" + cleanUsername + "' đã có người sử dụng. Vui lòng chọn tên khác.");
            }
        }
        if (email == null || email.trim().isBlank()) {
            throw new ApiException(400, "Vui lòng nhập địa chỉ email hợp lệ.");
        }
        String cleanEmail = email.trim().toLowerCase();
        if (!cleanEmail.matches("^[A-Za-z0-9+_.-]+@(.+)$")) {
            throw new ApiException(400, "Địa chỉ email không đúng định dạng.");
        }

        // Kiểm tra xem email đã được đăng ký tài khoản trước đó hay chưa
        if (userRepository.findFirstByEmailIgnoreCase(cleanEmail).isPresent()) {
            throw new ApiException(400, "Địa chỉ email '" + cleanEmail + "' đã được sử dụng bởi một tài khoản khác.");
        }

        if (!emailService.isEmailDeliveryConfigured()) {
            throw new ApiException(503, "Kênh gửi email OTP chưa được cấu hình.");
        }

        // Sinh mã OTP ngẫu nhiên 6 chữ số an toàn
        String otpCode = String.format("%06d", SECURE_RANDOM.nextInt(1_000_000));
        LocalDateTime expiresAt = LocalDateTime.now().plusMinutes(5);

        if (!emailService.sendRegistrationOtp(cleanEmail, otpCode)) {
            throw new ApiException(503, "Không gửi được email OTP. Vui lòng thử lại sau.");
        }
        OTP_STORAGE.put(cleanEmail, new OtpEntry(otpCode, expiresAt));

        return Map.of(
            "message", "Mã xác thực OTP đã được gửi về Gmail: " + cleanEmail,
            "email", cleanEmail
        );
    }

    @Transactional
    public Map<String, String> register(RegisterRequest request) {
        String username = request.username() == null ? "" : request.username().trim();
        String email = request.email() == null ? "" : request.email().trim().toLowerCase();
        String password = request.password() == null ? "" : request.password();
        if (username.isBlank() || email.isBlank() || password.length() < 6) {
            throw new ApiException(400, "Vui lòng nhập tên đăng nhập, email và mật khẩu tối thiểu 6 ký tự.");
        }
        if (userRepository.existsByUsername(username)) {
            throw new ApiException(400, "Tên đăng nhập '" + username + "' đã được sử dụng. Vui lòng chọn tên khác.");
        }
        if (userRepository.findFirstByEmailIgnoreCase(email).isPresent()) {
            throw new ApiException(400, "Địa chỉ email '" + email + "' đã được sử dụng bởi một tài khoản khác.");
        }
        if (request.phone() != null && !request.phone().trim().isBlank()) {
            String cleanPhone = request.phone().trim().replaceAll("\\s+", "");
            if (userRepository.findFirstByPhone(cleanPhone).isPresent()) {
                throw new ApiException(400, "Số điện thoại '" + cleanPhone + "' đã được đăng ký tài khoản khác.");
            }
        }

        String submittedOtp = request.otp() == null ? "" : request.otp().trim();
        OtpEntry entry = OTP_STORAGE.get(email);
        if (submittedOtp.isBlank() || entry == null || entry.expiresAt().isBefore(LocalDateTime.now())) {
            throw new ApiException(400, "Mã xác thực OTP đã hết hạn hoặc không tồn tại. Vui lòng bấm gửi lại mã.");
        }
        if (!entry.code().equals(submittedOtp)) {
            throw new ApiException(400, "Mã xác thực OTP không chính xác. Vui lòng kiểm tra lại hòm thư Gmail.");
        }
        OTP_STORAGE.remove(email, entry);

        User user = new User();
        user.setUsername(username);
        user.setEmail(email);
        user.setPassword(passwordEncoder.encode(password));
        user.setFullName(request.fullName() == null || request.fullName().isBlank() ? username : request.fullName());
        user.setRole("CUSTOMER");
        user.setPhone(request.phone() == null ? "" : request.phone());
        user.setAddress("");
        user.setActive(true);
        user.setCreatedAt(LocalDateTime.now());
        User saved = userRepository.save(user);

        // Gửi email chào mừng bất đồng bộ (@Async)
        emailService.sendWelcomeEmail(saved.getEmail(), saved.getFullName());

        return Map.of("message", "Đăng ký tài khoản thành công.");
    }

    @Transactional
    public User authenticateOAuth(String provider, OAuthLoginRequest request) {
        String token = request != null && request.token() != null ? request.token().trim() : "";
        if (token.isBlank()) {
            throw new ApiException(400, "Thiếu token xác thực từ " + provider + ".");
        }

        OAuthProfile profile = "facebook".equalsIgnoreCase(provider)
            ? verifyFacebookToken(token)
            : verifyGoogleToken(token);

        User user = userRepository.findFirstByEmailIgnoreCase(profile.email()).orElse(null);
        if (user == null) {
            user = new User();
            user.setUsername(buildUniqueUsername(provider, profile.email(), profile.providerId()));
            user.setEmail(profile.email());
            user.setPassword(passwordEncoder.encode(UUID.randomUUID().toString()));
            user.setFullName(profile.fullName());
            user.setRole("CUSTOMER");
            user.setPhone("");
            user.setAddress("");
            user.setActive(true);
            user.setCreatedAt(LocalDateTime.now());
            user = userRepository.save(user);
            emailService.sendWelcomeEmail(user.getEmail(), user.getFullName());
        } else if (Boolean.FALSE.equals(user.getActive())) {
            throw new ApiException(403, "Tài khoản đã bị khóa.");
        }
        return user;
    }

    private OAuthProfile verifyGoogleToken(String token) {
        try {
            HttpClient client = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(8))
                .build();
            HttpRequest req;
            if (token.split("\\.").length == 3) {
                String url = "https://oauth2.googleapis.com/tokeninfo?id_token="
                    + URLEncoder.encode(token, StandardCharsets.UTF_8);
                req = HttpRequest.newBuilder(URI.create(url))
                    .timeout(Duration.ofSeconds(10))
                    .GET()
                    .build();
            } else {
                req = HttpRequest.newBuilder(URI.create("https://www.googleapis.com/oauth2/v3/userinfo"))
                    .timeout(Duration.ofSeconds(10))
                    .header("Authorization", "Bearer " + token)
                    .GET()
                    .build();
            }
            HttpResponse<String> resp = client.send(req, HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() != 200) {
                throw new ApiException(401, "Token Google không hợp lệ hoặc đã hết hạn.");
            }
            JsonNode json = new ObjectMapper().readTree(resp.body());
            String email = json.path("email").asText("").trim().toLowerCase();
            if (email.isBlank()) {
                throw new ApiException(401, "Không lấy được email từ tài khoản Google.");
            }
            if (json.has("email_verified") && !json.path("email_verified").asBoolean(true)
                && !"true".equalsIgnoreCase(json.path("email_verified").asText(""))) {
                throw new ApiException(401, "Email Google chưa được xác minh.");
            }
            String fullName = json.path("name").asText("").trim();
            if (fullName.isBlank()) {
                fullName = email.substring(0, email.indexOf('@'));
            }
            String sub = json.path("sub").asText("");
            return new OAuthProfile(sub, email, fullName);
        } catch (ApiException e) {
            throw e;
        } catch (Exception e) {
            throw new ApiException(502, "Không thể kết nối máy chủ xác thực Google.");
        }
    }

    private OAuthProfile verifyFacebookToken(String token) {
        try {
            HttpClient client = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(8))
                .build();
            String url = "https://graph.facebook.com/me?fields=id,name,email&access_token="
                + URLEncoder.encode(token, StandardCharsets.UTF_8);
            HttpRequest req = HttpRequest.newBuilder(URI.create(url))
                .timeout(Duration.ofSeconds(10))
                .GET()
                .build();
            HttpResponse<String> resp = client.send(req, HttpResponse.BodyHandlers.ofString());
            if (resp.statusCode() != 200) {
                throw new ApiException(401, "Token Facebook không hợp lệ hoặc đã hết hạn.");
            }
            JsonNode json = new ObjectMapper().readTree(resp.body());
            String fbId = json.path("id").asText("").trim();
            if (fbId.isBlank()) {
                throw new ApiException(401, "Không lấy được thông tin tài khoản Facebook.");
            }
            String email = json.path("email").asText("").trim().toLowerCase();
            if (email.isBlank()) {
                email = "fb_" + fbId + "@facebook.local";
            }
            String fullName = json.path("name").asText("").trim();
            if (fullName.isBlank()) {
                fullName = "Facebook User";
            }
            return new OAuthProfile(fbId, email, fullName);
        } catch (ApiException e) {
            throw e;
        } catch (Exception e) {
            throw new ApiException(502, "Không thể kết nối máy chủ xác thực Facebook.");
        }
    }

    private String buildUniqueUsername(String provider, String email, String providerId) {
        String prefix = "facebook".equalsIgnoreCase(provider) ? "fb_" : "gg_";
        String baseSource = email.contains("@") && !email.endsWith("@facebook.local")
            ? email.substring(0, email.indexOf('@'))
            : (providerId == null || providerId.isBlank() ? "user" : providerId);
        String sanitized = baseSource.replaceAll("[^a-zA-Z0-9_]", "_");
        if (sanitized.isBlank()) sanitized = "user";
        String base = (prefix + sanitized);
        if (base.length() > 38) base = base.substring(0, 38);
        String candidate = base;
        int suffix = 1;
        while (userRepository.existsByUsername(candidate)) {
            candidate = base + "_" + suffix++;
        }
        return candidate;
    }

    private record OAuthProfile(String providerId, String email, String fullName) {}
}
