package com.knowledgeplatform.service;

import com.knowledgeplatform.dto.article.ArticleRequest;
import com.knowledgeplatform.dto.article.ArticleResponse;
import com.knowledgeplatform.exception.ForbiddenException;
import com.knowledgeplatform.exception.ResourceNotFoundException;
import com.knowledgeplatform.model.Article;
import com.knowledgeplatform.model.User;
import com.knowledgeplatform.repository.ArticleRepository;
import com.knowledgeplatform.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
@Slf4j
public class ArticleService {

    private final ArticleRepository articleRepository;
    private final UserRepository userRepository;
    private final AiService aiService;

    // ─── Public: list with search/filter/pagination ───────────────────────────

    public Map<String, Object> getArticles(String search, String category, int page, int limit) {
        // Normalize blank strings to null so JPQL :param IS NULL check works
        String searchParam = (search == null || search.isBlank()) ? null : search.trim();
        String categoryParam = (category == null || category.isBlank()) ? null : category.trim();

        Pageable pageable = PageRequest.of(page - 1, limit);
        Page<Article> articlePage = articleRepository.findPublished(categoryParam, searchParam, pageable);

        List<ArticleResponse> articles = articlePage.getContent().stream()
                .map(ArticleResponse::fromSummary)
                .toList();

        return Map.of(
                "articles", articles,
                "total", articlePage.getTotalElements(),
                "page", page,
                "pages", articlePage.getTotalPages()
        );
    }

    // ─── Public: single article ───────────────────────────────────────────────

    public ArticleResponse getArticleById(Long id) {
        Article article = articleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Article not found."));
        return ArticleResponse.from(article);
    }

    // ─── Auth: create ─────────────────────────────────────────────────────────

    @Transactional
    public ArticleResponse createArticle(ArticleRequest request, String userEmail) {
        User author = getUser(userEmail);

        // Auto-generate AI summary
        String summary = request.getSummary();
        if (summary == null || summary.isBlank()) {
            try {
                summary = aiService.generateSummary(request.getContent());
            } catch (Exception e) {
                log.warn("AI summary generation failed: {}", e.getMessage());
                summary = null;
            }
        }

        Article article = Article.builder()
                .title(request.getTitle())
                .content(request.getContent())
                .summary(summary)
                .category(request.getCategory())
                .tags(request.getTags())
                .status(Article.Status.valueOf(request.getStatus() != null ? request.getStatus() : "published"))
                .author(author)
                .build();

        article = articleRepository.save(article);
        return ArticleResponse.from(article);
    }

    // ─── Auth + Owner: update ─────────────────────────────────────────────────

    @Transactional
    public ArticleResponse updateArticle(Long id, ArticleRequest request, String userEmail) {
        Article article = articleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Article not found."));
        User user = getUser(userEmail);
        checkOwnership(article, user);

        article.setTitle(request.getTitle());
        article.setContent(request.getContent());
        article.setCategory(request.getCategory());
        article.setTags(request.getTags());

        if (request.getStatus() != null) {
            article.setStatus(Article.Status.valueOf(request.getStatus()));
        }

        // Re-generate summary if content changed
        if (request.getSummary() != null && !request.getSummary().isBlank()) {
            article.setSummary(request.getSummary());
        } else {
            try {
                article.setSummary(aiService.generateSummary(request.getContent()));
            } catch (Exception e) {
                log.warn("AI summary on update failed: {}", e.getMessage());
            }
        }

        return ArticleResponse.from(articleRepository.save(article));
    }

    // ─── Auth + Owner: delete ─────────────────────────────────────────────────

    @Transactional
    public void deleteArticle(Long id, String userEmail) {
        Article article = articleRepository.findById(id)
                .orElseThrow(() -> new ResourceNotFoundException("Article not found."));
        User user = getUser(userEmail);
        checkOwnership(article, user);
        articleRepository.delete(article);
    }

    // ─── Auth: my articles ────────────────────────────────────────────────────

    public List<ArticleResponse> getMyArticles(String userEmail) {
        User user = getUser(userEmail);
        return articleRepository.findByAuthorOrderByCreatedAtDesc(user).stream()
                .map(ArticleResponse::fromSummary)
                .toList();
    }

    // ─── Categories ───────────────────────────────────────────────────────────

    public List<String> getCategories() {
        return articleRepository.findDistinctCategories();
    }

    // ─── Helpers ──────────────────────────────────────────────────────────────

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found."));
    }

    private void checkOwnership(Article article, User user) {
        if (!article.getAuthor().getId().equals(user.getId())
                && user.getRole() != User.Role.admin) {
            throw new ForbiddenException("You are not authorized to modify this article.");
        }
    }
}
