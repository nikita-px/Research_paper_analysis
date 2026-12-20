# Research Paper Analyzer AI

## Project Summary

Research Paper Analyzer AI is a full-stack application designed to help users upload research papers in PDF or DOCX format, paste raw text, and obtain AI-generated academic summaries, structured insights, and interactive Q&A capabilities. The application supports authentication, document history, export to PDF/DOCX, and uses modern UI design with a responsive, animated frontend.

## Goals

- Enable users to upload research papers and receive a structured analysis.
- Extract paper metadata and academic insights such as methodology, problem statement, findings, conclusion, research gap, future scope, and limitations.
- Provide an interactive chat assistant for asking questions about an uploaded paper.
- Persist user-specific upload history and support re-visiting previous analyses.
- Export analysis results as downloadable PDF or DOCX files.

## Tech Stack

### Frontend
- Next.js 16
- React 19
- Tailwind CSS v4
- Framer Motion
- Lucide React
- Recharts

### Backend
- Node.js
- Express.js
- MongoDB + Mongoose
- JWT authentication
- bcrypt password hashing
- Multer for file upload handling
- pdf-parse and mammoth for PDF/DOCX parsing
- PDFKit and docx for export generation
- Google Gemini AI via `@google/genai`
- OpenAI fallback via `openai`
- Anthropic SDK fallback via `@anthropic-ai/sdk`
- LangChain utilities
- Local Python NLP fallback microservice

## Architecture Overview

The project is divided into two main folders:

- `frontend/`: Next.js app for UI, routing, and client-side behavior. 
- `backend/`: Express API, authentication, database models, AI processing, and export endpoints.

There is also a local Python microservice under `backend/python-nlp/` used as a fallback AI text analyzer when the Gemini API key is not available.

## Frontend Overview

### Main UI Pages

- `/`: Landing page with product overview and feature highlights.
- `/login`: User login page.
- `/register`: User registration page.
- `/dashboard`: User dashboard containing upload controls and document history.
- `/analysis/[id]`: Detailed view for a specific document, including summary, insights, chat, and export.
- `/features/[slug]`: Feature detail pages for marketing content.

### Key Components

- `frontend/src/components/UploadZone.tsx`
  - Handles file drag/drop and browse upload.
  - Accepts PDF and DOCX files.
  - Supports pasted text analysis.
  - Sends upload requests to backend and navigates to the analysis result upon success.

- `frontend/src/components/Navbar.tsx`
  - Displays auth-aware navigation links.
  - Handles logout by clearing auth data from localStorage.

- `frontend/src/app/dashboard/page.tsx`
  - Fetches and displays user upload history.
  - Shows a summary of previous analyses.
  - Contains the upload area.

- `frontend/src/app/analysis/[id]/page.tsx`
  - Fetches the selected document by ID.
  - Displays extracted insights and summary data.
  - Provides a chat interface to ask questions about the document.
  - Offers export buttons for PDF and DOCX.

## Backend Overview

### Entry Point

- `backend/index.js`
  - Loads environment variables from `.env`.
  - Configures Express with CORS, JSON body parsing, and URL-encoded parsing.
  - Connects to MongoDB.
  - Registers API route modules.

### Authentication

- `backend/routes/auth.js`
  - `POST /api/auth/register` – Register a new user.
  - `POST /api/auth/login` – Authenticate a user.
  - Returns JWT tokens and basic user metadata.

- `backend/middleware/auth.js`
  - Validates JWT tokens from the `x-auth-token` header.
  - Attaches decoded user ID to `req.user`.

### Document Upload and Retrieval

- `backend/routes/upload.js`
  - `POST /api/upload` – Upload and analyze a document.
    - Accepts either a file or pasted text.
    - Extracts raw text using parser utilities.
    - Calls `analyzePaper` in `backend/utils/ai.js`.
    - Saves analysis output under the authenticated user.
  - `GET /api/upload` – Fetch history of documents for the current user.
  - `GET /api/upload/:id` – Fetch a single document by ID.

### Chat Interface

- `backend/routes/chat.js`
  - `POST /api/chat/:id` – Ask a question about the given document.
  - Uses `chatWithPaper` from `backend/utils/ai.js` to generate answers.

### Export Functionality

- `backend/routes/export.js`
  - `GET /api/export/:id/pdf` – Export analysis as a PDF.
  - `GET /api/export/:id/docx` – Export analysis as a DOCX file.

## Data Models

### User Model
- File: `backend/models/User.js`
- Fields:
  - `name` (String)
  - `email` (String, unique)
  - `password` (String, hashed)
  - `role` (`student` or `admin`)
  - `department` (String)
  - `createdAt` (Date)

