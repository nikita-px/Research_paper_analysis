# Research Paper Analyzer AI 🚀

A modern, full-stack AI SaaS platform that allows users to upload research papers (PDF/DOCX) or paste text to generate intelligent summaries, extract key insights, and interact with the paper via an AI chat assistant.

Built with **Next.js 15, Tailwind CSS, Framer Motion** on the frontend, and **Node.js, Express, MongoDB, and Google Gemini API** on the backend.

## 🌟 Features
- **Smart Summarization:** Choose summary lengths from 100 to 2000 words.
- **Deep Insights Extraction:** Automatically extracts Objectives, Methodology, Problem Statement, Findings, Conclusion, Research Gap, and Future Scope.
- **Chat with Paper:** Context-aware Q&A with the uploaded research document.
- **Glassmorphism UI:** Stunning, responsive dark-mode interface with Framer Motion animations.
- **File Parsing:** Robust support for PDF and DOCX files.
- **Secure Authentication:** JWT-based user login and registration.

---

## 🛠️ Tech Stack
**Frontend:**
- Next.js (App Router)
- React
- Tailwind CSS v4
- Framer Motion
- Lucide React

**Backend:**
- Node.js & Express
- MongoDB & Mongoose
- Google Gen AI (`@google/genai`)
- `pdf-parse` & `mammoth` (for DOCX)
- JWT & bcrypt

---

## 🚀 Local Development Setup

### 1. Clone the repository
Ensure you are in the project root directory (`research paper anlysis`).

### 2. Backend Setup
1. Navigate to the backend directory:
   ```bash
   cd backend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Set up environment variables. Open `.env` and configure:
   ```env
   PORT=5000
   MONGODB_URI=mongodb://localhost:27017/research_analyzer
   JWT_SECRET=supersecretjwtkey_replace_me
   GEMINI_API_KEY=your_real_gemini_api_key_here
   ```
   *(Note: Without a real Gemini API Key, the backend will return mock data to prevent crashing).*
4. Start the backend development server:
   ```bash
   npm run dev
   # or
   node index.js
   ```
   The backend will run on `http://localhost:5000`.

### 3. Frontend Setup
1. Navigate to the frontend directory:
   ```bash
   cd frontend
   ```
2. Install dependencies:
   ```bash
   npm install
   ```
3. Start the frontend development server:
   ```bash
   npm run dev
   ```
   The frontend will run on `http://localhost:3000`.

---

## 🌍 Deployment Instructions

### Deploying the Backend (Render / Railway / Heroku)
1. Push your backend folder to a GitHub repository.
2. Link the repository to your hosting provider (e.g., Render).
3. Set the Root Directory to `backend`.
4. Build Command: `npm install`
5. Start Command: `node index.js`
6. Add all Environment Variables (`MONGODB_URI`, `JWT_SECRET`, `GEMINI_API_KEY`) to the hosting provider's dashboard. Remember to use a production MongoDB Atlas URI.

### Deploying the Frontend (Vercel)
1. Push your frontend folder to a GitHub repository.
2. Link the repository to **Vercel**.
3. Set the Framework Preset to **Next.js**.
4. Set the Root Directory to `frontend`.
5. *(Optional)* Add a `.env.local` to the Vercel dashboard and update API URLs if you are not using `localhost:5000` in production (e.g. `NEXT_PUBLIC_API_URL=https://your-backend.onrender.com`). *Note: You'll need to update the fetch URLs in the frontend code to use this environment variable.*
6. Click **Deploy**.

---

## 🤝 Contributing
Feel free to open issues and pull requests to add new features like Citation Generators or Plagiarism Checkers!
