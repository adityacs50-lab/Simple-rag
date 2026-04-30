'use client';

import { useState, useRef, useEffect } from 'react';
import ReactMarkdown from 'react-markdown';

interface Source {
  text: string;
  source: string;
  page: number;
}

interface Message {
  role: 'user' | 'ai';
  content: string;
  sources?: Source[];
}

export default function CourseRAG() {
  const [messages, setMessages] = useState<Message[]>([]);
  const [input, setInput] = useState('');
  const [isUploading, setIsUploading] = useState(false);
  const [isAsking, setIsAsking] = useState(false);
  const [uploadStatus, setUploadStatus] = useState('');
  const [selectedSource, setSelectedSource] = useState<Source | null>(null);
  const [contextData, setContextData] = useState<Source[]>([]); // Stateless context storage
  const chatEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsUploading(true);
    setUploadStatus('Uploading and indexing course documents...');
    
    const formData = new FormData();
    formData.append('file', file);

    try {
      const res = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      const data = await res.json();
      if (data.chunks) {
        setContextData(data.chunks);
        setUploadStatus(`Ready! Indexed ${data.pages} pages from ${file.name}`);
      } else {
        setUploadStatus('Processing failed. Please try again.');
      }
    } catch (error) {
      setUploadStatus('Upload failed. Is the backend running?');
    } finally {
      setIsUploading(false);
    }
  };

  const handleAsk = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isAsking) return;
    if (contextData.length === 0) {
      setUploadStatus('Please upload a document first!');
      return;
    }

    const userMsg: Message = { role: 'user', content: input };
    setMessages(prev => [...prev, userMsg]);
    const currentInput = input;
    setInput('');
    setIsAsking(true);

    const aiMsg: Message = { role: 'ai', content: '', sources: [] };
    setMessages(prev => [...prev, aiMsg]);
    const aiMsgIndex = messages.length + 1;

    try {
      const response = await fetch('/api/ask', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ 
          question: currentInput,
          context_data: contextData // Sending context back to stateless backend
        }),
      });

      if (!response.body) throw new Error('No response body');
      
      const reader = response.body.getReader();
      const decoder = new TextDecoder();
      let finished = false;

      while (!finished) {
        const { value, done } = await reader.read();
        finished = done;
        if (done) break;

        const text = decoder.decode(value);
        const lines = text.split('\n');

        for (const line of lines) {
          if (line.startsWith('data: ')) {
            const dataStr = line.slice(6).trim();
            if (dataStr === '[DONE]') {
              finished = true;
              break;
            }
            try {
              const data = JSON.parse(dataStr);
              if (data.sources) {
                setMessages(prev => {
                  const newMsgs = [...prev];
                  newMsgs[aiMsgIndex] = { ...newMsgs[aiMsgIndex], sources: data.sources };
                  return newMsgs;
                });
              } else if (data.chunk) {
                setMessages(prev => {
                  const newMsgs = [...prev];
                  newMsgs[aiMsgIndex] = { ...newMsgs[aiMsgIndex], content: newMsgs[aiMsgIndex].content + data.chunk };
                  return newMsgs;
                });
              } else if (data.error) {
                setMessages(prev => {
                  const newMsgs = [...prev];
                  newMsgs[aiMsgIndex] = { ...newMsgs[aiMsgIndex], content: 'Error: ' + data.error };
                  return newMsgs;
                });
              }
            } catch (e) {
              // Ignore parse errors for incomplete chunks
            }
          }
        }
      }
    } catch (error) {
      setMessages(prev => {
        const newMsgs = [...prev];
        newMsgs[aiMsgIndex] = { ...newMsgs[aiMsgIndex], content: 'Sorry, I couldn\'t reach the knowledge base.' };
        return newMsgs;
      });
    } finally {
      setIsAsking(false);
    }
  };

  return (
    <main className="container" suppressHydrationWarning>
      <header style={{ marginBottom: '3rem', textAlign: 'center' }}>
        <h1 className="title-gradient" style={{ fontSize: '3.5rem', marginBottom: '0.5rem', letterSpacing: '-0.02em' }}>Ask My Course</h1>
        <p style={{ color: 'var(--text-muted)', fontSize: '1.1rem' }}>Your personal AI tutor for syllabus, lab manuals, and notes</p>
      </header>

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 350px', gap: '2rem', alignItems: 'start' }}>
        <div>
          <section className="glass-card" style={{ marginBottom: '2rem' }}>
            <h2 style={{ marginBottom: '1.25rem', fontSize: '1.4rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
              <span style={{ background: 'var(--primary)', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem' }}>1</span>
              Knowledge Base
            </h2>
            <div style={{ display: 'flex', alignItems: 'center', gap: '1rem' }}>
              <div style={{ position: 'relative', flex: 1 }}>
                <input 
                  type="file" 
                  accept=".pdf" 
                  onChange={handleUpload} 
                  disabled={isUploading}
                  style={{ opacity: 0, position: 'absolute', inset: 0, cursor: 'pointer' }}
                />
                <div style={{ padding: '1rem', border: '2px dashed var(--border)', borderRadius: '0.75rem', textAlign: 'center', color: 'var(--text-muted)' }}>
                  {isUploading ? 'Analyzing Document...' : 'Drop Course PDF Here'}
                </div>
              </div>
            </div>
            {uploadStatus && <p style={{ marginTop: '1rem', color: 'var(--accent)', fontSize: '0.9rem', fontWeight: 500 }}>{uploadStatus}</p>}
          </section>

          <section className="glass-card" style={{ display: 'flex', flexDirection: 'column', height: '600px' }}>
            <h2 style={{ marginBottom: '1.25rem', fontSize: '1.4rem', display: 'flex', alignItems: 'center', gap: '0.5rem' }}>
               <span style={{ background: 'var(--primary)', width: '24px', height: '24px', borderRadius: '50%', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '0.8rem' }}>2</span>
               Chat with Docs
            </h2>
            <div className="chat-box" style={{ flex: 1 }}>
              {messages.length === 0 && (
                <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '8rem' }}>
                  <div style={{ fontSize: '3rem', marginBottom: '1rem' }}>📚</div>
                  <p>Ready to help you study. Upload a file to begin.</p>
                </div>
              )}
              {messages.map((msg, i) => (
                <div key={i} className={`message ${msg.role === 'user' ? 'user-message' : 'ai-message'}`} style={{ animation: 'fadeIn 0.3s ease-out forwards' }}>
                  <div className="markdown-content">
                    {msg.role === 'ai' ? (
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    ) : (
                      <div style={{ whiteSpace: 'pre-wrap' }}>{msg.content}</div>
                    )}
                  </div>
                  {msg.sources && msg.sources.length > 0 && (
                    <div style={{ marginTop: '1rem', borderTop: '1px solid var(--border)', paddingTop: '0.75rem' }}>
                      <p style={{ fontSize: '0.7rem', color: 'var(--text-muted)', marginBottom: '0.4rem', fontWeight: 700, letterSpacing: '0.05em' }}>SOURCES USED:</p>
                      <div style={{ display: 'flex', flexWrap: 'wrap', gap: '0.5rem' }}>
                        {msg.sources.map((s, si) => (
                          <button 
                            key={si} 
                            className="source-tag" 
                            onClick={() => setSelectedSource(s)}
                            style={{ background: 'rgba(99, 102, 241, 0.1)', border: '1px solid rgba(99, 102, 241, 0.2)', padding: '0.25rem 0.6rem', fontSize: '0.75rem' }}
                          >
                            {s.source} (p.{s.page})
                          </button>
                        ))}
                      </div>
                    </div>
                  )}
                </div>
              ))}
              {isAsking && messages[messages.length-1]?.content === '' && (
                <div className="message ai-message">
                  <span className="loading-dots">Thinking</span>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            <form onSubmit={handleAsk} style={{ display: 'flex', gap: '1rem', marginTop: '1rem' }}>
              <input 
                type="text" 
                placeholder="Ask about syllabus, assignments, or complex topics..." 
                value={input}
                onChange={(e) => setInput(e.target.value)}
                disabled={isAsking}
                style={{ marginBottom: 0, flex: 1 }}
              />
              <button type="submit" disabled={isAsking} style={{ padding: '0 1.5rem' }}>
                {isAsking ? '...' : 'Send'}
              </button>
            </form>
          </section>
        </div>

        <aside style={{ position: 'sticky', top: '2rem' }}>
          <div className="glass-card" style={{ height: '780px', overflowY: 'auto' }}>
            <h3 style={{ marginBottom: '1.5rem', color: 'var(--accent)' }}>Source Context</h3>
            {selectedSource ? (
              <div style={{ animation: 'fadeIn 0.2s ease-in' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '1rem', fontSize: '0.85rem' }}>
                  <span style={{ color: 'var(--text-muted)' }}>{selectedSource.source}</span>
                  <span className="source-tag">Page {selectedSource.page}</span>
                </div>
                <div style={{ background: 'rgba(0,0,0,0.2)', padding: '1.25rem', borderRadius: '0.75rem', border: '1px solid var(--border)', fontSize: '0.9rem', color: '#cbd5e1', lineHeight: '1.7', fontStyle: 'italic' }}>
                  "{selectedSource.text}"
                </div>
                <button 
                  onClick={() => setSelectedSource(null)}
                  style={{ marginTop: '1.5rem', width: '100%', background: 'transparent', border: '1px solid var(--border)', color: 'var(--text-muted)' }}
                >
                  Clear Selection
                </button>
              </div>
            ) : (
              <div style={{ textAlign: 'center', color: 'var(--text-muted)', marginTop: '10rem' }}>
                <p>Click a source tag in the chat to see the context used from the PDF.</p>
              </div>
            )}
          </div>
        </aside>
      </div>

      <style jsx global>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: translateY(10px); }
          to { opacity: 1; transform: translateY(0); }
        }

        .markdown-content h2, .markdown-content h3 {
          margin-top: 1rem;
          margin-bottom: 0.5rem;
          color: var(--accent);
        }
        .markdown-content p {
          margin-bottom: 0.75rem;
        }
        .markdown-content ul, .markdown-content ol {
          margin-left: 1.5rem;
          margin-bottom: 1rem;
        }
        .markdown-content li {
          margin-bottom: 0.4rem;
        }
        .markdown-content strong {
          color: var(--accent);
          font-weight: 700;
        }
      `}</style>
    </main>
  );
}
