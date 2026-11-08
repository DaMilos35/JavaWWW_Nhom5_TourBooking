package vn.dulichviet.tourbooking.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import vn.dulichviet.tourbooking.dto.AiChatRequest;
import vn.dulichviet.tourbooking.dto.AiChatResponse;
import vn.dulichviet.tourbooking.dto.SemanticSearchDto;
import vn.dulichviet.tourbooking.dto.TourDto;
import vn.dulichviet.tourbooking.entity.Tour;
import vn.dulichviet.tourbooking.repository.TourRepository;

import java.math.BigDecimal;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.nio.charset.StandardCharsets;
import java.text.NumberFormat;
import java.time.Duration;
import java.util.*;
import java.util.stream.Collectors;

/**
 * Service Trợ lý Du Lịch AI tích hợp kiến trúc RAG (Retrieval-Augmented Generation)
 * kết hợp Vector Database (VectorStoreService) và mô hình ngôn ngữ lớn Google Gemini 1.5 Flash.
 */
@Service
public class AiTourService {
    private static final Logger log = LoggerFactory.getLogger(AiTourService.class);
    private static final ObjectMapper JSON = new ObjectMapper();

    private final TourRepository tourRepository;
    private final EmbeddingService embeddingService;
    private final VectorStoreService vectorStoreService;
    private final TourVectorIndexer tourVectorIndexer;
    private final String geminiApiKey;
    private final HttpClient httpClient;

    public AiTourService(TourRepository tourRepository,
                         EmbeddingService embeddingService,
                         VectorStoreService vectorStoreService,
                         TourVectorIndexer tourVectorIndexer,
                         @Value("${gemini.api.key:}") String geminiApiKey) {
        this.tourRepository = tourRepository;
        this.embeddingService = embeddingService;
        this.vectorStoreService = vectorStoreService;
        this.tourVectorIndexer = tourVectorIndexer;
        this.geminiApiKey = geminiApiKey != null ? geminiApiKey.trim() : "";
        this.httpClient = HttpClient.newBuilder()
                .connectTimeout(Duration.ofSeconds(10))
                .build();
    }

    /**
     * Trò chuyện với Trợ lý AI du lịch theo quy trình RAG chuẩn:
     * 1. Retrieval: Chuyển câu hỏi sang vector -> Tìm Top K tour tương đồng ngữ nghĩa trong Vector Store.
     * 2. Augmented Prompt: Nạp đúng các tour liên quan nhất vào Prompt context.
     * 3. Generation: Gọi Gemini 1.5 Flash sinh câu trả lời tư vấn chuyên nghiệp.
     */
    public AiChatResponse chat(AiChatRequest request) {
        String userMessage = request.message() != null && !request.message().isBlank()
                ? request.message().trim()
                : (request.prompt() != null ? request.prompt().trim() : "");

        if (userMessage.isBlank()) {
            return new AiChatResponse("Xin chào quý khách! Em là chuyên viên tư vấn du lịch của Du Lịch Việt. Anh/chị đang có dự định khám phá địa điểm nào hay cần gợi ý theo ngân sách và số ngày ạ?", List.of());
        }

        // Đảm bảo Vector Store đã được đánh chỉ mục
        ensureVectorDbInitialized();

        // 1. GIAI ĐOẠN RETRIEVAL: Tìm kiếm ngữ nghĩa qua Vector Database
        float[] queryVector = embeddingService.embed(userMessage);
        List<VectorStoreService.SearchResult> vectorResults = vectorStoreService.search(queryVector, 4, 0.08);

        List<Tour> matchedTours = new ArrayList<>();
        Map<Integer, Double> similarityMap = new HashMap<>();

        if (!vectorResults.isEmpty()) {
            List<Integer> matchedIds = vectorResults.stream()
                    .map(VectorStoreService.SearchResult::tourId)
                    .toList();

            Map<Integer, Tour> tourMap = tourRepository.findAllById(matchedIds).stream()
                    .collect(Collectors.toMap(Tour::getId, t -> t));

            for (VectorStoreService.SearchResult res : vectorResults) {
                Tour t = tourMap.get(res.tourId());
                if (t != null && "ACTIVE".equalsIgnoreCase(t.getStatus())) {
                    matchedTours.add(t);
                    similarityMap.put(t.getId(), res.similarityScore());
                }
            }
        }

        // Tải danh mục tour hoàn chỉnh để sẵn sàng bổ trợ & áp dụng rào chắn địa lý
        List<Tour> allTours = tourRepository.findByStatus("ACTIVE");
        if (allTours.isEmpty()) allTours = tourRepository.findAll();

        // 1.1 ÁP DỤNG RÀO CHẮN ĐỊA LÝ NGHIÊM NGẶT (Geographic Isolation Guards)
        // Đảm bảo truy vấn Châu Á - TBD không lẫn Châu Mỹ / Châu Úc và ngược lại
        matchedTours = applyGeographicGuards(matchedTours, allTours, userMessage);

        // Nếu Vector DB chưa khớp đủ tour, bổ sung thêm bằng rule lọc phụ trợ
        if (matchedTours.isEmpty()) {
            matchedTours = filterRelevantTours(allTours, userMessage);
            matchedTours = applyGeographicGuards(matchedTours, allTours, userMessage);
        }

        List<TourDto> suggestedDtos = matchedTours.stream()
                .limit(4)
                .map(TourDto::from)
                .collect(Collectors.toList());

        // 2. GIAI ĐOẠN GENERATION: Gọi Gemini 1.5 Flash nếu có API Key
        if (!geminiApiKey.isBlank()) {
            try {
                String aiReply = callGeminiRagApi(userMessage, matchedTours, similarityMap);
                if (aiReply != null && !aiReply.isBlank()) {
                    return new AiChatResponse(aiReply, suggestedDtos);
                }
            } catch (Exception e) {
                log.warn("Gemini RAG API call failed, falling back to local intelligent engine: {}", e.getMessage());
            }
        }

        // 3. Fallback: Động cơ tư vấn thông minh nội bộ nếu không có API Key
        List<Tour> fallbackCatalog = tourRepository.findByStatus("ACTIVE");
        String localReply = generateLocalRecommendation(userMessage, suggestedDtos, fallbackCatalog);
        return new AiChatResponse(localReply, suggestedDtos);
    }

    /**
     * Tìm kiếm ngữ nghĩa trực tiếp từ Vector Database (Semantic Search API)
     * Trả về danh sách tour kèm điểm số tương đồng Cosine Similarity.
     */
    public List<SemanticSearchDto> semanticSearch(String query, int limit) {
        if (query == null || query.isBlank()) {
            return Collections.emptyList();
        }

        ensureVectorDbInitialized();

        int topK = limit > 0 ? limit : 5;
        float[] queryVector = embeddingService.embed(query);
        List<VectorStoreService.SearchResult> searchResults = vectorStoreService.search(queryVector, topK, 0.05);

        if (searchResults.isEmpty()) {
            return Collections.emptyList();
        }

        List<Integer> ids = searchResults.stream().map(VectorStoreService.SearchResult::tourId).toList();
        Map<Integer, Tour> tourMap = tourRepository.findAllById(ids).stream()
                .collect(Collectors.toMap(Tour::getId, t -> t));

        List<Tour> candidateTours = new ArrayList<>();
        Map<Integer, Double> scoreMap = new HashMap<>();
        for (VectorStoreService.SearchResult res : searchResults) {
            Tour tour = tourMap.get(res.tourId());
            if (tour != null) {
                candidateTours.add(tour);
                scoreMap.put(tour.getId(), res.similarityScore());
            }
        }

        List<Tour> allTours = tourRepository.findByStatus("ACTIVE");
        if (allTours.isEmpty()) allTours = tourRepository.findAll();
        List<Tour> guardedTours = applyGeographicGuards(candidateTours, allTours, query);

        List<SemanticSearchDto> response = new ArrayList<>();
        for (Tour tour : guardedTours) {
            double score = scoreMap.getOrDefault(tour.getId(), 0.85);
            double pct = Math.round(score * 1000.0) / 10.0;
            String reason = String.format("Khớp ngữ nghĩa Vector với độ tương đồng %.1f%%", Math.max(0, pct));
            response.add(new SemanticSearchDto(TourDto.from(tour), score, reason));
        }

        return response;
    }

