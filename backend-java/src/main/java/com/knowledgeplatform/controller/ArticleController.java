package com.knowledgeplatform.controller;

import com.knowledgeplatform.dto.article.ArticleRequest;
import com.knowledgeplatform.dto.article.ArticleResponse;
import com.knowledgeplatform.dto.common.ApiResponse;
import com.knowledgeplatform.service.AiService;
import com.knowledgeplatform.service.ArticleService;
import jakarta.validation.Valid;
import lombok.RequiredArgsConstructor;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/api/articles")
@RequiredArgsConstructor
public class ArticleController {

    private final ArticleService articleService;
    private final AiService aiService;

    // ─── Public ───────────────────────────────────────────────────────────────

    @GetMapping
    public ResponseEntity<ApiResponse<Map<String, Object>>> getArticles(
            @RequestParam(required = false) String search,
            @RequestParam(required = false) String category,
            @RequestParam(defaultValue = "1") int page,
            @RequestParam(defaultValue = "10") int limit) {

        Map<String, Object> result = articleService.getArticles(search, category, page, limit);
        return ResponseEntity.ok(ApiResponse.success(result));
    }

    @GetMapping("/categories")
    public ResponseEntity<ApiResponse<List<String>>> getCategories() {
        return ResponseEntity.ok(ApiResponse.success(articleService.getCategories()));
    }

    @GetMapping("/{id}")
    public ResponseEntity<ApiResponse<ArticleResponse>> getArticle(@PathVariable Long id) {
        return ResponseEntity.ok(ApiResponse.success(articleService.getArticleById(id)));
    }

    // ─── Auth Required ────────────────────────────────────────────────────────

    @PostMapping
    public ResponseEntity<ApiResponse<ArticleResponse>> createArticle(
            @Valid @RequestBody ArticleRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        ArticleResponse article = articleService.createArticle(request, userDetails.getUsername());
        return ResponseEntity.status(HttpStatus.CREATED)
                .body(ApiResponse.success("Article created successfully!", article));
    }

    @PutMapping("/{id}")
    public ResponseEntity<ApiResponse<ArticleResponse>> updateArticle(
            @PathVariable Long id,
            @Valid @RequestBody ArticleRequest request,
            @AuthenticationPrincipal UserDetails userDetails) {

        ArticleResponse article = articleService.updateArticle(id, request, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success("Article updated successfully!", article));
    }

    @DeleteMapping("/{id}")
    public ResponseEntity<ApiResponse<Void>> deleteArticle(
            @PathVariable Long id,
            @AuthenticationPrincipal UserDetails userDetails) {

        articleService.deleteArticle(id, userDetails.getUsername());
        return ResponseEntity.ok(ApiResponse.success("Article deleted successfully."));
    }

    @GetMapping("/user/me")
    public ResponseEntity<ApiResponse<List<ArticleResponse>>> getMyArticles(
            @AuthenticationPrincipal UserDetails userDetails) {

        return ResponseEntity.ok(ApiResponse.success(articleService.getMyArticles(userDetails.getUsername())));
    }

    // ─── AI Endpoints ─────────────────────────────────────────────────────────

    @PostMapping("/ai/improve")
    public ResponseEntity<ApiResponse<Map<String, String>>> improveText(
            @RequestBody Map<String, String> body) {

        String text = body.get("text");
        if (text == null || text.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Text is required."));
        }
        String improved = aiService.improveText(text);
        return ResponseEntity.ok(ApiResponse.success(Map.of("improved", improved)));
    }

    @PostMapping("/ai/summarize")
    public ResponseEntity<ApiResponse<Map<String, String>>> summarize(
            @RequestBody Map<String, String> body) {

        String content = body.get("content");
        if (content == null || content.isBlank()) {
            return ResponseEntity.badRequest()
                    .body(ApiResponse.error("Content is required."));
        }
        String summary = aiService.generateSummary(content);
        return ResponseEntity.ok(ApiResponse.success(Map.of("summary", summary)));
    }

    @PostMapping("/ai/tags")
    public ResponseEntity<ApiResponse<Map<String, Object>>> suggestTags(
            @RequestBody Map<String, String> body) {

        String content = body.getOrDefault("content", "");
        String title = body.getOrDefault("title", "");
        List<String> tags = aiService.suggestTags(content, title);
        return ResponseEntity.ok(ApiResponse.success(Map.of("tags", tags)));
    }

    @PostMapping("/ai/title")
    public ResponseEntity<ApiResponse<Map<String, String>>> suggestTitle(
            @RequestBody Map<String, String> body) {

        String content = body.getOrDefault("content", "");
        String currentTitle = body.getOrDefault("currentTitle", "");
        String title = aiService.suggestTitle(content, currentTitle);
        return ResponseEntity.ok(ApiResponse.success(Map.of("title", title)));
    }
}
