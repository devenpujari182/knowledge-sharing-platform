package com.knowledgeplatform.service;

import com.knowledgeplatform.dto.article.ArticleResponse;
import com.knowledgeplatform.dto.auth.AuthResponse;
import com.knowledgeplatform.model.Article;
import com.knowledgeplatform.model.User;
import com.knowledgeplatform.repository.ArticleRepository;
import com.knowledgeplatform.repository.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

import java.util.List;
import java.util.Map;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final ArticleRepository articleRepository;

    public AuthResponse.UserInfo getProfile(String email) {
        User user = getUser(email);
        return AuthResponse.UserInfo.from(user);
    }

    public Map<String, Object> getDashboard(String email) {
        User user = getUser(email);

        long total = articleRepository.countByAuthor(user);
        long published = articleRepository.countByAuthorAndStatus(user, Article.Status.published);
        long drafts = articleRepository.countByAuthorAndStatus(user, Article.Status.draft);

        List<ArticleResponse> articles = articleRepository
                .findByAuthorOrderByCreatedAtDesc(user).stream()
                .map(ArticleResponse::fromSummary)
                .toList();

        return Map.of(
                "stats", Map.of(
                        "total_articles", total,
                        "published", published,
                        "drafts", drafts
                ),
                "articles", articles
        );
    }

    private User getUser(String email) {
        return userRepository.findByEmail(email)
                .orElseThrow(() -> new UsernameNotFoundException("User not found."));
    }
}
