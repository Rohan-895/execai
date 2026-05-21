import React, { useState, useRef, useEffect, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Terminal, Clock, Zap, Trash2, ChevronDown } from 'lucide-react';
import CommandInput from '../components/CommandInput';
import SuggestedCommands from '../components/SuggestedCommands';
import AIResponseCard from '../components/AIResponseCard';
import { streamGroqResponse } from '../services/groqService';
import { supabase } from '../lib/supabase';
import { useAuth } from '../context/AuthContext';

/* ─── Suggested prompts ──────────────────────────── */
const SUGGESTED = [
  "Summarize today's risk factors",
  "Which projects need immediate attention?",
  "Analyze monthly revenue trajectory",
  "What's our lead conversion status?",
  "How is Gateway API attack affecting us?",
  "Recommend top 3 executive actions",
];

/* ─── Typing indicator ───────────────────────────── */
function TypingDots() {
  return (
    <div
      style={{
        display: 'flex',
        alignItems: 'center',
        gap: 10,
        padding: '14px 20px',
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderLeft: '2px solid var(--accent)',
        borderRadius: 12,
        width: 'fit-content',
        maxWidth: 180,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 5 }}>
        {[0, 1, 2].map(i => (
          <motion.div
            key={i}
            animate={{ y: [0, -6, 0] }}
            transition={{
              duration: 0.6,
              repeat: Infinity,
              delay: i * 0.15,
              ease: 'easeInOut',
            }}
            style={{
              width: 7,
              height: 7,
              borderRadius: '50%',
              background: 'var(--accent)',
            }}
          />
        ))}
      </div>
      <span style={{ fontSize: 12, color: 'var(--text-muted)', fontFamily: 'Inter' }}>
        ExecAI thinking...
      </span>
    </div>
  );
}

/* ─── Error message ──────────────────────────────── */
function ErrorMessage({ message, onRetry }) {
  return (
    <div
      style={{
        padding: '14px 20px',
        background: 'rgba(239,68,68,0.06)',
        border: '1px solid rgba(239,68,68,0.2)',
        borderLeft: '2px solid #EF4444',
        borderRadius: 12,
      }}
    >
      <p style={{ fontSize: 13, color: '#EF4444', marginBottom: 8 }}>
        ⚠ {message}
      </p>
      {onRetry && (
        <button
          onClick={onRetry}
          style={{
            fontSize: 12,
            color: 'var(--accent)',
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            fontFamily: 'Inter',
            padding: 0,
            textDecoration: 'underline',
          }}
        >
          Try again →
        </button>
      )}
    </div>
  );
}

/* ─── Streaming AI Response Card ─────────────────── */
function StreamingResponse({ text, isStreaming }) {
  const renderLine = (line, i) => {
    if (line.startsWith('## '))
      return <h2 key={i} style={{ fontSize: 15, fontWeight: 600, color: 'var(--text-primary)', margin: '14px 0 8px' }}>{line.slice(3)}</h2>;
    if (line.startsWith('# '))
      return <h1 key={i} style={{ fontSize: 17, fontWeight: 700, color: 'var(--text-primary)', margin: '0 0 10px' }}>{line.slice(2)}</h1>;
    if (line.startsWith('### '))
      return <h3 key={i} style={{ fontSize: 14, fontWeight: 600, color: 'var(--text-primary)', margin: '10px 0 6px' }}>{line.slice(4)}</h3>;
    if (line.startsWith('- ') || line.startsWith('• ')) {
      const content = line.startsWith('- ') ? line.slice(2) : line.slice(2);
      return (
        <div key={i} style={{ display: 'flex', gap: 8, margin: '4px 0' }}>
          <span style={{ color: 'var(--accent)', flexShrink: 0, marginTop: 3, fontSize: 10 }}>▸</span>
          <span
            style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.6 }}
            dangerouslySetInnerHTML={{ __html: content.replace(/\*\*(.*?)\*\*/g, '<strong style="color:var(--text-primary);font-weight:600">$1</strong>') }}
          />
        </div>
      );
    }
    if (line.trim() === '') return <div key={i} style={{ height: 6 }} />;
    return (
      <p
        key={i}
        style={{ fontSize: 14, color: 'var(--text-muted)', lineHeight: 1.7, margin: '3px 0' }}
        dangerouslySetInnerHTML={{ __html: line.replace(/\*\*(.*?)\*\*/g, '<strong style="color:var(--text-primary);font-weight:600">$1</strong>') }}
      />
    );
  };

  return (
    <div
      className="ai-assistant-panel"
      style={{
        padding: 20,
        background: 'var(--bg-card)',
        border: '1px solid var(--border)',
        borderLeft: '2px solid var(--accent)',
        borderRadius: 12,
      }}
    >
      <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 14, paddingBottom: 12, borderBottom: '1px solid var(--border)' }}>
        <div style={{ width: 22, height: 22, borderRadius: 6, background: 'linear-gradient(135deg,var(--accent),#8B5CF6)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <Zap style={{ width: 12, height: 12, color: '#fff' }} strokeWidth={2.5} />
        </div>
        <span style={{ fontSize: 11, fontWeight: 600, color: 'var(--accent)', textTransform: 'uppercase', letterSpacing: '0.08em' }}>
          ExecAI
        </span>
        {isStreaming && (
          <span style={{ fontSize: 11, color: 'var(--text-muted)', display: 'flex', alignItems: 'center', gap: 4 }}>
            <motion.span
              animate={{ opacity: [1, 0, 1] }}
              transition={{ duration: 1, repeat: Infinity }}
              style={{ width: 6, height: 6, borderRadius: '50%', background: '#22C55E', display: 'inline-block' }}
            />
            Streaming
          </span>
        )}
      </div>
      <div>
        {text.split('\n').map(renderLine)}
        {/* Blinking cursor while streaming */}
        {isStreaming && (
          <motion.span
            animate={{ opacity: [1, 0] }}
            transition={{ duration: 0.5, repeat: Infinity, repeatType: 'reverse' }}
            style={{ display: 'inline-block', width: 2, height: 16, background: 'var(--accent)', marginLeft: 2, verticalAlign: 'text-bottom', borderRadius: 1 }}
          />
        )}
      </div>
    </div>
  );
}

