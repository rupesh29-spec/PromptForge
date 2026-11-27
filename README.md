# PromptForge – AI-Powered Text-to-Image Prompt Optimizer

A production-quality full-stack application that transforms simple text ideas into structured, high-performing image-generation prompts across **Realistic**, **Artistic**, and **Cinematic** interpretations, scores prompt quality transparently, analyzes prompt differences, and generates side-by-side comparison images.

---

## Architecture Overview

```text
promptforge/
├── backend/                  # Java 21 + Spring Boot 3.3 REST API
│   ├── src/main/java/com/promptforge/
│   │   ├── client/           # Pluggable LLM (OpenAI-compatible, Demo) & Image (OpenAI, Stability, FLUX, Demo) clients
│   │   ├── config/           # CORS, RestClient timeouts, AI provider properties
│   │   ├── controller/       # REST endpoints (/api/prompts, /api/images, /api/health)
│   │   ├── dto/              # Request/Response records & validation annotations
│   │   ├── exception/        # GlobalExceptionHandler & custom exceptions
│   │   ├── model/            # JPA entities (PromptOptimizationRecord, OptimizedVariationRecord, GeneratedImageRecord)
│   │   ├── repository/       # Spring Data JPA repositories
│   │   └── service/          # PromptOptimizationService, PromptScoringService, PromptComparisonService, ImageGenerationService
│   └── pom.xml
├── frontend/                 # React 18 + TypeScript + Vite + Tailwind CSS + shadcn/ui
│   ├── src/
│   │   ├── components/       # layout/, prompt/, results/, gallery/, guide/, ui/
│   │   ├── hooks/            # Toast & state hooks
│   │   ├── pages/            # HomePage, ResultsPage, GalleryPage, GuidePage
│   │   ├── services/         # Axios API clients
│   │   ├── types/            # TypeScript API contracts
│   │   └── utils/            # Helpers, file download, interactive guide scoring
│   └── package.json
└── .env.example              # Environment variable template
```

---

## Prerequisites

- **Java 21** (JDK 21)
- **Maven 3.9+**
- **Node.js 20+** and **npm 10+**
- **MySQL 8+** *(optional — uses embedded H2 file/memory database by default for zero-config local startup)*

---

## Environment Variables (AI Providers & Database)

PromptForge automatically starts in **Demo Mode** if no API keys are provided, generating structured prompt engineering interpretations and deterministic, prompt-reactive procedural artwork (clearly labeled with a `Demo Mode` badge).

To activate **real AI generation**, configure the following environment variables (e.g., in your shell or `backend/.env` / IDE run configuration):

### 1. LLM Provider (Prompt Optimization)

| Variable | Default | Description |
|---|---|---|
| `PROMPTFORGE_LLM_PROVIDER` | `auto` | `auto`, `openai` (any OpenAI-compatible API), or `demo` |
| `PROMPTFORGE_LLM_API_KEY` | *(empty)* | API key for OpenAI / Groq / OpenRouter / Together / etc. |
| `PROMPTFORGE_LLM_BASE_URL` | `https://api.openai.com/v1` | Base URL for OpenAI-compatible Chat Completions endpoint |
| `PROMPTFORGE_LLM_MODEL` | `gpt-4o-mini` | Model ID (e.g. `gpt-4o-mini`, `gpt-4o`, `llama-3.3-70b-versatile`) |

### 2. Image Generation Provider

| Variable | Default | Description |
|---|---|---|
| `PROMPTFORGE_IMAGE_PROVIDER` | `auto` | `auto`, `openai`, `stability`, `flux`, or `demo` |
| `PROMPTFORGE_IMAGE_API_KEY` | *(empty)* | API key for your selected image provider (falls back to `PROMPTFORGE_LLM_API_KEY` when `openai` is selected) |
| `PROMPTFORGE_IMAGE_BASE_URL` | *(provider default)* | Optional custom endpoint URL (e.g., `https://api.openai.com/v1`, `https://api.stability.ai`, or `https://fal.run/fal-ai/flux/schnell`) |
| `PROMPTFORGE_IMAGE_MODEL` | `dall-e-3` | Model name (`dall-e-3`, `gpt-image-1`, `sd3.5-large`, `flux/schnell`, etc.) |

### 3. Optional MySQL Persistence

By default, Spring Boot uses an embedded **H2** database so you can run the app immediately with zero setup. To use MySQL:

```bash
SPRING_PROFILES_ACTIVE=mysql
MYSQL_URL=jdbc:mysql://localhost:3306/promptforge?createDatabaseIfNotExist=true&useSSL=false&allowPublicKeyRetrieval=true
MYSQL_USERNAME=root
MYSQL_PASSWORD=your_password
```

---

## Quick Start

### 1. Start the Backend (Spring Boot)

```bash
cd backend
mvn spring-boot:run
```

The API server runs at `http://localhost:8080`.
Verify health at `http://localhost:8080/api/health`.

### 2. Start the Frontend (Vite + React)

```bash
cd frontend
npm install
npm run dev
```

The web app runs at `http://localhost:5173` and proxies `/api/*` requests to `http://localhost:8080`.

---

## REST API Endpoints

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/health` | Service health, active LLM/Image providers, and demo/live status |
| `POST` | `/api/prompts/optimize` | Generates 3 optimized prompt variations, quality scores, and difference analysis |
| `GET` | `/api/prompts/history` | Lists previous prompt optimizations |
| `GET` | `/api/prompts/{id}` | Fetches a specific optimization session with variations and generated images |
| `DELETE` | `/api/prompts/history/{id}` | Deletes an optimization record |
| `POST` | `/api/images/generate` | Generates or regenerates a single image for a prompt |
| `POST` | `/api/images/generate-all` | Generates images for all 3 optimized prompts side by side |
| `GET` | `/api/images/gallery` | Lists generated images with optional search and style filters |

---

## Running Tests

### Backend Tests
```bash
cd backend
mvn test
```

### Frontend Type-Check & Build
```bash
cd frontend
npm run build
```
