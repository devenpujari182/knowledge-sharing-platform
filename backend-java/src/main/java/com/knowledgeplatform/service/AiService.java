package com.knowledgeplatform.service;

import com.fasterxml.jackson.databind.JsonNode;
import com.fasterxml.jackson.databind.ObjectMapper;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.http.*;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import java.util.List;
import java.util.Map;

/**
 * Pluggable AI Service.
 *
 * If OPENAI_API_KEY is set in application.properties → calls real OpenAI API.
 * Otherwise              → returns intelligent mock responses instantly.
 *
 * To plug in real OpenAI:
 *   1. Obtain API key from https://platform.openai.com
 *   2. Set OPENAI_API_KEY env variable before starting the app
 *   3. No code changes required — this service handles both paths automatically.
 */
@Service
@RequiredArgsConstructor
@Slf4j
public class AiService {

    private final RestTemplate restTemplate;
    private final ObjectMapper objectMapper;

    @Value("${app.openai.api-key:}")
    private String openAiApiKey;

    @Value("${app.openai.api-url}")
    private String openAiApiUrl;

    @Value("${app.openai.model}")
    private String openAiModel;

    // ─────────────────────────────────────────────────────────────────────────
    // Public API
    // ─────────────────────────────────────────────────────────────────────────

    public String improveText(String text) {
        String prompt = """
            Rewrite the following text to be clearer, more professional, and concise.
            Fix grammar, improve sentence structure, and enhance readability.
            Return only the improved text, no explanations.

            Text:
            %s
            """.formatted(text.length() > 3000 ? text.substring(0, 3000) : text);

        if (isOpenAiEnabled()) {
            return callOpenAi(prompt);
        }
        // Mock
        return "✨ [AI Improved] " + text.trim()
                + "\n\nKey improvements made: enhanced clarity, fixed grammatical structure, "
                + "improved flow, and made the content more concise and professional.";
    }

    public String generateSummary(String content) {
        String plainText = content.replaceAll("<[^>]+>", " ").trim();
        String prompt = """
            Write a concise 2-3 sentence summary of the following article.
            Focus on the key takeaways. Return only the summary text.

            Article:
            %s
            """.formatted(plainText.length() > 3000 ? plainText.substring(0, 3000) : plainText);

        if (isOpenAiEnabled()) {
            return callOpenAi(prompt);
        }
        // Mock
        int wordCount = plainText.split("\\s+").length;
        return "This article explores key concepts and provides valuable insights on the topic discussed. "
                + "The author presents a comprehensive analysis with practical examples and clear explanations. "
                + String.format("The content spans approximately %d words and covers the subject in depth.", wordCount);
    }

    public List<String> suggestTags(String content, String title) {
        String plainText = content.replaceAll("<[^>]+>", " ").trim();
        String prompt = """
            Suggest 5-8 relevant SEO tags for an article with the following title and content.
            Return only a comma-separated list of tags, lowercase, no hashtags.

            Title: %s
            Content: %s
            """.formatted(title,
                plainText.length() > 1000 ? plainText.substring(0, 1000) : plainText);

        if (isOpenAiEnabled()) {
            String result = callOpenAi(prompt);
            return List.of(result.split(",\\s*"));
        }
        // Mock
        return List.of("knowledge", "technology", "tutorial", "learning", "programming",
                "development", "education", "guide");
    }

    public String suggestTitle(String content, String currentTitle) {
        String plainText = content.replaceAll("<[^>]+>", " ").trim();
        String prompt = """
            Suggest a better, SEO-friendly, engaging article title.
            Current title: %s
            Content preview: %s
            Return only the new title, no quotes or punctuation at the end.
            """.formatted(currentTitle,
                plainText.length() > 500 ? plainText.substring(0, 500) : plainText);

        if (isOpenAiEnabled()) {
            return callOpenAi(prompt);
        }
        // Mock
        return "The Complete Guide to " + (currentTitle != null && !currentTitle.isBlank()
                ? currentTitle : "Mastering This Topic") + ": Best Practices and Insights";
    }

    // ─────────────────────────────────────────────────────────────────────────
    // Private helpers
    // ─────────────────────────────────────────────────────────────────────────

    private boolean isOpenAiEnabled() {
        return openAiApiKey != null && !openAiApiKey.isBlank();
    }

    private String callOpenAi(String prompt) {
        try {
            HttpHeaders headers = new HttpHeaders();
            headers.setContentType(MediaType.APPLICATION_JSON);
            headers.setBearerAuth(openAiApiKey);

            Map<String, Object> body = Map.of(
                    "model", openAiModel,
                    "messages", List.of(
                            Map.of("role", "system", "content",
                                    "You are a helpful writing assistant for a knowledge-sharing platform."),
                            Map.of("role", "user", "content", prompt)
                    ),
                    "max_tokens", 500,
                    "temperature", 0.7
            );

            HttpEntity<Map<String, Object>> request = new HttpEntity<>(body, headers);
            ResponseEntity<String> response = restTemplate.postForEntity(openAiApiUrl, request, String.class);

            JsonNode root = objectMapper.readTree(response.getBody());
            return root.path("choices").get(0).path("message").path("content").asText().trim();

        } catch (Exception e) {
            log.error("OpenAI API call failed: {}", e.getMessage());
            return "AI service temporarily unavailable. Please try again later.";
        }
    }
}