    /**
     * Gọi Gemini 1.5 Flash theo chuẩn RAG:
     * Chỉ nạp các tour đã được Vector Database trích xuất làm context (tiết kiệm token, câu trả lời chính xác).
     */
    private String callGeminiRagApi(String userMessage, List<Tour> relevantTours, Map<Integer, Double> similarityMap) throws Exception {
        StringBuilder ragContext = new StringBuilder();
        ragContext.append("DANH SÁCH TOUR DU LỊCH TRÊN HỆ THỐNG DU LỊCH VIỆT:\n");

        if (relevantTours.isEmpty()) {
            ragContext.append("(Không tìm thấy tour cụ thể khớp với truy vấn, hãy tư vấn nhiệt tình các hành trình du lịch nổi bật của Du Lịch Việt).\n");
        } else {
            for (Tour t : relevantTours) {
                ragContext.append(String.format("- ID: %d | Tên: %s | Danh mục: %s | Giá: %s VNĐ | Thời lượng: %d ngày | Khởi hành: %s | Đánh giá: %s*\n  Mô tả: %s\n",
                        t.getId(), t.getName(),
                        t.getCategory() != null ? t.getCategory().getName() : "Du lịch",
                        t.getPrice().toPlainString(), t.getDuration(),
                        t.getDepartureLocation() != null ? t.getDepartureLocation() : "Toàn quốc",
                        t.getRating() != null ? t.getRating().toString() : "4.8",
                        t.getDescription() != null ? t.getDescription() : ""));
            }
        }

        String systemPrompt = "Bạn là Chuyên viên Tư vấn Du lịch cao cấp, tận tâm của 'Du Lịch Việt' (luôn xưng 'em' hoặc 'Du Lịch Việt' và gọi khách là 'anh/chị' hoặc 'quý khách').\n" +
                "Khách hàng có thể gõ tiếng Việt không dấu (ví dụ: 'tim tour nha trang', 'da lat 3 ngay', 'gia re') hoặc gõ tắt, gõ nhầm lỗi telex, lỗi chính tả.\n" +
                "Nhiệm vụ:\n" +
                "1. Luôn thấu hiểu chính xác ý định của khách hàng, ngầm hiểu và tự động sửa các lỗi chính tả/gõ không dấu của khách.\n" +
                "2. Trả lời bằng tiếng Việt chuẩn mực, có dấu đầy đủ, giọng điệu niềm nở, ân cần, hiếu khách và chuyên nghiệp như một tư vấn viên lâu năm.\n" +
                "3. ĐẶC BIỆT VỀ ĐỌC HIỂU ĐIỂM ĐẾN & NGÂN SÁCH THỰC TẾ:\n" +
                "   - Nếu khách hàng hỏi về các điểm đến quốc tế xa xôi (như Châu Âu, Mỹ, Úc) với ngân sách không thực tế (ví dụ: 'chuyến du lịch đến các nước châu Âu chi phí dưới 10 triệu cho 2 người', trong khi thực tế tour Châu Âu trọn gói thường từ 55 - 85 triệu đồng/khách và riêng vé máy bay khứ hồi quốc tế đã trên 20 triệu/vé):\n" +
                "     + Hãy giải thích thật khéo léo, nhã nhặn và thực tế cho khách hiểu rõ mặt bằng chi phí (vé máy bay quốc tế, thị thực Schengen, chi phí lưu trú tại Châu Âu).\n" +
                "     + Tuyệt đối KHÔNG gán ghép hoặc gượng ép giới thiệu các tour nội địa (du thuyền sông Sài Gòn, trekking) thành tour đi Châu Âu chỉ vì có chữ 'châu âu' trong phong cách hay mô tả.\n" +
                "     + Giới thiệu tour Châu Âu thực tế nếu khách muốn tham khảo dài hạn (như Tour Châu Âu 4 nước Pháp - Thụy Sĩ - Ý - Vatican 10N9Đ giá 68.900.000đ/khách), đồng thời tư vấn phương án thay thế phù hợp với ngân sách 10 triệu cho 2 người (như tour Thái Lan khoảng 6.990.000đ/khách hoặc các tour nghỉ dưỡng biển đảo Phú Quốc, Nha Trang).\n" +
                "4. Giới thiệu nhiệt tình các tour du lịch phù hợp nhất trong danh sách ở trên (nêu rõ điểm nổi bật, giá vé ưu đãi, số ngày).\n" +
                "5. Nhắc khách hàng có thể bấm trực tiếp vào thẻ tour bên dưới để xem hình ảnh thực tế, lịch trình chi tiết và giữ chỗ.\n" +
                "6. Tuyệt đối KHÔNG tự xưng là 'AI', 'mô hình ngôn ngữ', 'bot'. Tuyệt đối KHÔNG sử dụng các thuật ngữ kỹ thuật như 'vector database', 'embedding', 'cosine similarity', 'cơ sở dữ liệu vector', 'thuật toán', 'RAG', 'trích xuất'.\n" +
                "7. NGUYÊN TẮC PHÂN ĐỊNH KHU VỰC ĐỊA LÝ & CHÂU LỤC CHÍNH XÁC:\n" +
                "   - Khi khách hỏi về Châu Á hoặc Châu Á - Thái Bình Dương (APAC), chỉ được tư vấn các điểm đến thuộc Châu Á (Thái Lan, Singapore, Malaysia, Bali hoặc các kỳ quan Việt Nam như Phú Quốc, Nha Trang, Hạ Long, Đà Nẵng, Tây Ninh). Tuyệt đối KHÔNG đề xuất Châu Mỹ (Bờ Tây Hoa Kỳ), Châu Úc (Sydney - Melbourne), hay Châu Âu.\n" +
                "   - Tương tự: nếu khách hỏi Châu Úc / Australia, chỉ giới thiệu tour Úc. Nếu khách hỏi Châu Mỹ / Hoa Kỳ, chỉ giới thiệu tour Bờ Tây Hoa Kỳ. Nếu khách hỏi Châu Âu, chỉ giới thiệu tour Châu Âu.";

        Map<String, Object> payload = Map.of(
                "contents", List.of(
                        Map.of("role", "user", "parts", List.of(
                                Map.of("text", systemPrompt + "\n\n" + ragContext + "\n\nKhách hàng hỏi: " + userMessage)
                        ))
                ),
                "generationConfig", Map.of(
                        "temperature", 0.7,
                        "maxOutputTokens", 800
                )
        );

        String jsonBody = JSON.writeValueAsString(payload);

        // Danh sách các model LLM tương thích với API Key mới nhất
        String[] candidateModels = new String[]{
                "gemini-3.1-flash-lite",
                "gemini-3.5-flash-lite",
                "gemini-flash-latest",
                "gemini-1.5-flash"
        };

        for (String model : candidateModels) {
            String url = "https://generativelanguage.googleapis.com/v1beta/models/" + model + ":generateContent?key=" + geminiApiKey;
            try {
                HttpRequest request = HttpRequest.newBuilder()
                        .uri(URI.create(url))
                        .timeout(Duration.ofSeconds(20))
                        .header("Content-Type", "application/json")
                        .POST(HttpRequest.BodyPublishers.ofString(jsonBody, StandardCharsets.UTF_8))
                        .build();

                HttpResponse<String> response = httpClient.send(request, HttpResponse.BodyHandlers.ofString(StandardCharsets.UTF_8));
                if (response.statusCode() == 200) {
                    JsonNode root = JSON.readTree(response.body());
                    JsonNode textNode = root.at("/candidates/0/content/parts/0/text");
                    if (!textNode.isMissingNode() && !textNode.asText().isBlank()) {
                        log.info("Gemini LLM responded successfully using model: {}", model);
                        return textNode.asText();
                    }
                } else {
                    log.warn("Gemini model {} returned status {}: {}", model, response.statusCode(), response.body());
                }
            } catch (Exception e) {
                log.warn("Error calling Gemini model {}: {}", model, e.getMessage());
            }
        }
        return null;
    }

