# 🎓 Ask My Course | Advanced Stateless RAG Assistant

![Banner](./assets/banner.png)

[![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
[![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![Google Gemini](https://img.shields.io/badge/Google_Gemini-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://deepmind.google/technologies/gemini/)
[![Vercel](https://img.shields.io/badge/Vercel-000000?style=for-the-badge&logo=vercel&logoColor=white)](https://vercel.com/)

> **The ultimate AI Tutor for the modern student.** Ask My Course is a production-grade, stateless Retrieval-Augmented Generation (RAG) system optimized for university documents, lab manuals, and research papers.

---

## ✨ Features

- 🚀 **Stateless Architecture**: 100% reliable on Vercel/Serverless. No memory loss between questions.
- 💨 **Bulletproof Search**: Powered by a high-performance, pure Numpy similarity engine (replacing heavy C++ binaries).
- 🧠 **Google Gemini 2.0 Flash**: State-of-the-art reasoning and speed for academic support.
- 📂 **Instant Document Extraction**: Manual chunking and indexing optimized for university-scale PDFs.
- 🔍 **Interactive Citations**: Click on any citation to see the exact text snippet used from your PDF.
- 🎨 **Premium Glassmorphism UI**: A stunning, high-end design optimized for dark-mode study sessions.

---

## 🛠️ Tech Stack

### Backend (Stateless Brain)
- **FastAPI**: High-performance asynchronous Python API.
- **Google GenAI SDK**: Powering generation with `gemini-2.0-flash`.
- **Google Embedding API**: Cloud-based vector generation via `text-embedding-004`.
- **Numpy Vector Search**: Lightweight and stable L2 similarity engine.

### Frontend (Modern Face)
- **Next.js 15 (Latest)**: Modern React framework with App Router.
- **React-Markdown**: Beautifully rendered academic responses with full math/code support.
- **Vanilla CSS**: Premium design system with glassmorphism and micro-animations.

---

## 🏗️ System Architecture

```mermaid
graph TD
    A[PDF Upload] --> B(pypdf Extraction)
    B --> C(Manual Chunking)
    C --> D[Client-Side Storage]
    
    E[User Question] --> F(Stateless Backend)
    D --> F
    F --> G(Numpy Similarity Search)
    G --> H(Google Gemini 2.0 Flash)
    H --> I[Streamed Response with Citations]
```

---

## 🚀 Getting Started

### 1. Clone & Setup
```bash
git clone https://github.com/adityacs50-lab/Simple-rag.git
cd Simple-rag
```

### 2. Configure Environment
Create a `.env` file in the root directory:
```env
GOOGLE_API_KEY=your_gemini_api_key
```

### 3. Install & Run
```bash
# Install Node dependencies
npm install

# Run Frontend + Backend (Locally)
npm run dev
```

---

## 🤝 Contributing
Built with ❤️ for students worldwide. Pull requests are welcome!

---

*Powered by Google Gemini and Modern Stateless RAG Architecture.*
