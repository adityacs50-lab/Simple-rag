import os
import io
import json
import uvicorn
import pypdf
import numpy as np
from fastapi import FastAPI, UploadFile, File, HTTPException
from fastapi.middleware.cors import CORSMiddleware
from fastapi.responses import StreamingResponse
from pydantic import BaseModel
from dotenv import load_dotenv

# 1. Import the new official Google GenAI SDK
from google import genai

load_dotenv()

app = FastAPI(title="Course-PDF RAG Assistant")

# CORS
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Configuration
GOOGLE_API_KEY = os.getenv("GOOGLE_API_KEY")

# 2. Initialize the GenAI Client instead of using genai.configure()
client = None
if GOOGLE_API_KEY:
    client = genai.Client(api_key=GOOGLE_API_KEY)

# Global storage (In-memory for this demo, usually persistent)
class DocumentStore:
    def __init__(self):
        self.chunks = [] # List of dicts with {text, source, page}
        self.embeddings = None
        self.embedding_dim = 768 # For Google text-embedding-004

    def add_document(self, text: str, source: str, page_num: int):
        # Improved chunking with clear boundaries
        chunk_size = 1200
        overlap = 200
        
        words = text.split()
        for i in range(0, len(words), chunk_size // 6): # Approx 6 chars per word
            chunk_words = words[i:i + (chunk_size // 5)]
            chunk_text = " ".join(chunk_words)
            if len(chunk_text.strip()) > 50: # Avoid tiny fragments
                self.chunks.append({
                    "text": chunk_text,
                    "source": source,
                    "page": page_num
                })
        print(f"Added {len(self.chunks)} total chunks so far...")

    def build_index(self):
        if not self.chunks or not client:
            return
        
        texts = [c["text"] for c in self.chunks]
        # Using Google Cloud Embeddings
        response = client.models.embed_content(
            model='text-embedding-004',
            contents=texts
        )
        embeddings = [e.values for e in response.embeddings]
        self.embeddings = np.array(embeddings).astype('float32')

    def search(self, query: str, k: int = 3):
        if self.embeddings is None or not client:
            return []
        
        response = client.models.embed_content(
            model='text-embedding-004',
            contents=query
        )
        query_vec = np.array(response.embeddings[0].values).astype('float32')
        
        # Pure Numpy L2 distance search (Super stable on Vercel)
        # distance = sqrt(sum((x - y)^2))
        distances = np.linalg.norm(self.embeddings - query_vec, axis=1)
        indices = np.argsort(distances)[:k]
        
        results = []
        for idx in indices:
            results.append(self.chunks[idx])
        return results

doc_store = DocumentStore()

class QueryRequest(BaseModel):
    question: str
    context_data: List[dict] # List of {text, source, page}

@app.get("/")
def root():
    return {"status": "alive", "message": "Course-PDF RAG API is running"}

@app.post("/upload")
async def upload_pdf(file: UploadFile = File(...)):
    if not file.filename.endswith('.pdf'):
        raise HTTPException(status_code=400, detail="Only PDF files are supported")
    
    content = await file.read()
    pdf_reader = pypdf.PdfReader(io.BytesIO(content))
    
    extracted_chunks = []
    total_pages = len(pdf_reader.pages)
    
    # We use a temporary store to chunk the text
    temp_store = DocumentStore()
    for i in range(total_pages):
        page_text = pdf_reader.pages[i].extract_text()
        if page_text:
            temp_store.add_document(page_text, file.filename, i + 1)
    
    return {
        "message": f"Successfully processed {file.filename}", 
        "pages": total_pages,
        "chunks": temp_store.chunks # Return the chunks to the frontend for stateless storage
    }

@app.post("/ask")
async def ask_question(req: QueryRequest):
    if not req.context_data:
        raise HTTPException(status_code=400, detail="No document context provided.")
    
    # 1. Retrieval (On-the-fly indexing for statelessness)
    # This is fast for university documents (~70 pages)
    store = DocumentStore()
    store.chunks = req.context_data
    store.build_index()
    
    relevant_chunks = store.search(req.question)
    context = "\n\n".join([f"--- Source: {c['source']} (Page {c['page']}) ---\n{c['text']}" for c in relevant_chunks])
    
    # 2. Generation 
    if not client:
        async def mock_stream():
            yield "data: " + json.dumps({"answer": "Context found, but GOOGLE_API_KEY is missing.", "sources": relevant_chunks}) + "\n\n"
        return StreamingResponse(mock_stream(), media_type="text/event-stream")

    prompt = f"""
    You are an expert, highly organized AI Teaching Assistant for university students. 
    Your goal is to provide clear, systematic, and "neat and clean" answers based strictly on the provided course documents.

    FORMATTING RULES FOR A CLEAN UI:
    1. Structure: One intro sentence, bullet points for key facts, and one summary sentence.
    2. Typography: Use bold text (**term**) only for the most important concepts. Avoid over-using stars.
    3. Scannability: Use headings (###) to separate different topics. Keep paragraphs short.
    4. Citations: Append `[Page X]` naturally at the end of relevant points.
    5. Grounding: If not in context, say: "I'm sorry, but the provided documents do not contain information about this."

    Context:
    {context}

    Student's Question: {req.question}
    
    Answer:
    """
    
    async def generate_stream():
        try:
            # First yield the sources so the frontend knows them immediately
            yield "data: " + json.dumps({"sources": relevant_chunks}) + "\n\n"
            
            # 3. Call the modern API using generate_content_stream
            response = client.models.generate_content_stream(
                model='gemini-2.5-flash',
                contents=prompt
            )
            
            for chunk in response:
                if chunk.text:
                    yield "data: " + json.dumps({"chunk": chunk.text}) + "\n\n"
            
            yield "data: [DONE]\n\n"
        except Exception as e:
            print(f"DEBUG: Generation Error: {e}")
            yield "data: " + json.dumps({"error": str(e)}) + "\n\n"

    return StreamingResponse(generate_stream(), media_type="text/event-stream")

if __name__ == "__main__":
    uvicorn.run(app, host="0.0.0.0", port=8000)