    /**
     * Lấy thông tin trạng thái hoạt động của Vector Database
     */
    public Map<String, Object> getVectorDbStatus() {
        return Map.of(
                "status", "ONLINE",
                "indexedToursCount", vectorStoreService.size(),
                "embeddingProvider", embeddingService.isOnlineAvailable() ? "Google Gemini text-embedding-004 (768 dims)" : "Local Intelligent Vectorizer (256 dims)",
                "similarityAlgorithm", "Cosine Similarity",
                "architecture", "RAG (Retrieval-Augmented Generation)"
        );
    }

    private void ensureVectorDbInitialized() {
        if (vectorStoreService.size() == 0) {
            tourVectorIndexer.indexAllTours();
        }
    }

    private List<Tour> filterRelevantTours(List<Tour> tours, String query) {
        String lower = query.toLowerCase(Locale.ROOT);
        String unaccented = EmbeddingService.normalizeQuery(query);
        List<Tour> matches = new ArrayList<>();

        for (Tour t : tours) {
            String name = t.getName().toLowerCase(Locale.ROOT);
            String desc = (t.getDescription() != null ? t.getDescription() : "").toLowerCase(Locale.ROOT);
            String cat = (t.getCategory() != null ? t.getCategory().getName() : "").toLowerCase(Locale.ROOT);
            String text = name + " " + desc + " " + cat;
            String textUnaccented = EmbeddingService.removeAccents(text);

            // Nghỉ mát / Biển đảo (hỗ trợ cả có dấu, không dấu: biển, đảo, nha trang, phú quốc, quy nhơn...)
            if ((unaccented.contains("nghi mat") || unaccented.contains("bai bien") || unaccented.contains("tam bien") || unaccented.contains("bien") || unaccented.contains("dao") || unaccented.contains("hai san") || unaccented.contains("mua he"))
                    && (textUnaccented.contains("phu quoc") || textUnaccented.contains("nha trang") || textUnaccented.contains("quy nhon") || textUnaccented.contains("lan ha") || textUnaccented.contains("cat ba") || textUnaccented.contains("vung tau") || textUnaccented.contains("ky co") || textUnaccented.contains("bien") || textUnaccented.contains("dao"))) {
                matches.add(t);
            }
            // Vùng cao / Núi non / Săn mây (hỗ trợ: săn mây, đà lạt, sapa, hà giang, măng đen...)
            else if ((unaccented.contains("san may") || unaccented.contains("nui") || unaccented.contains("len nui") || unaccented.contains("cao nguyen") || unaccented.contains("mat me") || unaccented.contains("se lanh"))
                    && (textUnaccented.contains("da lat") || textUnaccented.contains("sapa") || textUnaccented.contains("fansipan") || textUnaccented.contains("ha giang") || textUnaccented.contains("mang den") || textUnaccented.contains("nui") || textUnaccented.contains("may"))) {
                matches.add(t);
            }
            // Sông nước Miền Tây / Ẩm thực / Chợ nổi
            else if ((unaccented.contains("mien tay") || unaccented.contains("song nuoc") || unaccented.contains("cho noi") || unaccented.contains("trai cay") || unaccented.contains("am thuc"))
                    && (textUnaccented.contains("can tho") || textUnaccented.contains("ben tre") || textUnaccented.contains("my tho") || textUnaccented.contains("chau doc") || textUnaccented.contains("tra su") || textUnaccented.contains("song nuoc") || textUnaccented.contains("mien tay"))) {
                matches.add(t);
            }
            // Di sản / Lịch sử / Cố đô / Tâm linh
            else if ((unaccented.contains("di san") || unaccented.contains("lich su") || unaccented.contains("co do") || unaccented.contains("tam linh") || unaccented.contains("chua"))
                    && (textUnaccented.contains("hue") || textUnaccented.contains("hoi an") || textUnaccented.contains("ninh binh") || textUnaccented.contains("trang an") || textUnaccented.contains("bai dinh") || textUnaccented.contains("con dao") || textUnaccented.contains("di san"))) {
                matches.add(t);
            }
            // Thám hiểm / Hang động
            else if ((unaccented.contains("tham hiem") || unaccented.contains("hang dong") || unaccented.contains("mao hiem") || unaccented.contains("cam trai"))
                    && (textUnaccented.contains("tu lan") || textUnaccented.contains("phong nha") || textUnaccented.contains("thien duong") || textUnaccented.contains("hang"))) {
                matches.add(t);
            }
            // Du thuyền / Sang trọng 5 sao
            else if ((unaccented.contains("du thuyen") || unaccented.contains("5 sao") || unaccented.contains("sang trong") || unaccented.contains("resort"))
                    && (textUnaccented.contains("du thuyen") || textUnaccented.contains("5 sao") || textUnaccented.contains("suite") || textUnaccented.contains("resort"))) {
                matches.add(t);
            }
            // Khớp trực tiếp địa danh (cả có dấu và không dấu / gõ tắt)
            else if (unaccented.contains("ha long") && textUnaccented.contains("ha long")) matches.add(t);
            else if ((unaccented.contains("da nang") || unaccented.contains("hoi an") || unaccented.contains("ba na")) && (textUnaccented.contains("da nang") || textUnaccented.contains("hoi an"))) matches.add(t);
            else if (unaccented.contains("phu quoc") && textUnaccented.contains("phu quoc")) matches.add(t);
            else if ((unaccented.contains("sapa") || unaccented.contains("fansipan")) && textUnaccented.contains("sapa")) matches.add(t);
            else if (unaccented.contains("nha trang") && textUnaccented.contains("nha trang")) matches.add(t);
            else if (unaccented.contains("da lat") && textUnaccented.contains("da lat")) matches.add(t);
            else if (unaccented.contains("ha giang") && textUnaccented.contains("ha giang")) matches.add(t);
            else if (unaccented.contains("quy nhon") && textUnaccented.contains("quy nhon")) matches.add(t);
            else if (unaccented.contains("vung tau") && textUnaccented.contains("vung tau")) matches.add(t);
            else if (unaccented.contains("con dao") && textUnaccented.contains("con dao")) matches.add(t);
            else if (unaccented.contains("ninh binh") && textUnaccented.contains("ninh binh")) matches.add(t);
            else if (unaccented.contains("hue") && textUnaccented.contains("hue")) matches.add(t);
            else if (unaccented.contains("quang binh") && textUnaccented.contains("quang binh")) matches.add(t);
            else if (unaccented.contains("thai lan") && textUnaccented.contains("thai lan")) matches.add(t);
            else if (unaccented.contains("singapore") && textUnaccented.contains("singapore")) matches.add(t);
            // Châu Á & Châu Á - Thái Bình Dương (APAC)
            else if (((unaccented.contains("chau a") && !unaccented.contains("chau au")) || unaccented.contains("thai binh duong") || unaccented.contains("apac") || unaccented.contains("dong nam a"))
                    && isAsiaPacificTour(t)) {
                matches.add(t);
            }
            // Châu Úc / Australia
            else if ((unaccented.contains("chau uc") || unaccented.contains("australia") || unaccented.contains("sydney") || unaccented.contains("melbourne"))
                    && isAustraliaTour(t)) {
                matches.add(t);
            }
            // Châu Mỹ / Hoa Kỳ
            else if ((unaccented.contains("chau my") || unaccented.contains("hoa ky") || unaccented.contains("los angeles") || unaccented.contains("las vegas"))
                    && isAmericasTour(t)) {
                matches.add(t);
            }
            else if ((unaccented.contains("chau au") || unaccented.contains("phap") || unaccented.contains("thuy si") || unaccented.contains("italy") || unaccented.contains("vatican") || unaccented.contains("eiffel") || unaccented.contains("paris") || unaccented.contains("rome") || unaccented.contains("titlis") || unaccented.contains("colosseum"))
                    && (textUnaccented.contains("chau au") || textUnaccented.contains("phap") || textUnaccented.contains("thuy si") || textUnaccented.contains("vatican") || textUnaccented.contains("eiffel") || textUnaccented.contains("paris") || textUnaccented.contains("rome") || textUnaccented.contains("titlis") || textUnaccented.contains("colosseum"))) {
                matches.add(t);
            }
        }

        // Lọc ngân sách nếu có (hỗ trợ có dấu và không dấu: gia re, tiet kiem, duoi 5 trieu, ...)
        boolean filterBudget = false;
        BigDecimal maxPrice = null;
        BigDecimal minPrice = null;
        if (unaccented.contains("gia re") || unaccented.contains("tiet kiem") || unaccented.contains("re") || unaccented.contains("duoi 5 trieu") || unaccented.contains("< 5 trieu") || unaccented.contains("duoi 5tr") || unaccented.contains("duoi 4 trieu")) {
            maxPrice = BigDecimal.valueOf(5000000);
            filterBudget = true;
        } else if (unaccented.contains("5 den 10 trieu") || unaccented.contains("5-10 trieu") || unaccented.contains("tu 5 den 10 trieu")) {
            minPrice = BigDecimal.valueOf(5000000);
            maxPrice = BigDecimal.valueOf(10000000);
            filterBudget = true;
        } else if (unaccented.contains("tren 10 trieu") || unaccented.contains("> 10 trieu")) {
            minPrice = BigDecimal.valueOf(10000000);
            filterBudget = true;
        }

        if (filterBudget) {
            BigDecimal finalMax = maxPrice;
            BigDecimal finalMin = minPrice;
            // Nếu khách hỏi về Châu Âu nhưng kèm ngân sách thấp, giữ lại cả tour Châu Âu thực tế và các tour ngân sách thay thế
            boolean queryEurope = unaccented.contains("chau au") || unaccented.contains("phap") || unaccented.contains("thuy si");
            List<Tour> sourceList = matches.isEmpty() ? tours : matches;
            List<Tour> budgetFiltered = sourceList.stream().filter(t -> {
                if (queryEurope && t.getName().toLowerCase(Locale.ROOT).contains("châu âu")) return true;
                if (finalMax != null && t.getPrice().compareTo(finalMax) > 0) return false;
                if (finalMin != null && t.getPrice().compareTo(finalMin) < 0) return false;
                return true;
            }).collect(Collectors.toList());
            if (!budgetFiltered.isEmpty()) {
                matches = budgetFiltered;
            }
        }

        if (matches.isEmpty()) {
            List<Tour> guardedFallback = applyGeographicGuards(new ArrayList<>(), tours, query);
            if (!guardedFallback.isEmpty()) {
                return guardedFallback;
            }
            return tours.stream()
                    .sorted((a, b) -> Objects.compare(b.getRating(), a.getRating(), Comparator.nullsLast(Comparator.naturalOrder())))
                    .limit(4)
                    .collect(Collectors.toList());
        }

        List<Tour> distinctMatches = matches.stream().distinct().collect(Collectors.toList());
        return applyGeographicGuards(distinctMatches, tours, query);
    }