/* ─── Message types ──────────────────────────────── */
// { id, role: 'user'|'assistant'|'error', content, timestamp, isStreaming }

function relativeTime(date) {
  const diff = Math.floor((Date.now() - date) / 1000);
  if (diff < 60) return 'just now';
  if (diff < 3600) return `${Math.floor(diff / 60)}m ago`;
  if (diff < 86400) return `${Math.floor(diff / 3600)}h ago`;
  return date.toLocaleDateString();
}

/* ─── Main Component ─────────────────────────────── */
export default function CommandCenter({ onFilterProjects }) {
  const { user } = useAuth();
  const [messages, setMessages]         = useState([]); // full chat history
  const [inputValue, setInputValue]     = useState('');
  const [isProcessing, setIsProcessing] = useState(false);
  const [lastCommand, setLastCommand]   = useState(null); // for retry
  const messagesEndRef = useRef(null);
  const [showScrollBtn, setShowScrollBtn] = useState(false);
  const scrollContainerRef = useRef(null);

  /* Auto-scroll to bottom */
  const scrollToBottom = useCallback(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, []);

  useEffect(() => {
    if (!showScrollBtn) scrollToBottom();
  }, [messages, showScrollBtn, scrollToBottom]);

  /* Load chat history */
  useEffect(() => {
    if (!user) return;
    const fetchChat = async () => {
      const { data, error } = await supabase
        .from('chat_messages')
        .select('*')
        .eq('user_id', user.id)
        .order('created_at', { ascending: true });
      if (!error && data) {
        setMessages(data.map(d => ({
          id: d.id,
          role: d.role,
          content: d.content,
          timestamp: new Date(d.created_at)
        })));
      }
    };
    fetchChat();
  }, [user]);

  /* Track scroll position */
  const handleScroll = (e) => {
    const el = e.currentTarget;
    const distFromBottom = el.scrollHeight - el.scrollTop - el.clientHeight;
    setShowScrollBtn(distFromBottom > 120);
  };

  /* Build history for Groq context (exclude errors/streaming placeholders) */
  const buildHistory = (msgs) =>
    msgs
      .filter(m => m.role === 'user' || m.role === 'assistant')
      .map(m => ({ role: m.role, content: m.content }));

  /* Core send function */
  const handleSubmit = useCallback(async (text) => {
    if (!text.trim() || isProcessing) return;
    const userText = text.trim();
    setInputValue('');
    setIsProcessing(true);
    setLastCommand(userText);

    /* Add user message */
    const userMsg = {
      id: crypto.randomUUID(),
      role: 'user',
      content: userText,
      timestamp: new Date(),
    };

    // Save to supabase (fire and forget)
    if (user) {
      supabase.from('chat_messages').insert({
        id: userMsg.id,
        user_id: user.id,
        role: userMsg.role,
        content: userMsg.content
      }).then();
    }

    /* Add assistant placeholder for streaming */
    const assistantId = `a-${Date.now()}`;
    const assistantPlaceholder = {
      id: assistantId,
      role: 'assistant',
      content: '',
      timestamp: new Date(),
      isStreaming: true,
    };

    setMessages(prev => [...prev, userMsg, assistantPlaceholder]);

    try {
      const history = buildHistory(messages);
      await streamGroqResponse(userText, history, (fullText) => {
        /* Update the streaming message in place */
        setMessages(prev =>
          prev.map(m => m.id === assistantId
            ? { ...m, content: fullText, isStreaming: true }
            : m
          )
        );
      });

      /* Mark streaming complete and save */
      setMessages(prev => {
        const finalMsgs = prev.map(m => m.id === assistantId ? { ...m, isStreaming: false } : m);
        const finalAsst = finalMsgs.find(m => m.id === assistantId);
        if (user && finalAsst && finalAsst.content) {
          supabase.from('chat_messages').insert({
            id: finalAsst.id,
            user_id: user.id,
            role: finalAsst.role,
            content: finalAsst.content
          }).then();
        }
        return finalMsgs;
      });
    } catch (err) {
      console.error('Groq error:', err);
      /* Replace placeholder with error */
      setMessages(prev =>
        prev.map(m => m.id === assistantId
          ? {
              ...m,
              role: 'error',
              content: err?.message?.includes('api_key')
                ? 'Invalid API key. Please check your .env configuration.'
                : err?.message?.includes('network') || err?.name === 'TypeError'
                  ? 'Network error — check your internet connection.'
                  : 'AI unavailable. Please try again.',
              isStreaming: false,
            }
          : m
        )
      );
    } finally {
      setIsProcessing(false);
    }
  }, [isProcessing, messages, user]);

  /* Clear conversation */
  const handleClear = async () => {
    if (user) {
      await supabase.from('chat_messages').delete().eq('user_id', user.id);
    }
    setMessages([]);
    setLastCommand(null);
    setInputValue('');
  };

  /* Session log: unique user messages */
  const sessionLog = messages.filter(m => m.role === 'user').slice(-12);

  return (
    <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: 20, height: 'calc(100vh - 108px)' }}>

      {/* ── Session Log (left panel) ─────────────── */}
      <div
        style={{
          background: 'var(--bg-card)',
          border: '1px solid var(--border)',
          borderRadius: 12,
          display: 'flex',
          flexDirection: 'column',
          overflow: 'hidden',
          boxShadow: 'var(--card-shadow, none)'
        }}
      >
        {/* Header */}
        <div style={{
          display: 'flex', alignItems: 'center', justifyContent: 'space-between',
          padding: '14px 16px',
          borderBottom: '1px solid var(--border)',
          flexShrink: 0,
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <Terminal style={{ width: 14, height: 14, color: 'var(--text-muted)' }} />
            <span style={{ fontSize: 11, fontWeight: 600, textTransform: 'uppercase', letterSpacing: '0.08em', color: 'var(--text-muted)' }}>
              Session Log
            </span>
          </div>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 5, fontSize: 11, color: '#22C55E' }}>
              <motion.span
                animate={{ opacity: [1, 0.3, 1] }}
                transition={{ duration: 2, repeat: Infinity }}
                style={{ width: 6, height: 6, borderRadius: '50%', background: '#22C55E', display: 'inline-block' }}
              />
              Live
            </span>
            {messages.length > 0 && (
              <button
                onClick={handleClear}
                title="Clear conversation"
                style={{
                  background: 'none', border: 'none', cursor: 'pointer',
                  color: 'var(--text-muted)', display: 'flex', alignItems: 'center',
                  borderRadius: 6, padding: 4,
                  transition: 'color 150ms ease, background 150ms ease',
                }}
                onMouseEnter={e => { e.currentTarget.style.color = '#EF4444'; e.currentTarget.style.background = 'rgba(239,68,68,0.1)'; }}
                onMouseLeave={e => { e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = 'none'; }}
              >
                <Trash2 style={{ width: 13, height: 13 }} />
              </button>
            )}
          </div>
        </div>

        {/* Log items */}
        <div style={{ flex: 1, overflowY: 'auto', padding: '10px 10px' }}>
          <AnimatePresence>
            {sessionLog.length === 0 ? (
              <p style={{ fontSize: 13, color: 'var(--text-muted)', textAlign: 'center', marginTop: 40, padding: '0 16px', lineHeight: 1.6 }}>
                Your session log will appear here as you send commands.
              </p>
            ) : (
              [...sessionLog].reverse().map((msg, i) => (
                <motion.button
                  key={msg.id}
                  initial={{ opacity: 0, x: -8 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: i * 0.04 }}
                  onClick={() => setInputValue(msg.content)}
                  style={{
                    width: '100%',
                    display: 'block',
                    textAlign: 'left',
                    padding: '10px 12px',
                    marginBottom: 6,
                    borderRadius: 8,
                    cursor: 'pointer',
                    border: '1px solid transparent',
                    background: 'transparent',
                    fontFamily: 'Inter, sans-serif',
                    transition: 'all 150ms ease',
                  }}
                  onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent-border, var(--accent))'; e.currentTarget.style.background = 'var(--accent-bg, rgba(99,102,241,0.05))'; }}
                  onMouseLeave={e => { e.currentTarget.style.borderColor = 'transparent'; e.currentTarget.style.background = 'transparent'; }}
                >
                  <div style={{ display: 'flex', alignItems: 'center', gap: 5, marginBottom: 5 }}>
                    <Clock style={{ width: 10, height: 10, color: 'var(--text-muted)' }} />
                    <span style={{ fontSize: 10, color: 'var(--text-muted)' }}>{relativeTime(msg.timestamp)}</span>
                  </div>
                  <p style={{ fontSize: 12, color: 'var(--text-secondary)', lineHeight: 1.4, margin: 0, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
                    "{msg.content}"
                  </p>
                </motion.button>
              ))
            )}
          </AnimatePresence>
        </div>

        {/* Stats footer */}
        {messages.length > 0 && (
          <div style={{
            padding: '10px 16px',
            borderTop: '1px solid var(--border)',
            display: 'flex', justifyContent: 'space-between',
            flexShrink: 0,
          }}>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>{sessionLog.length} command{sessionLog.length !== 1 ? 's' : ''}</span>
            <span style={{ fontSize: 11, color: 'var(--text-muted)' }}>llama-3.3-70b</span>
          </div>
        )}
      </div>

      {/* ── Main Chat Area (right panel) ──────────── */}
      <div style={{ display: 'flex', flexDirection: 'column', overflow: 'hidden', gap: 12 }}>

        {/* Chat scroll area */}
        <div
          ref={scrollContainerRef}
          onScroll={handleScroll}
          style={{ flex: 1, overflowY: 'auto', position: 'relative' }}
        >
          {messages.length === 0 ? (
            /* ── Empty state ── */
            <motion.div
              initial={{ opacity: 0, y: 12 }}
              animate={{ opacity: 1, y: 0 }}
              style={{
                display: 'flex', flexDirection: 'column', alignItems: 'center',
                justifyContent: 'center', height: '100%', gap: 20, padding: 40,
              }}
            >
              <motion.div
                animate={{ boxShadow: ['0 0 0 0px rgba(99,102,241,0.2)', '0 0 0 16px rgba(99,102,241,0)', '0 0 0 0px rgba(99,102,241,0)'] }}
                transition={{ duration: 2.5, repeat: Infinity }}
                style={{
                  width: 72, height: 72, borderRadius: '50%',
                  background: 'rgba(99,102,241,0.1)',
                  border: '1px solid rgba(99,102,241,0.25)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                }}
              >
                <Zap style={{ width: 32, height: 32, color: 'var(--accent)' }} />
              </motion.div>

              <div style={{ textAlign: 'center' }}>
                <h2 style={{ fontSize: 20, fontWeight: 700, color: 'var(--text-primary)', marginBottom: 8 }}>
                  ExecAI Intelligence
                </h2>
                <p style={{ fontSize: 14, color: 'var(--text-muted)', maxWidth: 380, lineHeight: 1.7 }}>
                  Connected to <strong style={{ color: 'var(--accent)' }}>llama-3.3-70b-versatile</strong> via Groq.
                  Ask anything about your business metrics, risks, or strategy.
                </p>
              </div>

              {/* Quick-start suggestion grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 10, width: '100%', maxWidth: 560 }}>
                {SUGGESTED.map((cmd, i) => (
                  <motion.button
                    key={cmd}
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.1 + i * 0.06 }}
                    onClick={() => handleSubmit(cmd)}
                    style={{
                      padding: '12px 14px',
                      background: 'var(--bg-card)',
                      border: '1px solid var(--border)',
                      borderRadius: 10,
                      cursor: 'pointer',
                      fontFamily: 'Inter, sans-serif',
                      fontSize: 13,
                      color: 'var(--text-muted)',
                      textAlign: 'left',
                      lineHeight: 1.4,
                      transition: 'all 150ms ease',
                    }}
                    onMouseEnter={e => { e.currentTarget.style.borderColor = 'var(--accent)'; e.currentTarget.style.color = 'var(--text-primary)'; e.currentTarget.style.background = 'var(--accent-bg, rgba(99,102,241,0.06))'; }}
                    onMouseLeave={e => { e.currentTarget.style.borderColor = 'var(--border)'; e.currentTarget.style.color = 'var(--text-muted)'; e.currentTarget.style.background = 'var(--bg-card)'; }}
                  >
                    {cmd}
                  </motion.button>
                ))}
              </div>
            </motion.div>
          ) : (
            /* ── Messages ── */
            <div style={{ display: 'flex', flexDirection: 'column', gap: 16, padding: '4px 2px 16px' }}>
              {messages.map((msg) => (
                <motion.div
                  key={msg.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.2 }}
                >
                  {msg.role === 'user' && (
                    <div style={{ display: 'flex', justifyContent: 'flex-end' }}>
                      <div style={{ maxWidth: '75%' }}>
                        <div style={{
                          padding: '12px 16px',
                          background: 'var(--accent-bg, rgba(99,102,241,0.12))',
                          border: '1px solid var(--accent-border, rgba(99,102,241,0.2))',
                          borderRadius: '12px 12px 4px 12px',
                          fontSize: 14,
                          color: 'var(--text-primary)',
                          lineHeight: 1.6,
                        }}>
                          {msg.content}
                        </div>
                        <p style={{ fontSize: 11, color: 'var(--text-muted)', textAlign: 'right', marginTop: 4 }}>
                          {relativeTime(msg.timestamp)}
                        </p>
                      </div>
                    </div>
                  )}

                  {msg.role === 'assistant' && (
                    <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                      <div style={{ width: '100%' }}>
                        {msg.content === '' && msg.isStreaming ? (
                          <TypingDots />
                        ) : (
                          <StreamingResponse text={msg.content} isStreaming={msg.isStreaming} />
                        )}
                        {!msg.isStreaming && msg.content && (
                          <p style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4 }}>
                            {relativeTime(msg.timestamp)}
                          </p>
                        )}
                      </div>
                    </div>
                  )}

                  {msg.role === 'error' && (
                    <div style={{ display: 'flex', justifyContent: 'flex-start' }}>
                      <div style={{ maxWidth: '80%' }}>
                        <ErrorMessage
                          message={msg.content}
                          onRetry={lastCommand ? () => handleSubmit(lastCommand) : null}
                        />
                      </div>
                    </div>
                  )}
                </motion.div>
              ))}
              <div ref={messagesEndRef} />
            </div>
          )}
        </div>

        {/* Scroll-to-bottom button */}
        <AnimatePresence>
          {showScrollBtn && (
            <motion.button
              initial={{ opacity: 0, scale: 0.8 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 0.8 }}
              onClick={scrollToBottom}
              style={{
                position: 'absolute',
                bottom: 100,
                right: 32,
                width: 36, height: 36,
                borderRadius: '50%',
                background: 'var(--accent)',
                border: 'none',
                cursor: 'pointer',
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                boxShadow: '0 4px 12px rgba(99,102,241,0.4)',
                zIndex: 10,
              }}
            >
              <ChevronDown style={{ width: 18, height: 18, color: '#fff' }} />
            </motion.button>
          )}
        </AnimatePresence>

        {/* ── Input area ─────────────────────────── */}
        <div style={{ flexShrink: 0 }}>
          {messages.length > 0 && !isProcessing && (
            <div style={{ marginBottom: 8 }}>
              <SuggestedCommands
                commands={SUGGESTED.slice(0, 3)}
                onSelect={handleSubmit}
              />
            </div>
          )}
          <CommandInput
            value={inputValue}
            onChange={setInputValue}
            onSubmit={handleSubmit}
            isProcessing={isProcessing}
          />
        </div>
      </div>
    </div>
  );
}
