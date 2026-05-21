import React, { createContext, useContext, useState, useCallback, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { CheckCircle2, XCircle, AlertTriangle, Info, X } from 'lucide-react';

/* ─── Context ─────────────────────────────────────── */
const ToastContext = createContext({ addToast: () => {} });
export const useToast = () => useContext(ToastContext);

const ICONS = {
  success: { icon: CheckCircle2, color: '#22C55E', bg: 'rgba(34,197,94,0.12)', border: 'rgba(34,197,94,0.25)' },
  error:   { icon: XCircle,      color: '#EF4444', bg: 'rgba(239,68,68,0.12)',  border: 'rgba(239,68,68,0.25)' },
  warning: { icon: AlertTriangle, color: '#F59E0B', bg: 'rgba(245,158,11,0.12)', border: 'rgba(245,158,11,0.25)' },
  info:    { icon: Info,          color: 'var(--accent)', bg: 'rgba(99,102,241,0.12)', border: 'rgba(99,102,241,0.25)' },
};

function ToastItem({ toast, onRemove }) {
  const cfg = ICONS[toast.type] || ICONS.info;
  const Icon = cfg.icon;

  return (
    <motion.div
      layout
      initial={{ opacity: 0, x: 60, scale: 0.95 }}
      animate={{ opacity: 1, x: 0, scale: 1 }}
      exit={{ opacity: 0, x: 60, scale: 0.95 }}
      transition={{ duration: 0.22, ease: [0.4, 0, 0.2, 1] }}
      style={{
        display: 'flex',
        alignItems: 'flex-start',
        gap: 12,
        padding: '14px 16px',
        background: '#1E2130',
        border: `1px solid ${cfg.border}`,
        borderLeft: `3px solid ${cfg.color}`,
        borderRadius: 12,
        boxShadow: '0 8px 32px rgba(0,0,0,0.4)',
        minWidth: 300,
        maxWidth: 380,
        pointerEvents: 'all',
      }}
    >
      <Icon style={{ width: 18, height: 18, color: cfg.color, flexShrink: 0, marginTop: 1 }} />
      <div style={{ flex: 1, minWidth: 0 }}>
        {toast.title && (
          <p style={{ fontSize: 13, fontWeight: 600, color: '#F1F5F9', marginBottom: 2, fontFamily: 'Inter' }}>
            {toast.title}
          </p>
        )}
        {toast.message && (
          <p style={{ fontSize: 13, color: '#94A3B8', lineHeight: 1.5, fontFamily: 'Inter' }}>
            {toast.message}
          </p>
        )}
      </div>
      <button
        onClick={() => onRemove(toast.id)}
        style={{
          background: 'none', border: 'none', cursor: 'pointer',
          color: '#64748B', padding: 2, borderRadius: 4,
          display: 'flex', alignItems: 'center',
          transition: 'color 150ms ease',
          flexShrink: 0,
        }}
        onMouseEnter={e => e.currentTarget.style.color = '#F1F5F9'}
        onMouseLeave={e => e.currentTarget.style.color = '#64748B'}
      >
        <X style={{ width: 14, height: 14 }} />
      </button>
    </motion.div>
  );
}

/* ─── Provider ────────────────────────────────────── */
export function ToastProvider({ children }) {
  const [toasts, setToasts] = useState([]);
  const timers = useRef({});

  const removeToast = useCallback((id) => {
    clearTimeout(timers.current[id]);
    setToasts(prev => prev.filter(t => t.id !== id));
  }, []);

  const addToast = useCallback(({ type = 'info', title, message, duration = 3000 }) => {
    const id = `t-${Date.now()}-${Math.random()}`;
    setToasts(prev => [...prev.slice(-4), { id, type, title, message }]);
    timers.current[id] = setTimeout(() => removeToast(id), duration);
    return id;
  }, [removeToast]);

  return (
    <ToastContext.Provider value={{ addToast }}>
      {children}
      {/* Toast container */}
      <div style={{
        position: 'fixed', top: 20, right: 20,
        zIndex: 9999, display: 'flex', flexDirection: 'column', gap: 10,
        pointerEvents: 'none',
      }}>
        <AnimatePresence mode="popLayout">
          {toasts.map(t => (
            <ToastItem key={t.id} toast={t} onRemove={removeToast} />
          ))}
        </AnimatePresence>
      </div>
    </ToastContext.Provider>
  );
}