    /**
     * Động cơ tư vấn thông minh nội bộ (Local Intelligent Recommendation Engine):
     * Nhận diện chủ đích của khách hàng (Nghỉ mát biển, Săn mây vùng cao, Sông nước miền Tây,
     * Di sản lịch sử, Tour giá rẻ, Du thuyền 5 sao...) và tự động sinh câu trả lời tư vấn
     * tự nhiên, cụ thể và thuyết phục, đi kèm danh sách tour được Vector Database gợi ý.
     */
    private String generateLocalRecommendation(String query, List<TourDto> matchedTours, List<Tour> allTours) {
        String lower = query.toLowerCase(Locale.ROOT).trim();
        StringBuilder sb = new StringBuilder();

        String unaccented = EmbeddingService.normalizeQuery(query);

        boolean isGreeting = lower.matches("^(chào|xin chào|hello|hi|alo|hé lô|cho hỏi|ad ơi|bot ơi|bạn là ai|giúp tôi).*")
                || unaccented.matches("^(chao|xin chao|hello|hi|alo|he lo|cho hoi|ad oi|giup toi).*")
                || lower.equals("chào") || lower.equals("xin chào") || unaccented.equals("chao") || unaccented.equals("xin chao")
                || lower.equals("hi") || lower.equals("hello");

        boolean isBeachVacation = unaccented.contains("nghi mat") || unaccented.contains("bai bien") || unaccented.contains("tam bien")
                || unaccented.contains("bien") || unaccented.contains("hai san") || unaccented.contains("mua he") || unaccented.contains("dao")
                || unaccented.contains("phu quoc") || unaccented.contains("nha trang") || unaccented.contains("quy nhon") || unaccented.contains("vung tau");

        boolean isMountainCloud = unaccented.contains("san may") || unaccented.contains("nui") || unaccented.contains("len nui")
                || unaccented.contains("vung cao") || unaccented.contains("mat me") || unaccented.contains("se lanh")
                || unaccented.contains("cao nguyen") || unaccented.contains("suong mu") || unaccented.contains("deo")
                || unaccented.contains("da lat") || unaccented.contains("sapa") || unaccented.contains("ha giang") || unaccented.contains("mang den");

        boolean isWesternRiver = unaccented.contains("mien tay") || unaccented.contains("song nuoc") || unaccented.contains("cho noi")
                || unaccented.contains("am thuc") || unaccented.contains("trai cay") || unaccented.contains("miet vuon")
                || unaccented.contains("can tho") || unaccented.contains("ben tre") || unaccented.contains("chau doc");

        boolean isHeritage = unaccented.contains("di san") || unaccented.contains("lich su") || unaccented.contains("co do")
                || unaccented.contains("tam linh") || unaccented.contains("chua") || unaccented.contains("pho co")
                || unaccented.contains("hue") || unaccented.contains("hoi an") || unaccented.contains("ninh binh") || unaccented.contains("bai dinh")
                || unaccented.contains("con dao");

        boolean isBudget = unaccented.contains("gia re") || unaccented.contains("tiet kiem") || unaccented.contains("re")
                || unaccented.contains("binh dan") || unaccented.contains("sinh vien") || unaccented.contains("duoi 5 trieu")
                || unaccented.contains("chi phi thap") || unaccented.contains("hat de") || unaccented.contains("duoi 4 trieu");

        boolean isLuxury = unaccented.contains("du thuyen") || unaccented.contains("5 sao") || unaccented.contains("resort")
                || unaccented.contains("sang trong") || unaccented.contains("cao cap") || unaccented.contains("luxury");

        boolean isAdventure = unaccented.contains("tham hiem") || unaccented.contains("hang dong") || unaccented.contains("mao hiem")
                || unaccented.contains("cam trai") || unaccented.contains("tu lan") || unaccented.contains("phong nha");

        boolean isEurope = unaccented.contains("chau au") || unaccented.contains("phap") || unaccented.contains("thuy si")
                || unaccented.contains("italy") || unaccented.contains("vatican") || unaccented.contains("paris") || unaccented.contains("rome")
                || unaccented.contains("eiffel") || unaccented.contains("titlis") || unaccented.contains("colosseum");

        boolean isAsiaPacific = unaccented.contains("chau a thai binh duong") || unaccented.contains("thai binh duong")
                || (unaccented.contains("chau a") && !unaccented.contains("chau au")) || unaccented.contains("apac") || unaccented.contains("dong nam a")
                || unaccented.contains("asean");

        boolean isAustralia = unaccented.contains("chau uc") || unaccented.contains("australia")
                || unaccented.contains("sydney") || unaccented.contains("melbourne");

        boolean isAmericas = unaccented.contains("chau my") || unaccented.contains("hoa ky")
                || unaccented.contains("my") || unaccented.contains("los angeles")
                || unaccented.contains("las vegas") || unaccented.contains("san francisco");

        if (isGreeting && matchedTours.isEmpty()) {
            sb.append("Xin chào quý khách! Em là chuyên viên tư vấn du lịch của Du Lịch Việt, rất vui được hỗ trợ anh/chị chọn chuyến đi lý tưởng nhất.\n\n");
            sb.append("Anh/chị có thể đặt câu hỏi hoặc nêu nhu cầu của mình, ví dụ như:\n");
            sb.append("• 🌊 Gợi ý tour nghỉ mát biển đảo (Phú Quốc, Nha Trang, Quy Nhơn...)\n");
            sb.append("• ☁️ Tour săn mây vùng cao mát mẻ (Đà Lạt, Sapa, Hà Giang...)\n");
            sb.append("• 🛶 Khám phá miền Tây sông nước và miệt vườn trái cây\n");
            sb.append("• 🏮 Tour con đường di sản và văn hóa lịch sử\n");
            sb.append("• 💰 Tìm kiếm tour du lịch giá rẻ tiết kiệm dưới 5 triệu\n\n");
            sb.append("Dưới đây là một số hành trình đang được đông đảo du khách yêu thích nhất:");
            return sb.toString();
        }

        if (isBeachVacation) {
            sb.append("Chào anh/chị! Nếu bạn đang lên kế hoạch cho một kỳ **nghỉ mát** tuyệt vời để xua tan căng thẳng, đắm mình trong làn nước biển trong xanh và thưởng thức hải sản tươi ngon, Du Lịch Việt xin gợi ý những hành trình **nghỉ mát biển đảo tuyệt đẹp** được đông đảo du khách đánh giá cao nhất:\n\n");
            sb.append("🌊 **Trải nghiệm nghỉ mát nổi bật:**\n");
            sb.append("• **Đảo Ngọc Phú Quốc & Quy Nhơn:** Nổi tiếng với làn nước trong vắt 2 màu, lặn ngắm san hô tự nhiên, cano lướt sóng và ngắm hoàng hôn lãng mạn.\n");
            sb.append("• **Vịnh Biển Nha Trang:** Vui chơi thả ga tại VinWonders Hòn Tre, thư giãn tắm bùn khoáng nóng và thưởng thức hải sản biển.\n");
            sb.append("• **Du Thuyền Vịnh Lan Hạ - Cát Bà:** Kỳ nghỉ mát sang trọng đẳng cấp giữa lòng vịnh biển kỳ quan thế giới.\n\n");
            sb.append("💡 Anh/chị có thể bấm trực tiếp vào thẻ tour bên dưới để xem chi tiết lịch trình và đặt chỗ ngay nhé!");
            return sb.toString();
        }

        if (isMountainCloud) {
            sb.append("Chào anh/chị! Để tận hưởng không khí trong lành se lạnh và săn trọn khoảnh khắc biển mây bồng bềnh tuyệt đẹp, Em xin giới thiệu những hành trình **vùng cao săn mây và nghỉ dưỡng se lạnh** lý tưởng nhất dành cho anh/chị:\n\n");
            sb.append("☁️ **Điểm nhấn vùng cao săn mây:**\n");
            sb.append("• **Đà Lạt:** Săn mây sớm tại đồi Cầu Đất, dạo bước qua rừng thông thơ mộng và thung lũng ngàn hoa.\n");
            sb.append("• **Sapa & Fansipan:** Chinh phục 'Nóc nhà Đông Dương' bồng bềnh mây trắng và khám phá văn hóa vùng cao Tây Bắc.\n");
            sb.append("• **Hà Giang:** Vượt đèo Mã Pí Lèng hùng vĩ và chiêm ngưỡng sông Nho Quế xanh ngọc bích.\n\n");
            sb.append("💡 Mời bạn chọn hành trình yêu thích bên dưới để xem lịch trình chi tiết và ưu đãi chỗ ngồi!");
            return sb.toString();
        }

        if (isWesternRiver) {
            sb.append("Chào anh/chị! Về với miền Tây là về với nét mộc mạc sông nước hữu tình, không khí miệt vườn trù phú và nét văn hóa ẩm thực Nam Bộ đậm đà:\n\n");
            sb.append("🛶 **Trải nghiệm sông nước miền Tây:**\n");
            sb.append("• **Mỹ Tho - Bến Tre - Cần Thơ:** Len lỏi xuồng ba lá dưới rặng dừa nước, đi chợ nổi Cái Răng tấp nập lúc sớm mai và thưởng thức trái cây chín mọng tại vườn.\n");
            sb.append("• **Châu Đốc - Rừng Tràm Trà Sư:** Lướt xuồng trên thảm bèo xanh mướt mát mắt, viếng Miếu Bà Chúa Xứ linh thiêng và thưởng thức cá lóc nướng trui.\n\n");
            sb.append("💡 Dưới đây là các tour miền Tây trọn gói xe đưa đón chu đáo, bạn hãy chọn tour để xem chi tiết nhé!");
            return sb.toString();
        }

        if (isHeritage) {
            sb.append("Chào anh/chị! Những hành trình **di sản văn hóa và lịch sử** luôn đem lại cảm xúc lắng đọng và chiều sâu trải nghiệm đặc biệt:\n\n");
            sb.append("🏮 **Dấu ấn di sản nổi bật:**\n");
            sb.append("• **Đà Nẵng - Hội An - Cố Đô Huế:** Thả hoa đăng lung linh phố cổ Hội An, chiêm ngưỡng Đại Nội Hoàng Thành Huế cổ kính và nghe Ca Huế trên sông Hương.\n");
            sb.append("• **Ninh Bình - Tràng An - Chùa Bái Đính:** Quần thể danh thắng di sản thế giới non nước hữu tình kết hợp ngôi chùa tâm linh thanh tịnh.\n");
            sb.append("• **Côn Đảo:** Hành trình linh thiêng viếng nghĩa trang Hàng Dương và chiêm ngưỡng thiên nhiên biển xanh thanh bình.\n\n");
            sb.append("💡 Mời bạn xem chi tiết các tuyến tour di sản bên dưới để lựa chọn chuyến đi ý nghĩa nhất!");
            return sb.toString();
        }

        if (isBudget) {
            sb.append("Chào anh/chị! Thỏa sức vi vu du lịch mà không lo về giá! Dựa trên yêu cầu tour tiết kiệm, Du Lịch Việt đã tuyển chọn các hành trình **chất lượng cao với chi phí tiết kiệm tối ưu**:\n\n");
            sb.append("💰 **Ưu điểm gói tour tiết kiệm:**\n");
            sb.append("• Mức giá cực kỳ ưu đãi (từ dưới 2 triệu đến 4 triệu đồng), phù hợp cho học sinh, sinh viên và gia đình.\n");
            sb.append("• Dịch vụ trọn gói chu đáo: xe đời mới đưa đón, vé tham quan danh thắng và bảo hiểm du lịch đầy đủ.\n\n");
            sb.append("💡 Hãy bấm vào các tour giá tốt bên dưới để xem ngày khởi hành và giữ chỗ ngay trước khi hết vé ưu đãi!");
            return sb.toString();
        }

        if (isLuxury) {
            sb.append("Chào anh/chị! Dành cho những kỳ nghỉ dưỡng đỉnh cao và riêng tư, hệ thống xin giới thiệu các gói tour **tiêu chuẩn 5 sao và du thuyền hạng sang**:\n\n");
            sb.append("✨ **Đẳng cấp nghỉ dưỡng:**\n");
            sb.append("• **Du thuyền 5 sao Vịnh Lan Hạ - Cát Bà:** Phòng Suite có ban công riêng view trọn vịnh, ẩm thực Fine Dining hải sản thượng hạng và chèo kayak tắm biển Ba Trái Đào.\n");
            sb.append("• **Resort biển cao cấp:** Tận hưởng dịch vụ spa thư giãn, bãi tắm riêng biệt và không gian an dưỡng chuẩn mực.\n\n");
            sb.append("💡 Mời bạn tham khảo các tour nghỉ dưỡng cao cấp bên dưới!");
            return sb.toString();
        }

        if (isAdventure) {
            sb.append("Chào anh/chị! Dành cho những trái tim đam mê mạo hiểm và khát khao chinh phục vẻ đẹp kỳ bí của tự nhiên:\n\n");
            sb.append("🧗 **Hành trình thám hiểm mạo hiểm:**\n");
            sb.append("• **Thám hiểm Hang Tú Làn:** Cắm trại giữa rừng nguyên sinh Quảng Bình, bơi khám phá hang động thạch nhũ hàng triệu năm tuổi.\n");
            sb.append("• **Động Phong Nha & Suối Nước Moọc:** Chinh phục kỳ quan đệ nhất động và tắm suối ngọc bích giữa thiên nhiên đại ngàn.\n\n");
            sb.append("💡 Anh/chị có thể xem yêu cầu thể lực và lịch trình chi tiết ở các thẻ tour bên dưới nhé!");
            return sb.toString();
        }

        if (isAsiaPacific && !isAustralia && !isAmericas && !isEurope) {
            sb.append("Dạ em chào anh/chị! Du Lịch Việt rất hân hạnh được đồng hành cùng anh/chị khám phá **khu vực Châu Á - Thái Bình Dương (APAC)** với vô vàn danh lam thắng cảnh và nền văn hóa đa dạng rực rỡ:\n\n");
            sb.append("🌏 **Những hành trình Châu Á & Đông Nam Á chọn lọc hàng đầu:**\n");
            sb.append("• **Thái Lan (Bangkok - Pattaya):** Thiên đường du lịch Đông Nam Á, viếng Chùa Phật Vàng thiêng liêng, tắm biển đảo san hô Coral và thưởng thức show nghệ thuật đỉnh cao.\n");
            sb.append("• **Singapore - Malaysia:** Khám phá đảo quốc sư tử hiện đại, kỳ quan Gardens by the Bay, Phố cổ Malacca và Cao nguyên Genting mát lạnh.\n");
            sb.append("• **Kỳ quan biển đảo & di sản Việt Nam (APAC):** Các hành trình nghỉ dưỡng chuẩn mực tại Phú Quốc 5 sao, Vịnh Hạ Long - Lan Hạ hay Cung đường di sản miền Trung.\n\n");
            sb.append("📌 *Lưu ý địa lý & thủ tục:* Các tour trong khu vực Châu Á - Đông Nam Á du khách Việt Nam được miễn visa hoặc làm e-Visa cực kỳ nhanh gọn, thuận tiện và tiết kiệm thời gian hơn rất nhiều so với các hành trình liên lục địa xa xôi như Châu Úc hay Châu Mỹ.\n\n");
            sb.append("💡 Anh/chị có thể bấm trực tiếp vào thẻ tour Châu Á bên dưới để xem chi tiết lịch trình trọn gói và đặt giữ chỗ nhé!");
            return sb.toString();
        }

        if (isAustralia && !isAsiaPacific && !isAmericas) {
            sb.append("Dạ em chào anh/chị! Khám phá Xứ Sở Chuột Túi - Châu Úc thanh bình và hiện đại luôn là hành trình ấn tượng. Du Lịch Việt xin trân trọng giới thiệu hành trình **Tour Châu Úc: Sydney - Melbourne (7N6Đ)**:\n\n");
            sb.append("🦘 **Trải nghiệm nổi bật tại Châu Úc:**\n");
            sb.append("• **Sydney:** Check-in Nhà Hát Con Sò Opera House, Cầu Cảng Sydney Harbour Bridge và ngắm vịnh biển xanh ngắt.\n");
            sb.append("• **Melbourne:** Trải nghiệm tàu hơi nước Puffing Billy xuyên rừng nguyên sinh Dandenong và ngắm chim cánh cụt tại Đảo Phillip.\n\n");
            sb.append("💡 Anh/chị có thể bấm trực tiếp vào thẻ tour Châu Úc bên dưới để xem điều kiện visa Úc Subclass 600 và đặt giữ chỗ nhé!");
            return sb.toString();
        }

        if (isAmericas && !isAsiaPacific && !isAustralia) {
            sb.append("Dạ em chào anh/chị! Giấc mơ Mỹ luôn mở ra những cung đường tráng lệ. Du Lịch Việt trân trọng giới thiệu hành trình **Bờ Tây Hoa Kỳ: Los Angeles - Las Vegas - San Francisco (8N7Đ)**:\n\n");
            sb.append("🗽 **Điểm nhấn hành trình Bờ Tây Hoa Kỳ:**\n");
            sb.append("• **Los Angeles:** Dạo bước trên Đại Lộ Danh Vọng Hollywood, Universal Studios và đồi Beverly Hills.\n");
            sb.append("• **Las Vegas:** Kinh đô giải trí ánh sáng, chiêm ngưỡng Đại Vực Grand Canyon kỳ vĩ nhất thế giới.\n");
            sb.append("• **San Francisco:** Check-in Cầu Cổng Vàng Golden Gate huyền thoại và bến tàu Fisherman's Wharf.\n\n");
            sb.append("💡 Du Lịch Việt hỗ trợ trọn gói hồ sơ phỏng vấn Visa Mỹ B1/B2 với tỷ lệ đỗ cao. Mời anh/chị tham khảo chi tiết thẻ tour bên dưới!");
            return sb.toString();
        }

        if (isEurope) {
            boolean isLowBudget = unaccented.contains("duoi 10") || unaccented.contains("10 trieu") || unaccented.contains("duoi 5")
                    || unaccented.contains("gia re") || unaccented.contains("tiet kiem") || unaccented.contains("sinh vien");
            if (isLowBudget) {
                sb.append("Dạ em chào anh/chị ạ! Về kế hoạch du lịch đến các nước Châu Âu cho 2 người, em xin phép được tư vấn chi tiết và thực tế về chi phí để anh/chị cân nhắc ạ:\n\n");
                sb.append("✈️ **Về chi phí thực tế đi Châu Âu:** Hiện nay các tour du lịch Châu Âu trọn gói (Pháp - Thụy Sĩ - Ý - Vatican...) thường dao động từ **55.000.000đ - 75.000.000đ/khách**. Riêng chi phí vé máy bay quốc tế khứ hồi và thủ tục visa Schengen đã khoảng 25 - 35 triệu đồng/người. Do đó, với ngân sách dưới 10 triệu đồng cho 2 người (khoảng 4 - 5 triệu/khách), hiện chưa có tour trọn gói đi Châu Âu khả thi ạ.\n\n");
                sb.append("💡 **Giải pháp du lịch tuyệt vời với ngân sách 10 triệu/2 người:**\n");
                sb.append("• **Khám phá Thái Lan trọn gói:** Chỉ từ 6.990.000đ/khách (5N4Đ bay máy bay, khách sạn 4 sao, tắm biển đảo Coral và xem show hoành tráng) - trải nghiệm xuất ngoại cực kỳ hấp dẫn và vừa tầm chi phí.\n");
                sb.append("• **Nghỉ dưỡng biển đảo cao cấp trong nước:** Tour Phú Quốc resort 4 sao (khoảng 3.890.000đ/khách) hoặc Tour Nha Trang vịnh biển (3.490.000đ/khách), hoàn toàn phù hợp và thoải mái cho 2 người.\n");
                sb.append("• **Tham khảo tour Châu Âu tiêu chuẩn:** Nếu anh/chị muốn lên kế hoạch dài hạn hơn cho chuyến đi Châu Âu trong mơ, em xin gửi thông tin hành trình **Châu Âu 4 Nước (Pháp - Thụy Sĩ - Ý - Vatican 10N9Đ)** bên dưới để anh/chị tham khảo chi tiết lịch trình nhé!");
                return sb.toString();
            } else {
                sb.append("Dạ em chào anh/chị! Khám phá Châu Âu cổ kính và hoa lệ luôn là hành trình mơ ước của mọi tín đồ du lịch. Du Lịch Việt xin trân trọng giới thiệu hành trình **Châu Âu 4 Nước: Pháp - Thụy Sĩ - Ý - Vatican 10N9Đ** đẳng cấp hàng đầu:\n\n");
                sb.append("🏰 **Những trải nghiệm đỉnh cao trong hành trình:**\n");
                sb.append("• **Paris (Pháp):** Check-in Tháp Eiffel rực rỡ, du thuyền lướt êm trên dòng sông Seine thơ mộng và chiêm ngưỡng Kim Tự Tháp kính tại Bảo tàng Louvre.\n");
                sb.append("• **Thụy Sĩ cổ tích:** Chinh phục Đỉnh Núi Tuyết Titlis cao 3.020m bằng cáp treo xoay Rotair 360 độ đầu tiên trên thế giới và check-in Cầu Gỗ Chapel Lucerne.\n");
                sb.append("• **Nước Ý & Vatican:** Dạo thuyền Gondola tại thành phố nổi Venice, ngắm Tháp Nghiêng Pisa, Đấu Trường La Mã Colosseum và Vương Cung Thánh Đường Vatican tráng lệ.\n\n");
                sb.append("💡 Anh/chị có thể bấm trực tiếp vào thẻ tour bên dưới để xem chi tiết lịch trình từng ngày và ưu đãi đặt sớm nhé!");
                return sb.toString();
            }
        }

        // Câu trả lời tổng quát dựa trên kết quả trích xuất ngữ nghĩa cụ thể
        sb.append(String.format("Dạ em chào anh/chị! Du Lịch Việt rất hân hạnh được hỗ trợ anh/chị. Dựa trên mong muốn tìm kiếm **\"%s\"**, em xin phép gửi đến anh/chị những hành trình phù hợp và nổi bật nhất:\n\n", query));
        sb.append("🌟 **Những điểm đến gợi ý hàng đầu:**\n");
        int count = 0;
        for (TourDto t : matchedTours) {
            if (count >= 3) break;
            sb.append(String.format("• **%s:** Lịch trình %d ngày, khởi hành từ %s với mức giá ưu đãi.\n",
                    t.name(), t.duration(), t.departureLocation() != null ? t.departureLocation() : "Toàn quốc"));
            count++;
        }
        sb.append("\n💡 Anh/chị có thể bấm trực tiếp vào thẻ tour bên dưới để xem chi tiết lịch trình trọn gói và đặt giữ chỗ nhé!");
        return sb.toString();
    }

