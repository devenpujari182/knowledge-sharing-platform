# Knowledge Sharing Platform — Frontend

A modern, production-ready React application built with **Vite**, featuring a rich article editor, AI writing assistant, and a premium dark-mode UI.

---

## Architecture

```
React (Vite) + React Router v6 + Axios + React Quill + React Hot Toast
```

**State management**: React Context API (`AuthContext` for global auth state)
**Routing**: React Router v6 with nested routes and protected route wrapper
**HTTP**: Axios instance with JWT interceptor and 401 auto-redirect
**Editor**: React Quill (rich text) with textarea fallback

---

## Component Structure

```
frontend/src/
├── components/
│   ├── Navbar.jsx          # Sticky nav — auth-conditional links + avatar
│   ├── ArticleCard.jsx     # Reusable article preview card
│   ├── ProtectedRoute.jsx  # Redirect unauthenticated users
│   └── LoadingSpinner.jsx  # Centered spinner with optional message
├── context/
│   └── AuthContext.jsx     # Auth state, login/signup/logout, localStorage persistence
├── pages/
│   ├── HomePage.jsx        # Hero + search + filter + paginated article grid
│   ├── ArticleDetailPage.jsx  # Full article view + HTML rendering + owner controls
│   ├── CreateEditArticlePage.jsx  # Rich editor + AI sidebar + dual create/edit mode
│   ├── DashboardPage.jsx   # Stats + articles table + account info
│   ├── LoginPage.jsx       # Login form with validation
│   └── SignupPage.jsx      # Signup form with password confirmation
├── utils/
│   └── api.js              # Axios instance with base URL + JWT + 401 handler
├── App.jsx                 # Route definitions with ProtectedRoute wrapper
├── main.jsx                # React root with BrowserRouter + AuthProvider + Toaster
└── index.css               # Global dark-mode CSS with design system variables
```

---

## AI Integration

The AI features live in **`CreateEditArticlePage.jsx`**, which calls backend endpoints that proxy to `services/ai.service.js`:

| Button | Endpoint | Description |
|--------|----------|-------------|
| Improve with AI | POST /api/articles/ai/improve | Rewrites content clearly and concisely |
| Suggest Better Title | POST /api/articles/ai/title | Generates SEO-friendly title |
| Suggest Tags | POST /api/articles/ai/tags | Returns 5-8 relevant tags |
| Preview Summary | POST /api/articles/ai/summarize | Previews auto-generated summary |

**Apply Workflow**: AI results are shown in the sidebar. Clicking "Apply" updates the relevant form field directly.

**Auto Summary**: When an article is published/updated, the backend automatically generates a summary via the AI service (no extra click needed).

---

## Pages Overview

| Page | Route | Access |
|------|-------|--------|
| Home | / | Public |
| Article Detail | /articles/:id | Public |
| Login | /login | Public |
| Signup | /signup | Public |
| Create Article | /articles/new | Auth required |
| Edit Article | /articles/:id/edit | Auth + Owner |
| Dashboard | /dashboard | Auth required |

---

## Setup Instructions

### Prerequisites
- Node.js 18+
- Backend running on port 5000

### Steps

```bash
# 1. Navigate to frontend
cd knowledge-platform/frontend

# 2. Install dependencies
npm install --legacy-peer-deps

# 3. Configure environment
# .env already created - edit VITE_API_URL if needed
# Default: http://localhost:5000/api

# 4. Start dev server
npm run dev
```

Frontend will start at http://localhost:5173

### Environment Variables

| Variable | Description | Default |
|----------|-------------|---------|
| VITE_API_URL | Backend API base URL | http://localhost:5000/api |
