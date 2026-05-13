'use client';
import { useState, useRef, useEffect } from 'react';
import styles from './Page.module.css';

const SUBJECTS = ['General', 'Mathematics', 'Physics', 'Chemistry', 'Biology', 'Programming', 'History', 'English'];
const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:5001';

const SENTIMENT_EMOJI = { neutral: '', frustrated: '😕', curious: '🤔', positive: '😊' };
const TYPE_LABEL = { definition: '📖 Definition', explanation: '💡 Explanation', example: '🔢 Example', general: '' };

export default function ChatPage() {
  const [messages, setMessages]       = useState([]);
  const [input, setInput]             = useState('');
  const [subject, setSubject]         = useState('General');
  const [sessionId, setSessionId]     = useState(null);
  const [loading, setLoading]         = useState(false);
  const bottomRef = useRef(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, loading]);

  const sendMessage = async () => {
    if (!input.trim() || loading) return;
    const userText = input.trim();
    setInput('');

    setMessages((prev) => [...prev, { role: 'user', content: userText }]);
    setLoading(true);

    try {
      const res = await fetch(`${API_URL}/api/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: userText, sessionId, subject }),
      });
      const data = await res.json();
      if (data.success) {
        setSessionId(data.sessionId);
        setMessages((prev) => [
          ...prev,
          {
            role: 'assistant',
            content: data.assistantMessage.content,
            meta: data.metadata,
          },
        ]);
      }
    } catch (e) {
      setMessages((prev) => [
        ...prev,
        { role: 'assistant', content: '⚠️ Unable to reach the server. Is Docker running?', meta: {} },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); sendMessage(); }
  };

  return (
    <div className={styles.page}>
      {/* Header */}
      <div className={styles.header}>
        <h1 className={styles.title}>Ask BrainBytes</h1>
        <p className={styles.subtitle}>Your AI tutor, available 24/7</p>
      </div>

      {/* Subject Filter */}
      <div className={styles.subjectBar}>
        {SUBJECTS.map((s) => (
          <button
            key={s}
            onClick={() => setSubject(s)}
            className={`${styles.chip} ${subject === s ? styles.chipActive : ''}`}
          >
            {s}
          </button>
        ))}
      </div>

      {/* Chat Window */}
      <div className={styles.chatWindow}>
        {messages.length === 0 && (
          <div className={styles.empty}>
            <div className={styles.emptyIcon}>⚡</div>
            <p>Select a subject above and ask your first question.</p>
            <div className={styles.suggestions}>
              {['What is the Pythagorean theorem?', 'Explain photosynthesis', 'Give me an example of a for loop'].map((s) => (
                <button key={s} className={styles.suggestion} onClick={() => setInput(s)}>{s}</button>
              ))}
            </div>
          </div>
        )}

        {messages.map((msg, i) => (
          <div key={i} className={`${styles.bubble} ${styles[msg.role]}`}>
            <div className={styles.bubbleContent}>{msg.content}</div>
            {msg.meta && (msg.meta.questionType !== 'general' || msg.meta.sentiment !== 'neutral') && (
              <div className={styles.bubbleMeta}>
                {TYPE_LABEL[msg.meta.questionType] && <span>{TYPE_LABEL[msg.meta.questionType]}</span>}
                {SENTIMENT_EMOJI[msg.meta.sentiment] && <span>{SENTIMENT_EMOJI[msg.meta.sentiment]}</span>}
                {msg.meta.subject && msg.meta.subject !== 'General' && (
                  <span className="badge badge-amber">{msg.meta.subject}</span>
                )}
              </div>
            )}
          </div>
        ))}

        {loading && (
          <div className={`${styles.bubble} ${styles.assistant}`}>
            <div className={styles.typing}>
              <span /><span /><span />
            </div>
          </div>
        )}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className={styles.inputRow}>
        <textarea
          className={styles.textarea}
          rows={1}
          placeholder={`Ask a ${subject} question…`}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={handleKey}
        />
        <button className={`btn-primary ${styles.sendBtn}`} onClick={sendMessage} disabled={loading || !input.trim()}>
          Send
        </button>
      </div>
    </div>
  );
}