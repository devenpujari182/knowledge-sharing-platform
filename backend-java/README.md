# Knowledge Sharing Platform — Java Backend

A production-ready Spring Boot 3 REST API for the Knowledge Sharing Platform, with JWT auth, MySQL via JPA, BCrypt, and a pluggable AI service.

---

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Framework | Spring Boot 3.2 |
| Language | Java 17 |
| Build | Maven |
| Database | MySQL 8 + Spring Data JPA + Hibernate |
| Auth | Spring Security + JWT (jjwt 0.12.5) |
| Password | BCryptPasswordEncoder (strength 12) |
| AI | Pluggable AiService (mock → OpenAI) |
| Validation | Jakarta Bean Validation |
| Error Handling | @RestControllerAdvice GlobalExceptionHandler |

---

## Architecture

```
MVC Pattern:
Controller → Service → Repository → MySQL
                  ↓
              AiService (OpenAI / Mock)
```

```
backend-java/src/main/java/com/knowledgeplatform/
├── controller/         REST controllers (@RestController)
├── service/            Business logic (@Service)
├── repository/         JPA data layer (@Repository)
├── model/              JPA entities (@Entity)
├── dto/                Request/Response objects
├── security/           JWT filter, UserDetailsService
├── config/             Security, CORS, AppConfig beans
└── exception/          Global handler + custom exceptions
```

---

## Folder Structure Explained

| Package | Purpose |
|---------|---------|
| `controller/` | HTTP layer — maps routes to service calls |
| `service/` | Business logic, validation, AI integration |
| `repository/` | JPA Repositories with custom JPQL queries |
| `model/` | JPA Entities (User, Article) with Lombok |
| `dto/` | Type-safe request/response objects |
| `security/` | JwtUtil, JwtAuthFilter (OncePerRequestFilter), UserDetailsService |
| `config/` | SecurityConfig (filter chain), CorsConfig, AppConfig (RestTemplate) |
| `exception/` | GlobalExceptionHandler + ResourceNotFoundException, UnauthorizedException, ForbiddenException |

---

## AI Service

`service/AiService.java` is the single integration point:

```java
// If OPENAI_API_KEY is set → calls real OpenAI via RestTemplate
// If not set              → returns friendly mock responses
```

**To enable real AI:**
```properties
# application.properties
app.openai.api-key=sk-...your-key...
app.openai.model=gpt-4
```
No code changes required.

**Endpoints:**

| Endpoint | AI Operation |
|----------|-------------|
| POST /api/articles/ai/improve | Improve text grammar & clarity |
| POST /api/articles/ai/summarize | Generate article summary |
| POST /api/articles/ai/tags | Suggest SEO tags |
| POST /api/articles/ai/title | Suggest better title |
| POST /api/articles (create) | Auto-generates summary on save |

---

## API Endpoints

| Method | Path | Auth | Description |
|--------|------|------|-------------|
| GET | /api/health | Public | Health check |
| POST | /api/auth/signup | Public | Register (BCrypt) |
| POST | /api/auth/login | Public | Login → JWT |
| GET | /api/articles | Public | List (search+filter+page) |
| GET | /api/articles/categories | Public | Distinct categories |
| GET | /api/articles/:id | Public | Article detail |
| POST | /api/articles | JWT | Create article |
| PUT | /api/articles/:id | JWT+Owner | Update article |
| DELETE | /api/articles/:id | JWT+Owner | Delete article |
| GET | /api/articles/user/me | JWT | My articles |
| GET | /api/users/profile | JWT | User profile |
| GET | /api/users/dashboard | JWT | Dashboard stats |

---

## Setup Instructions

### Prerequisites
- Java 17 (`java -version`)
- Maven 3.9+ (`mvn -version`)
- MySQL 8 running locally

### Steps

```bash
# 1. Initialize the database
mysql -u root -p < schema.sql

# 2. Set environment variables (Windows)
set DB_PASSWORD=your_mysql_password
set JWT_SECRET=kp_super_secret_key_32_chars_minimum

# Or edit src/main/resources/application.properties directly

# 3. Build
cd backend-java
mvn clean package -DskipTests

# 4. Run
mvn spring-boot:run

# OR run the JAR directly:
java -jar target/knowledge-platform-1.0.0.jar
```

API starts at **http://localhost:5000**