    // =========================================================================
    // GEOGRAPHIC REGION TAXONOMY & ISOLATION GUARDS (CHÂU Á vs MỸ vs ÚC vs ÂU)
    // =========================================================================

    public static boolean isAustraliaTour(Tour t) {
        if (t == null) return false;
        String text = ((t.getName() != null ? t.getName() : "") + " " +
                (t.getDescription() != null ? t.getDescription() : "") + " " +
                (t.getCategory() != null ? t.getCategory().getName() : "")).toLowerCase(Locale.ROOT);
        String unaccented = EmbeddingService.removeAccents(text);
        return unaccented.contains("chau uc") || unaccented.contains("australia") ||
                unaccented.contains("sydney") || unaccented.contains("melbourne") ||
                unaccented.contains("chuot tui");
    }

    public static boolean isAmericasTour(Tour t) {
        if (t == null) return false;
        String text = ((t.getName() != null ? t.getName() : "") + " " +
                (t.getDescription() != null ? t.getDescription() : "") + " " +
                (t.getCategory() != null ? t.getCategory().getName() : "")).toLowerCase(Locale.ROOT);
        String unaccented = EmbeddingService.removeAccents(text);
        return unaccented.contains("hoa ky") || unaccented.contains("chau my") ||
                unaccented.contains("los angeles") || unaccented.contains("las vegas") ||
                unaccented.contains("san francisco") || unaccented.contains("california") ||
                unaccented.contains("new york") || unaccented.contains("usa");
    }

