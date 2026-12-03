package vn.dulichviet.tourbooking.dto;

import jakarta.validation.constraints.NotBlank;

public record OAuthLoginRequest(
    @NotBlank(message = "Thiếu access token hoặc id token từ nhà cung cấp")
    String token,
    String accountType,
    String companyName,
    String taxCode
) {}
