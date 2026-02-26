package com.knowledgeplatform.dto.article;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import lombok.Data;

@Data
public class ArticleRequest {

    @NotBlank(message = "Title is required")
    @Size(min = 3, max = 255, message = "Title must be 3–255 characters")
    private String title;

    @NotBlank(message = "Content is required")
    private String content;

    private String summary;

    @NotBlank(message = "Category is required")
    private String category;

    private String tags;

    private String status = "published";
}