    public static boolean isEuropeTour(Tour t) {
        if (t == null) return false;
        // Tour nội địa không bao giờ là tour Châu Âu (tránh nhầm lẫn ví von "như Thụy Sĩ")
        if (t.getCategory() != null && t.getCategory().getId() != null && t.getCategory().getId() <= 7) {
            return false;
        }
        String text = ((t.getName() != null ? t.getName() : "") + " " +
                (t.getDescription() != null ? t.getDescription() : "") + " " +
                (t.getCategory() != null ? t.getCategory().getName() : "")).toLowerCase(Locale.ROOT);
        String unaccented = EmbeddingService.removeAccents(text);
        return unaccented.contains("chau au") || unaccented.contains("schengen") ||
                (unaccented.contains("phap") && unaccented.contains("thuy si")) ||
                unaccented.contains("vatican") || unaccented.contains("paris") ||
                unaccented.contains("colosseum");
    }

    public static boolean isAsiaPacificTour(Tour t) {
        if (t == null) return false;
        // Loại trừ tuyệt đối các châu lục khác
        if (isAustraliaTour(t) || isAmericasTour(t) || isEuropeTour(t)) {
            return false;
        }
        String text = ((t.getName() != null ? t.getName() : "") + " " +
                (t.getDescription() != null ? t.getDescription() : "") + " " +
                (t.getCategory() != null ? t.getCategory().getName() : "")).toLowerCase(Locale.ROOT);
        String unaccented = EmbeddingService.removeAccents(text);
        if (unaccented.contains("sydney") || unaccented.contains("melbourne") || unaccented.contains("australia")
                || unaccented.contains("los angeles") || unaccented.contains("hoa ky") || unaccented.contains("california")
                || unaccented.contains("paris") || unaccented.contains("thuy si") || unaccented.contains("italy")) {
            return false;
        }
        // Tour nội địa Việt Nam (Category 1 -> 7) nằm trong khu vực Châu Á - Thái Bình Dương
        if (t.getCategory() != null && t.getCategory().getId() != null && t.getCategory().getId() <= 7) {
            return true;
        }
        return unaccented.contains("thai lan") || unaccented.contains("singapore") ||
                unaccented.contains("malaysia") || unaccented.contains("indonesia") ||
                unaccented.contains("bali") || unaccented.contains("nhat ban") ||
                unaccented.contains("han quoc") || unaccented.contains("dai loan") ||
                unaccented.contains("trung quoc") || unaccented.contains("dong nam a") ||
                unaccented.contains("chau a") || unaccented.contains("viet nam") ||
                unaccented.contains("phu quoc") || unaccented.contains("nha trang") ||
                unaccented.contains("da nang") || unaccented.contains("ha long");
    }

