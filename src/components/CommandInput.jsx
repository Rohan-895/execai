import React, { useState, useRef, useEffect } from 'react';
import { Send, Mic, MicOff } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';

export default function CommandInput({ value, onChange, onSubmit, isProcessing }) {
  const textareaRef = useRef(null);
  const [isRecording, setIsRecording] = useState(false);
  const [isInterim, setIsInterim] = useState(false);
  const [voiceSupported, setVoiceSupported] = useState(true);
  const recognitionRef = useRef(null);

  useEffect(() => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    if (!SpeechRecognition) {
      setVoiceSupported(false);
      return;
    }
    const recognition = new SpeechRecognition();
    recognition.continuous = false;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onresult = (event) => {
      let interim = '';
      let final = '';
      for (let i = event.resultIndex; i < event.results.length; i++) {
        if (event.results[i].isFinal) {
          final += event.results[i][0].transcript;
        } else {
          interim += event.results[i][0].transcript;
        }
      }
      if (final) {
        onChange(final.trim());
        setIsInterim(false);
        setIsRecording(false);
        setTimeout(() => {
          if (final.trim()) onSubmit(final.trim());
        }, 300);
      } else if (interim) {
        onChange(interim);
        setIsInterim(true);
      }
    };

    recognition.onend = () => {
      setIsRecording(false);
      setIsInterim(false);
    };

    recognition.onerror = () => {
      setIsRecording(false);
      setIsInterim(false);
    };

    recognitionRef.current = recognition;
  }, [onChange, onSubmit]);

  useEffect(() => {
    if (textareaRef.current) {
      textareaRef.current.style.height = 'auto';
      textareaRef.current.style.height = `${textareaRef.current.scrollHeight}px`;
    }
  }, [value]);

  const toggleRecording = () => {
    if (!voiceSupported) {
      alert('Voice input is not supported in this browser. Try Chrome.');
      return;
    }
    if (isRecording) {
      recognitionRef.current?.stop();
      setIsRecording(false);
    } else {
      recognitionRef.current?.start();
      setIsRecording(true);
      setIsInterim(false);
    }
  };

  const handleKey = (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      if (value.trim() && !isProcessing) onSubmit(value);
    }
  };

  return (
    <div style={{ position: 'relative' }}>
      {/* Listening badge */}
      <AnimatePresence>
        {isRecording && (
          <motion.div
            initial={{ opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 4 }}
            style={{
              position: 'absolute',
              bottom: '100%',
              left: '50%',
              transform: 'translateX(-50%)',
              marginBottom: 8,
              display: 'flex',
              alignItems: 'center',
              gap: 8,
              background: '#1E2130',
              border: '1px solid rgba(239,68,68,0.3)',
              borderRadius: 20,
              padding: '6px 14px',
              whiteSpace: 'nowrap',
            }}
          >
            {/* Waveform bars */}
            {[0.6, 1, 0.7, 1, 0.5].map((h, i) => (
              <motion.div
                key={i}
                animate={{ scaleY: [h, 1.5, h] }}
                transition={{ duration: 0.5 + i * 0.1, repeat: Infinity, repeatType: 'reverse' }}
                style={{
                  width: 3,
                  height: 14,
                  background: '#EF4444',
                  borderRadius: 2,
                  transformOrigin: 'center',
                }}
              />
            ))}
            <span style={{ fontSize: 12, color: '#EF4444', fontWeight: 500 }}>Listening...</span>
          </motion.div>
        )}
      </AnimatePresence>

      <div
        style={{
          background: '#1E2130',
          border: `1px solid ${isRecording ? 'rgba(239,68,68,0.4)' : 'rgba(255,255,255,0.08)'}`,
          borderRadius: 12,
          display: 'flex',
          alignItems: 'flex-end',
          gap: 8,
          padding: '10px 12px',
          transition: 'border-color 150ms ease',
        }}
      >
        <textarea
          ref={textareaRef}
          value={value}
          onChange={e => onChange(e.target.value)}
          onKeyDown={handleKey}
          disabled={isProcessing}
          placeholder="Ask anything about your business data..."
          rows={1}
          style={{
            flex: 1,
            background: 'none',
            border: 'none',
            outline: 'none',
            color: isInterim ? '#94A3B8' : '#F8FAFC',
            fontSize: 14,
            lineHeight: 1.5,
            resize: 'none',
            fontFamily: 'Inter, sans-serif',
            fontStyle: isInterim ? 'italic' : 'normal',
            maxHeight: 120,
            overflowY: 'auto',
          }}
        />

        {/* Mic button */}
        <button
          onClick={toggleRecording}
          title={!voiceSupported ? 'Voice input not supported in this browser' : (isRecording ? 'Stop recording' : 'Start voice input')}
          style={{
            position: 'relative',
            width: 34,
            height: 34,
            borderRadius: 8,
            border: 'none',
            background: isRecording ? 'rgba(239,68,68,0.15)' : 'transparent',
            cursor: 'pointer',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            transition: 'all 150ms ease',
            color: isRecording ? '#EF4444' : '#64748B',
          }}
          onMouseEnter={e => { if (!isRecording) { e.currentTarget.style.color = 'var(--accent)'; e.currentTarget.style.background = 'rgba(99,102,241,0.1)'; } }}
          onMouseLeave={e => { if (!isRecording) { e.currentTarget.style.color = '#64748B'; e.currentTarget.style.background = 'transparent'; } }}
        >
          {/* Pulsing ring when recording */}
          {isRecording && (
            <motion.span
              animate={{ scale: [1, 1.6, 1], opacity: [0.6, 0, 0.6] }}
              transition={{ duration: 1.2, repeat: Infinity }}
              style={{
                position: 'absolute',
                inset: 0,
                borderRadius: 8,
                background: 'rgba(239,68,68,0.3)',
              }}
            />
          )}
          <Mic style={{ width: 16, height: 16, position: 'relative' }} />
        </button>

        {/* Send button */}
        <button
          onClick={() => { if (value.trim() && !isProcessing) onSubmit(value); }}
          disabled={!value.trim() || isProcessing}
          style={{
            width: 34, height: 34,
            borderRadius: 8,
            border: 'none',
            background: value.trim() && !isProcessing ? 'var(--accent)' : 'rgba(255,255,255,0.06)',
            cursor: value.trim() && !isProcessing ? 'pointer' : 'default',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            flexShrink: 0,
            transition: 'all 150ms ease',
          }}
          onMouseEnter={e => { if (value.trim() && !isProcessing) e.currentTarget.style.background = '#4F52C9'; }}
          onMouseLeave={e => { e.currentTarget.style.background = value.trim() && !isProcessing ? 'var(--accent)' : 'rgba(255,255,255,0.06)'; }}
        >
          <Send style={{ width: 15, height: 15, color: value.trim() && !isProcessing ? '#fff' : '#64748B' }} />
        </button>
      </div>
    </div>
  );
}
