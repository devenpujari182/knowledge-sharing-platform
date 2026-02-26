package com.knowledgeplatform.dto.article;

import com.knowledgeplatform.model.Article;
import lombok.AllArgsConstructor;
import lombok.Builder;
import lombok.Data;
import lombok.NoArgsConstructor;

import java.time.LocalDateTime;

@Data
@Builder
@NoArgsConstructor
@AllArgsConstructor
public class ArticleResponse {

    private Long id;
    private String title;
    private String content;
    private String summary;
    private String category;
    private String tags;
    private String status;
    private LocalDateTime createdAt;
    private LocalDateTime updatedAt;
    private Long authorId;
    private String authorName;
    private String authorEmail;

    public static ArticleResponse from(Article article) {
        return ArticleResponse.builder()
                .id(article.getId())
                .title(article.getTitle())
                .content(article.getContent())
                .summary(article.getSummary())
                .category(article.getCategory())
                .tags(article.getTags())
                .status(article.getStatus().name())
                .createdAt(article.getCreatedAt())
                .updatedAt(article.getUpdatedAt())
                .authorId(article.getAuthor() != null ? article.getAuthor().getId() : null)
                .authorName(article.getAuthor() != null ? article.getAuthor().getUsername() : null)
                .authorEmail(article.getAuthor() != null ? article.getAuthor().getEmail() : null)
                .build();
    }

    /** Summary-only projection (no content) — for list views */
    public static ArticleResponse fromSummary(Article article) {
        return ArticleResponse.builder()
                .id(article.getId())
                .title(article.getTitle())
                .summary(article.getSummary())
                .category(article.getCategory())
                .tags(article.getTags())
                .status(article.getStatus().name())
                .createdAt(article.getCreatedAt())
                .updatedAt(article.getUpdatedAt())
                .authorId(article.getAuthor() != null ? article.getAuthor().getId() : null)
                .authorName(article.getAuthor() != null ? article.getAuthor().getUsername() : null)
                .build();
    }
}