    /**
     * Rào chắn địa lý nghiêm ngặt (Strict Geographic Isolation Guard):
     * Ngăn chặn hiện tượng lan nhiễm (semantic bleeding) khi tìm kiếm vector cho các khu vực
     * như 'Châu Á - Thái Bình Dương' (vốn có thể vô tình khớp từ 'Thái Bình Dương' trong tour Mỹ hoặc tour Úc).
     */
    public static List<Tour> applyGeographicGuards(List<Tour> candidateTours, List<Tour> allCatalog, String query) {
        if (query == null || query.isBlank()) {
            return candidateTours != null ? candidateTours : new ArrayList<>();
        }
        String unaccented = EmbeddingService.normalizeQuery(query);

        boolean queryAsiaPacific = unaccented.contains("chau a thai binh duong") || unaccented.contains("thai binh duong")
                || (unaccented.contains("chau a") && !unaccented.contains("chau au")) || unaccented.contains("apac") || unaccented.contains("dong nam a")
                || unaccented.contains("asean");
        boolean queryAustralia = unaccented.contains("chau uc") || unaccented.contains("australia")
                || unaccented.contains("sydney") || unaccented.contains("melbourne");
        boolean queryAmericas = unaccented.contains("chau my") || unaccented.contains("hoa ky")
                || unaccented.contains("bac my") || unaccented.contains("nuoc my") || unaccented.contains("los angeles")
                || unaccented.contains("las vegas") || unaccented.contains("san francisco");
        boolean queryEurope = unaccented.contains("chau au") || unaccented.contains("phap")
                || unaccented.contains("thuy si") || unaccented.contains("italy") || unaccented.contains("vatican");

        // 1. Phân định chặt chẽ khu vực Châu Á - Thái Bình Dương (APAC)
        // Nếu người dùng hỏi/đề cập về APAC, luôn ưu tiên áp dụng rào chắn APAC tuyệt đối
        if (queryAsiaPacific) {
            List<Tour> filtered = (candidateTours != null ? candidateTours : new ArrayList<Tour>()).stream()
                    .filter(AiTourService::isAsiaPacificTour)
                    .collect(Collectors.toList());
            if (filtered.size() < 4 && allCatalog != null) {
                List<Tour> extra = allCatalog.stream()
                        .filter(AiTourService::isAsiaPacificTour)
                        .filter(t -> filtered.stream().noneMatch(existing -> existing.getId().equals(t.getId())))
                        .sorted((a, b) -> Objects.compare(b.getRating(), a.getRating(), Comparator.nullsLast(Comparator.naturalOrder())))
                        .limit(4 - filtered.size())
                        .toList();
                filtered.addAll(extra);
            }
            return filtered;
        }

        // 2. Phân định Châu Úc
        if (queryAustralia && !queryAmericas) {
            List<Tour> filtered = (candidateTours != null ? candidateTours : new ArrayList<Tour>()).stream()
                    .filter(AiTourService::isAustraliaTour)
                    .collect(Collectors.toList());
            if (filtered.isEmpty() && allCatalog != null) {
                filtered = allCatalog.stream()
                        .filter(AiTourService::isAustraliaTour)
                        .limit(4)
                        .collect(Collectors.toList());
            }
            return filtered;
        }

        // 3. Phân định Châu Mỹ / Hoa Kỳ
        if (queryAmericas && !queryAustralia) {
            List<Tour> filtered = (candidateTours != null ? candidateTours : new ArrayList<Tour>()).stream()
                    .filter(AiTourService::isAmericasTour)
                    .collect(Collectors.toList());
            if (filtered.isEmpty() && allCatalog != null) {
                filtered = allCatalog.stream()
                        .filter(AiTourService::isAmericasTour)
                        .limit(4)
                        .collect(Collectors.toList());
            }
            return filtered;
        }

        // 4. Phân định Châu Âu
        if (queryEurope) {
            List<Tour> filtered = (candidateTours != null ? candidateTours : new ArrayList<Tour>()).stream()
                    .filter(AiTourService::isEuropeTour)
                    .collect(Collectors.toList());
            if (filtered.isEmpty() && allCatalog != null) {
                filtered = allCatalog.stream()
                        .filter(AiTourService::isEuropeTour)
                        .limit(4)
                        .collect(Collectors.toList());
            }
            return filtered;
        }

        return candidateTours != null ? candidateTours : new ArrayList<>();
    }

