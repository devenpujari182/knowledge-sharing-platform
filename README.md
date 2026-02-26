# knowledge-sharing-platform
Knowledge Sharing Platform – Backend
🚀 1️⃣ Approach
🏗 Architecture Overview

The backend is built using Spring Boot following a clean layered architecture:

Controller → Service → Repository → Database

Controller Layer – Handles HTTP requests and responses.

Service Layer – Contains business logic.

Repository Layer – Handles database interaction using Spring Data JPA.

Security Layer – JWT authentication and authorization using Spring Security.

AI Service Layer – Handles AI-powered content improvement and summary generation.

The application is stateless and uses JWT-based authentication.

📂 Folder Structure
com.example.knowledgeplatform
│
├── config          → Application configuration
├── controller      → REST API controllers
├── service         → Business logic
├── repository      → JPA repositories
├── entity          → Database entities
├── dto             → Data Transfer Objects
├── security        → JWT & Spring Security config
├── exception       → Global exception handling
└── KnowledgePlatformApplication.java
🎯 Key Design Decisions

Used Spring Data JPA for clean database interaction.

Implemented DTO pattern to avoid exposing entities directly.

Used JWT authentication for stateless security.

Passwords encrypted using BCryptPasswordEncoder.

Used @ControllerAdvice for centralized exception handling.

Implemented role-based authorization.

AI functionality structured in a separate AiService to allow real OpenAI API integration later.

Used application.yml for clean configuration management.

🤖 2️⃣ AI Usage (Mandatory Section)
🛠 AI Tools Used

ChatGPT

GitHub Copilot

💡 Where AI Helped
✅ Code Generation

Generated initial Spring Boot project structure.

Created JWT utility and filter boilerplate.

Generated entity and repository classes.

✅ Refactoring

Improved exception handling structure.

Optimized service layer logic.

Suggested better naming conventions.

✅ SQL Queries

Helped generate CREATE TABLE queries.

Assisted in writing search and filter queries.

✅ API Design

Suggested RESTful endpoint structure.

Improved HTTP status code usage.

✅ AI Feature Implementation

Helped structure AiService for OpenAI integration.

Suggested prompt design for:

Content improvement

Summary generation

Tag suggestions

🔍 What Was Reviewed / Corrected Manually

Adjusted JWT filter logic for proper authentication flow.

Improved validation annotations.

Modified AI responses to match project requirements.

Secured endpoints properly using Spring Security.

Ensured only article author can edit/delete.

⚙️ 3️⃣ Setup Instructions
📌 Prerequisites

Java 17+

Maven

MySQL

Postman (for testing)

🔐 Environment Variables

Configure in application.yml:

spring:
  datasource:
    url: jdbc:mysql://localhost:3306/knowledge_db
    username: root
    password: your_password

jwt:
  secret: your_jwt_secret_key
  expiration: 86400000

ai:
  openai:
    api-key: your_openai_api_key
🗄 Database Setup

Create database:

CREATE DATABASE knowledge_db;

Run application (tables auto-created if ddl-auto=update).

▶ Backend Run
mvn clean install
mvn spring-boot:run

Server runs on:

http://localhost:8080
📘 FRONTEND README (React)
Knowledge Sharing Platform – Frontend
🚀 1️⃣ Approach
🏗 Architecture Overview

Frontend built using React (Vite) with component-based architecture.

Axios for API calls

React Router for navigation

Context API for authentication state

React Quill for rich text editor

Application structure is modular and scalable.

📂 Folder Structure
src/
│
├── components      → Reusable UI components
├── pages           → Application pages
├── services        → API calls (Axios)
├── context         → Auth context
├── hooks           → Custom hooks
├── utils           → Utility functions
└── App.jsx
🎯 Key Design Decisions

Used Context API for global authentication state.

Implemented Protected Routes for authenticated users.

Created reusable API service layer using Axios.

Used React Quill for rich text editing.

Implemented search and filter on Home page.

Loading states added for better UX.

Clean UI with simple responsive design.

🤖 2️⃣ AI Usage (Mandatory Section)
🛠 AI Tools Used

ChatGPT

GitHub Copilot

💡 Where AI Helped
✅ Code Generation

Generated initial React project structure.

Created protected route logic.

Built reusable Axios API service.

✅ Refactoring

Improved component reusability.

Simplified state management.

Optimized API integration logic.

✅ UI Ideas

Suggested layout for article cards.

Designed dashboard structure.

Suggested navigation bar layout.

✅ AI Integration

Helped structure "Improve with AI" button.

Designed API call to backend AI endpoint.

Structured summary auto-generation workflow.

🔍 What Was Reviewed / Corrected Manually

Adjusted API error handling.

Improved search/filter responsiveness.

Fixed authentication token storage logic.

Refined UI spacing and layout manually.

⚙️ 3️⃣ Setup Instructions
📌 Prerequisites

Node.js (v18+)

Backend running on port 8080

🔐 Environment Variables

Create .env file:

VITE_API_BASE_URL=http://localhost:8080/api
▶ Frontend Setup
npm install
npm run dev

Frontend runs on:

http://localhost:5173
🎥 Demo Flow (For Recording)

Signup

Login

Create Article

Use “Improve with AI”

Save article (summary auto-generated)

Edit article

Delete article

Search article

Filter by category
