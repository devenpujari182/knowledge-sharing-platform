package com.knowledgeplatform.repository;

import com.knowledgeplatform.model.Article;
import com.knowledgeplatform.model.User;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public interface ArticleRepository extends JpaRepository<Article, Long> {

    // ─── Public Listing ───────────────────────────────────────────────────────

    @Query("""
        SELECT a FROM Article a JOIN FETCH a.author
        WHERE a.status = 'published'
        AND (:category IS NULL OR a.category = :category)
        AND (:search IS NULL OR
             LOWER(a.title) LIKE LOWER(CONCAT('%', :search, '%')) OR
             LOWER(a.content) LIKE LOWER(CONCAT('%', :search, '%')) OR
             LOWER(a.tags) LIKE LOWER(CONCAT('%', :search, '%')))
        ORDER BY a.createdAt DESC
        """)
    Page<Article> findPublished(
            @Param("category") String category,
            @Param("search") String search,
            Pageable pageable
    );

    // ─── My Articles ─────────────────────────────────────────────────────────

    List<Article> findByAuthorOrderByCreatedAtDesc(User author);

    // ─── Count stats ─────────────────────────────────────────────────────────

    long countByAuthor(User author);

    long countByAuthorAndStatus(User author, Article.Status status);

    // ─── Distinct categories ──────────────────────────────────────────────────

    @Query("SELECT DISTINCT a.category FROM Article a WHERE a.status = 'published' ORDER BY a.category")
    List<String> findDistinctCategories();
}
