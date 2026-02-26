package com.knowledgeplatform;

import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;

@SpringBootApplication
public class KnowledgePlatformApplication {
    public static void main(String[] args) {
        SpringApplication.run(KnowledgePlatformApplication.class, args);
        System.out.println("\n🚀 Knowledge Platform API (Java) running on port 5000\n");
    }
}
