# 🎓 Ask My Course | Advanced RAG Assistant

![Banner](./assets/banner.png)

[![FastAPI](https://img.shields.io/badge/FastAPI-005571?style=for-the-badge&logo=fastapi)](https://fastapi.tiangolo.com/)
[![Next.js](https://img.shields.io/badge/Next.js-000000?style=for-the-badge&logo=nextdotjs&logoColor=white)](https://nextjs.org/)
[![Google Gemini](https://img.shields.io/badge/Google_Gemini-4285F4?style=for-the-badge&logo=google&logoColor=white)](https://deepmind.google/technologies/gemini/)
[![FAISS](https://img.shields.io/badge/FAISS-008080?style=for-the-badge&logo=meta&logoColor=white)](https://github.com/facebookresearch/faiss)

> **The ultimate AI Tutor for the modern student.** Ask My Course is a production-style Retrieval-Augmented Generation (RAG) system designed specifically for syllabus notes, lab manuals, and research papers.

---

## ✨ Features

- 🚀 **Real-time Streaming**: Watch your AI tutor "think" and respond word-by-word.
- 📂 **High-Fidelity PDF Parsing**: Manual chunking and indexing using `pypdf` and `FAISS`.
- 🔍 **Interactive Citations**: Click on any citation to see the exact text snippet used from your PDF.
- 🧠 **Expert Grounding**: Strictly follows your provided documents—no hallucinations.
- 🎨 **Premium Glassmorphism UI**: A stunning, high-end design optimized for study sessions.

---

## 🛠️ Tech Stack

### Backend (The Brain)
- **FastAPI**: High-performance asynchronous API.
- **Official Google GenAI SDK**: Powering generation with `gemini-1.5-flash` and `gemini-2.0-flash`.
- **Sentence Transformers**: Local embeddings using `all-MiniLM-L6-v2`.
- **FAISS**: High-speed vector similarity search.

### Frontend (The Face)
- **Next.js 14**: Modern React framework with App Router.
- **React-Markdown**: Beautifully rendered academic responses.
- **Vanilla CSS**: Premium design system with glassmorphism.

---

## 🏗️ System Architecture

```mermaid
graph TD
    A[PDF Upload] --> B(pypdf Extraction)
    B --> C(Manual Chunking)
    C --> D(Sentence-Transformers Embeddings)
    D --> E[FAISS Vector Store]
    
    F[User Question] --> G(Embedding Generation)
    G --> H(FAISS Similarity Search)
    H --> I[Top Context Retrieval]
    I --> J(Gemini 2.0/1.5 Flash Reasoning)
    J --> K[Streamed Response with Citations]
```

---

## 🚀 Getting Started

### 1. Clone & Setup
```bash
git clone https://github.com/adityacs50-lab/Simple-rag.git
cd Simple-rag
```

### 2. Configure Environment
Create a `.env` file in the `course_rag_backend` directory:
```env
GOOGLE_API_KEY=your_gemini_api_key
```

### 3. Run Backend
```bash
cd course_rag_backend
python -m venv venv
source venv/bin/activate  # venv\Scripts\activate on Windows
pip install -r requirements.txt
python main.py
```

### 4. Run Frontend
```bash
cd course-rag-frontend
npm install
npm run dev
```

---

## 📸 Screen Showcase

> [!TIP]
> **PRO TIP**: Use the **Split-Screen** feature in the app to view source context side-by-side with your chat for maximum productivity.

---

## 🤝 Contributing
Built with ❤️ for students worldwide. Pull requests are welcome!

---

*Powered by Google Gemini and Modern RAG Architecture.*