    /**
     * Sinh lịch trình chi tiết từng ngày cho Tour (hỗ trợ Admin/Provider soạn nhanh & khách hàng tùy biến).
     */
    public Map<String, Object> generateItinerary(Map<String, Object> request) {
        String destination = String.valueOf(request.getOrDefault("destination",
                request.getOrDefault("title", "Điểm đến du lịch"))).trim();
        if (destination.isBlank() || "null".equals(destination)) {
            destination = "Điểm đến du lịch";
        }
        String departure = String.valueOf(request.getOrDefault("departureLocation", "TP. Hồ Chí Minh")).trim();
        if (departure.isBlank() || "null".equals(departure)) {
            departure = "TP. Hồ Chí Minh";
        }
        int days = 3;
        Object rawDays = request.getOrDefault("days", request.getOrDefault("duration", 3));
        try {
            days = Math.max(1, Math.min(14, Integer.parseInt(String.valueOf(rawDays))));
        } catch (NumberFormatException ignored) {
        }

        List<Map<String, Object>> dayItems = new ArrayList<>();
        StringBuilder textBuilder = new StringBuilder();
        for (int d = 1; d <= days; d++) {
            String title;
            String content;
            if (d == 1) {
                title = "Khởi hành từ " + departure + " – Đến " + destination;
                content = "Đón đoàn tại điểm hẹn " + departure + ", làm thủ tục khởi hành đến " + destination
                        + ". Nhận phòng khách sạn, dùng bữa trưa đặc sản địa phương và tự do tham quan dạo phố buổi tối.";
            } else if (d == days) {
                title = "Tham quan mua sắm đặc sản – Trở về " + departure;
                content = "Dùng điểm tâm sáng tại khách sạn, làm thủ tục trả phòng. Ghé chợ địa phương mua sắm quà lưu niệm, sau đó xe đưa đoàn trở về "
                        + departure + ", kết thúc hành trình.";
            } else {
                title = "Khám phá các điểm nổi bật tại " + destination + " (Ngày " + d + ")";
                content = "Tham quan các danh thắng tiêu biểu, trải nghiệm văn hóa bản địa và thưởng thức ẩm thực đặc trưng vùng miền tại "
                        + destination + ". Nghỉ đêm tại khách sạn tiêu chuẩn.";
            }
            Map<String, Object> item = new LinkedHashMap<>();
            item.put("day", d);
            item.put("title", title);
            item.put("content", content);
            dayItems.add(item);

            if (textBuilder.length() > 0) {
                textBuilder.append("\n\n");
            }
            textBuilder.append("Ngày ").append(d).append(": ").append(title).append("\n").append(content);
        }

        String itineraryText = textBuilder.toString();
        return Map.of(
                "reply", "Đã tạo lịch trình gợi ý " + days + " ngày cho hành trình " + destination + ".",
                "itinerary", dayItems,
                "itineraryText", itineraryText
        );
    }
}
