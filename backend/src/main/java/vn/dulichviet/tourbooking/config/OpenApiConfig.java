package vn.dulichviet.tourbooking.config;

import io.swagger.v3.oas.models.OpenAPI;
import io.swagger.v3.oas.models.info.Contact;
import io.swagger.v3.oas.models.info.Info;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;

@Configuration
public class OpenApiConfig {

    /**
     * Cấu hình tài liệu OpenAPI / Swagger UI cho hệ thống Du Lịch Việt.
     */
    @Bean
    public OpenAPI tourBookingOpenAPI() {
        return new OpenAPI()
            .info(new Info()
                .title("Du Lịch Việt - TourBooking REST API")
                .version("1.0.0")
                .description("Tài liệu RESTful API cho Đề tài 49: Website giới thiệu và đăng ký tour du lịch trực tuyến (B2C & B2B MICE).")
                .contact(new Contact()
                    .name("Nhóm 5 - DHKTPM19ATT (IUH)")
                    .url("https://github.com/DaMilos35/JavaWWW_Nhom5_TourBooking")));
    }
}