### Document Model
- File: `backend/models/Document.js`
- Fields:
  - `userId` (ObjectId reference to User)
  - `title` (String)
  - `originalFilename` (String)
  - `textContent` (String)
  - `insights` (Object)
  - `createdAt` (Date)

### Document Insights Schema
- `domain`
- `abstract`
- `summary`
- `objectives`
- `problemStatement`
- `researchProblem`
- `methodology`
- `keyFindings`
- `conclusion`
- `researchGap`
- `futureScope`
- `limitations`
- `keywords`
- `classification`
- `detailedSummary`
- `technologiesUsed`
- `resultsAnalysis`
- `chartData`
- `sectionWiseExplanation`
- `entities` (organizations, technologies, datasets, authors)

## AI Pipeline

### Primary AI Provider
- `backend/utils/ai.js` uses Google Gemini via `@google/genai`.
- If configured, Gemnius handles structural insight extraction and summary generation.
- Summaries are produced with a targeted word count.

### Fallback Providers
- OpenAI GPT (`openai` package) as a backup option.
- `Anthropic` SDK available for additional fallback.
- Local Python NLP microservice as a final fallback if no Gemini API key exists.

### Local Python NLP Service
- Folder: `backend/python-nlp/`
- Script: `app.py`
- Used when `GEMINI_API_KEY` is missing or unavailable.
- Responds to local endpoints such as `/analyze` and likely `/preprocess`.

### Chat Flow
- Paper text is chunked and embedded.
- Similarity search selects the most relevant chunks.
- The selected chunks plus the user question are sent to Gemini for answer generation.

## Environment Variables

### Backend `.env`
- `PORT=5000`
- `MONGODB_URI=mongodb://localhost:27017/research_analyzer`
- `JWT_SECRET=supersecretjwtkey_replace_me`
- `GEMINI_API_KEY=your_gemini_api_key_here`
- `OPENAI_API_KEY=your_openai_api_key_here`
- `ANTHROPIC_API_KEY=your_anthropic_api_key_here`

### Important Notes
- `JWT_SECRET` must be set for authentication.
- `GEMINI_API_KEY` enables the main AI path.
- Without `GEMINI_API_KEY`, local Python NLP fallback must be running.
- The frontend currently uses hard-coded `http://localhost:5000` API URLs.

## Setup Instructions

### Backend Setup
1. Navigate to `backend`:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Create and configure `.env`.
4. Start the server:
   ```bash
   npm run dev
   # or
   node index.js
   ```

### Frontend Setup
1. Navigate to `frontend`:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the app:
   ```bash
   npm run dev
   ```

### Python NLP Fallback
1. Navigate to `backend/python-nlp`.
2. Run:
   ```bash
   python app.py
   ```
3. Ensure it is available on `http://127.0.0.1:8000`.

## Deployment Notes

### Backend Deployment
- Deploy as a Node.js service.
- Set environment variables in the hosting provider.
- Use a production MongoDB Atlas URI.
- Recommended start command: `node index.js`.

### Frontend Deployment
- Deploy the `frontend/` directory as a Next.js app.
- If backend API is not local, replace hard-coded backend URLs with environment-based URLs.

## Known Limitations

- Hard-coded backend URL in frontend code is not production-ready.
- The Python NLP service must run separately if the Gemini key is unavailable.
- Some backend routes such as complaints are present but not integrated with the current frontend.
- No automated tests are included.
- No production-grade process manager or WSGI server is configured by default.

## Troubleshooting

### Frontend "Failed to fetch" error
This error typically means the frontend could not reach the backend API at `http://localhost:5000/api/upload`.

Common fixes:
- Ensure the backend server is running in `backend/` with `npm run dev` or `node index.js`.
- Confirm the backend is listening on port `5000`.
- If you are using a different backend address for deployment, update the frontend API URLs.

If the backend is running and you still see the error, verify that CORS is enabled in `backend/index.js` and that the frontend is using the correct API URL.

## Future Enhancements

- Add environment-based API URLs to the frontend.
- Replace browser alerts with toast notifications.
- Add upload progress indicators.
- Cache embeddings for faster chat responses.
- Add unit and integration tests.
- Add pagination for dashboard history.
- Add support for additional document formats.

## Quick Reference

### Frontend commands
```bash
cd frontend
npm install
npm run dev
```

### Backend commands
```bash
cd backend
npm install
npm run dev
```

### Python fallback
```bash
cd backend/python-nlp
python app.py
```
