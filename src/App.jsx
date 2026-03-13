import React, { useState, useEffect, useRef } from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Prism as SyntaxHighlighter } from 'react-syntax-highlighter';
import { atomDark } from 'react-syntax-highlighter/dist/esm/styles/prism';
import { getStreamingResponse } from './utils/aiEngine';
import './App.css';

const Message = ({ text, sender, timestamp, isStreaming }) => (
  <div className={`message-wrapper ${sender}`}>
    <div className={`message-avatar ${sender}`}>
      {sender === 'user' ? 'JS' : <img src="/bot-icon.png" alt="Vasmi" className="bot-avatar-img" />}
    </div>
    <div className={`message-bubble ${isStreaming ? 'streaming' : ''}`}>
      <div className={sender === 'user' ? 'message-bubble-inner' : 'markdown-content'}>
        <ReactMarkdown
          remarkPlugins={[remarkGfm]}
          components={{
            code({ node, inline, className, children, ...props }) {
              const match = /language-(\w+)/.exec(className || '')
              return !inline && match ? (
                <SyntaxHighlighter
                  style={atomDark}
                  language={match[1]}
                  PreTag="div"
                  {...props}
                >
                  {String(children).replace(/\n$/, '')}
                </SyntaxHighlighter>
              ) : (
                <code className={className} {...props}>
                  {children}
                </code>
              )
            }
          }}
        >
          {text}
        </ReactMarkdown>
      </div>
      {sender === 'bot' && text && <span className="timestamp" style={{ fontSize: '0.7rem', opacity: 0.5, marginTop: '4px', display: 'block' }}>{timestamp}</span>}
    </div>
  </div>
);

function App() {
  const [sessions, setSessions] = useState([
    {
      id: 1, title: 'New Conversation', messages: [
        { text: "Hello! I'm Vasmi, your advanced AI assistant. How can I help you today?", sender: 'bot', timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
      ]
    }
  ]);
  const [activeSessionId, setActiveSessionId] = useState(1);
  const [input, setInput] = useState('');
  const [isGenerating, setIsGenerating] = useState(false);
  const messagesEndRef = useRef(null);
  const textareaRef = useRef(null);

  const activeSession = sessions.find(s => s.id === activeSessionId) || sessions[0];
  const messages = activeSession.messages;

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [input]);

  const handleSend = async () => {
    if (!input.trim() || isGenerating) return;

    const userText = input;
    const timestamp = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });

    setSessions(prev => prev.map(s =>
      s.id === activeSessionId
        ? { ...s, messages: [...s.messages, { text: userText, sender: 'user', timestamp }] }
        : s
    ));
    setInput('');
    setIsGenerating(true);

    const botId = Date.now();
    let botText = '';

    setSessions(prev => prev.map(s =>
      s.id === activeSessionId
        ? { ...s, messages: [...s.messages, { id: botId, text: '', sender: 'bot', timestamp, isStreaming: true }] }
        : s
    ));

    try {
      const streamer = getStreamingResponse(userText);
      for await (const chunk of streamer) {
        botText += chunk;
        setSessions(prev => prev.map(s =>
          s.id === activeSessionId
            ? { ...s, messages: s.messages.map(m => m.id === botId ? { ...m, text: botText } : m) }
            : s
        ));
      }
    } catch (error) {
      console.error("Streaming error:", error);
    } finally {
      setSessions(prev => prev.map(s =>
        s.id === activeSessionId
          ? { ...s, messages: s.messages.map(m => m.id === botId ? { ...m, isStreaming: false } : m) }
          : s
      ));
      setIsGenerating(false);
    }
  };

  const handleNewChat = () => {
    const newId = Date.now();
    setSessions([...sessions, {
      id: newId, title: 'New Conversation', messages: [
        { text: "Starting a fresh session. How can I facilitate your excellence today?", sender: 'bot', timestamp: new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) }
      ]
    }]);
    setActiveSessionId(newId);
  };

  return (
    <div className="app-container">
      <aside className="sidebar">
        <div className="sidebar-header">
          <img src="/bot-icon.png" alt="Logo" className="sidebar-logo-img" />
          <h2 className="logo">Vasmi's AI</h2>
          <button className="new-chat-btn" onClick={handleNewChat}>
            <span style={{ fontSize: '1.2rem' }}>+</span> New Chat
          </button>
        </div>
        <div className="chat-history">
          {sessions.map(s => (
            <div
              key={s.id}
              className={`history-item ${s.id === activeSessionId ? 'active' : ''}`}
              onClick={() => setActiveSessionId(s.id)}
            >
              <span className="history-title">{s.title}</span>
            </div>
          ))}
        </div>
        <div className="sidebar-footer">
          <div className="user-profile">
            <div className="avatar">JS</div>
            <div className="user-info">
              <span style={{ fontSize: '0.85rem', fontWeight: '500' }}>Jayasimha</span>
            </div>
          </div>
        </div>
      </aside>

      <main className="chat-area">
        <header className="chat-header">
          <div className="bot-info">
            <img src="/bot-icon.png" alt="Vasmi AI" className="header-logo-img" />
            <h3 className="gemini-text">Vasmi's AI</h3>
          </div>
        </header>

        <section className="messages-container">
          {messages.map((msg, i) => (
            <Message key={msg.id || i} {...msg} />
          ))}
          <div ref={messagesEndRef} />
        </section>

        <footer className="input-area">
          <div className={`input-wrapper ${isGenerating ? 'active' : ''}`}>
            <textarea
              ref={textareaRef}
              rows="1"
              placeholder="Message Vasmi's AI..."
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && !e.shiftKey) {
                  e.preventDefault();
                  handleSend();
                }
              }}
            />
            <button className="send-btn" onClick={handleSend} disabled={!input.trim() || isGenerating}>
              {isGenerating ? <div className="spinner" /> :
                <svg width="18" height="18" viewBox="0 0 24 24" fill="none" xmlns="http://www.w3.org/2000/svg">
                  <path d="M7 11L12 6L17 11M12 18V7" stroke="black" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" />
                </svg>
              }
            </button>
          </div>
          <p className="disclaimer">Vasmi's AI can make mistakes. Check important info.</p>
        </footer>
      </main>
    </div>
  );
}

export default App;
